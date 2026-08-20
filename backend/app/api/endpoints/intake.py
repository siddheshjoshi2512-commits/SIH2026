import uuid
from typing import Optional
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.api.deps import get_current_active_user
from app.models.domain import User, Document, AuditLog, DocumentStatus, UserRole
from app.schemas.document import DocumentResponse
from app.services.ocr_service import process_document

router = APIRouter()

# ── Canonical Department List (must match Officer signup + Citizen service types) ──
DEPARTMENTS = [
    "Revenue",
    "Land Records",
    "Social Welfare",
    "Finance",
    "Water",
    "General Administration",
    "Urban Development",
    "Public Works",
]

# ── Service Type → Department Mapping ────────────────────────────────────────
SERVICE_TO_DEPARTMENT = {
    # Revenue
    "Income Certificate":       "Revenue",
    "Property Tax Issue":       "Revenue",
    # Land Records
    "7/12 Land Record":         "Land Records",
    "Land Survey Dispute":      "Land Records",
    # Social Welfare
    "Caste & Domicile":         "Social Welfare",
    "Non-Creamy Layer":         "Social Welfare",
    # Finance
    "Bank / Finance Fraud":     "Finance",
    "Scholarship Payment":      "Finance",
    # Water
    "Water Supply Complaint":   "Water",
    "Sewage / Drainage Issue":  "Water",
    # General Administration
    "RTI File Application":     "General Administration",
    "General Grievance":        "General Administration",
}

# ── Statute → Department Mapping (Smart Routing) ─────────────────────────────
STATUTE_TO_DEPARTMENT = {
    "RTI": "General Administration",
    "PENSION": "Finance",
    "GRIEVANCE_URGENT": "General Administration",
    "LAND_DISPUTE": "Land Records",
    "CERTIFICATE": "Revenue",
    "DISABILITY": "Social Welfare",
    "SCHOLARSHIP": "Social Welfare",
    "WATER_ELECTRICITY": "Water",
    "COURT_ORDER": "Revenue",
}

@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    file: Optional[UploadFile] = File(None),
    service_type: Optional[str] = Form(None),
    remarks: Optional[str] = Form(None),
    force_duplicate: Optional[bool] = Form(False),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # 1. Read file if provided
    contents = await file.read() if file else None
    
    # Determine citizenship upload vs officer upload
    citizen_id = current_user.id if current_user.role == UserRole.CITIZEN else None
    
    # Resolve department from service type
    department = SERVICE_TO_DEPARTMENT.get(service_type, "General Administration") if service_type else None
    
    # 2. Create basic document record
    tracking_id = f"GovFlow-{uuid.uuid4().hex[:8].upper()}"
    filename = file.filename if file else "No File Attached"
    
    new_doc = Document(
        tracking_id=tracking_id,
        filename=filename,
        status=DocumentStatus.PROCESSING,
        service_type=service_type,
        remarks=remarks,
        citizen_id=citizen_id,
        department=department,
        is_flagged_duplicate=bool(force_duplicate),
    )
    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)
    
    # 3. Add audit log
    audit_log = AuditLog(
        document_id=new_doc.id,
        action="APPLICATION_SUBMITTED",
        actor_id=current_user.id,
        details=f"Application submitted by {current_user.email} (File: {'Yes' if file else 'No'})"
    )
    db.add(audit_log)
    
    # 4. AI processing (OCR + Extraction + Scoring)
    if file and contents:
        ai_results = process_document(file.filename, contents, file.content_type)
        new_doc.extracted_text = ai_results["extracted_text"]
        new_doc.subject = ai_results["subject"] or service_type
        new_doc.sender_name = ai_results["sender_name"]
        new_doc.urgency_score = ai_results["urgency_score"]
        new_doc.legal_deadline = ai_results["legal_deadline"]
        
        # SMART ROUTING
        ai_statute = ai_results.get("statute_key")
        if ai_statute and ai_statute in STATUTE_TO_DEPARTMENT:
            new_doc.department = STATUTE_TO_DEPARTMENT[ai_statute]
            
        db.add(AuditLog(
            document_id=new_doc.id,
            action="AI_PROCESSING_COMPLETED",
            actor_id=None,
            details=f"OCR successful. AI routed to {new_doc.department}"
        ))
    else:
        # Defaults when no file is provided
        from app.services.ocr_service import score_document
        text_to_score = f"{service_type or ''} {remarks or ''}".strip()
        dummy_score = score_document(text_to_score, "en") # Just score the text to get base urgency and routing
        new_doc.subject = service_type
        new_doc.sender_name = current_user.full_name
        new_doc.urgency_score = dummy_score["urgency_score"]
        new_doc.legal_deadline = dummy_score["legal_deadline"]
        
        # SMART ROUTING for text-only
        ai_statute = dummy_score.get("statute_key")
        if ai_statute and ai_statute in STATUTE_TO_DEPARTMENT:
            new_doc.department = STATUTE_TO_DEPARTMENT[ai_statute]
    
    # 6. Routing Logic
    if current_user.role == UserRole.CITIZEN:
        # Route to an officer in the matching department
        if new_doc.department:
            officer = db.query(User).filter(
                User.role == UserRole.OFFICER,
                User.department == new_doc.department
            ).first()
        else:
            officer = db.query(User).filter(User.role == UserRole.OFFICER).first()
        
        if officer:
            new_doc.assigned_officer_id = officer.id
            new_doc.status = DocumentStatus.ROUTED
        else:
            # No officer in this department — store unassigned, will be picked up later
            new_doc.assigned_officer_id = None
            new_doc.status = DocumentStatus.RECEIVED
    else:
        # Officer uploads themselves
        new_doc.assigned_officer_id = current_user.id
        new_doc.status = DocumentStatus.ROUTED
    
    db.add(AuditLog(
        document_id=new_doc.id,
        action="DOCUMENT_ROUTED" if new_doc.assigned_officer_id else "AWAITING_OFFICER",
        actor_id=None,
        details=f"Routed to officer ID {new_doc.assigned_officer_id}" if new_doc.assigned_officer_id else f"No officer in '{new_doc.department}' dept yet — queued for assignment"
    ))
    
    db.commit()
    db.refresh(new_doc)
    
    return new_doc

