import uuid
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.api.deps import get_current_active_user
from app.models.domain import User, Document, AuditLog, DocumentStatus
from app.schemas.document import DocumentResponse
from app.services.ocr_service import process_document

router = APIRouter()

@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # 1. Read file
    contents = await file.read()
    
    # 2. Create basic document record
    tracking_id = f"GovFlow-{uuid.uuid4().hex[:8].upper()}"
    new_doc = Document(
        tracking_id=tracking_id,
        filename=file.filename,
        status=DocumentStatus.PROCESSING
    )
    db.add(new_doc)
    db.commit()
    db.refresh(new_doc)
    
    # 3. Add audit log
    audit_log = AuditLog(
        document_id=new_doc.id,
        action="DOCUMENT_UPLOADED",
        actor_id=current_user.id,
        details=f"File uploaded by {current_user.email}"
    )
    db.add(audit_log)
    
    # 4. AI processing (OCR + Extraction + Scoring)
    # Passed content_type to leverage mime detection inside OCR engine
    ai_results = process_document(file.filename, contents, file.content_type)
    
    # 5. Update document with AI results
    new_doc.extracted_text = ai_results["extracted_text"]
    new_doc.subject = ai_results["subject"]
    new_doc.sender_name = ai_results["sender_name"]
    new_doc.urgency_score = ai_results["urgency_score"]
    new_doc.legal_deadline = ai_results["legal_deadline"]
    
    # Simulate routing logic (assign to current user for demo)
    new_doc.assigned_officer_id = current_user.id
    new_doc.status = DocumentStatus.ROUTED
    
    db.add(AuditLog(
        document_id=new_doc.id,
        action="AI_PROCESSING_COMPLETED",
        actor_id=None,
        details="OCR and Extraction successful"
    ))
    db.add(AuditLog(
        document_id=new_doc.id,
        action="DOCUMENT_ROUTED",
        actor_id=None,
        details=f"Routed to officer ID {current_user.id}"
    ))
    
    db.commit()
    db.refresh(new_doc)
    
    return new_doc
