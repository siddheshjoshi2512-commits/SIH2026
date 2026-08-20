from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.api.deps import get_current_active_user
from app.models.domain import User, Document, DocumentStatus, AuditLog
from app.schemas.document import DocumentResponse

router = APIRouter()

@router.get("/my-queue", response_model=List[DocumentResponse])
def get_officer_queue(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get all documents routed to the current officer, plus unassigned docs in their department."""
    # 1. Fetch already-assigned docs
    assigned = db.query(Document).filter(Document.assigned_officer_id == current_user.id).all()
    
    # 2. Pick up unassigned docs in this officer's department and auto-assign them
    if current_user.department:
        unassigned = db.query(Document).filter(
            Document.assigned_officer_id == None,
            Document.department == current_user.department
        ).all()
        for doc in unassigned:
            doc.assigned_officer_id = current_user.id
            doc.status = DocumentStatus.ROUTED
            db.add(AuditLog(
                document_id=doc.id,
                action="AUTO_ASSIGNED",
                actor_id=current_user.id,
                details=f"Auto-assigned to officer {current_user.email} on queue access"
            ))
        if unassigned:
            db.commit()
            for doc in unassigned:
                db.refresh(doc)
    else:
        unassigned = []
    
    return assigned + unassigned

@router.put("/{document_id}/status", response_model=DocumentResponse)
def update_document_status(
    document_id: int,
    status: DocumentStatus,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update document status (e.g. from ROUTED to COMPLETED)."""
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
        
    # Optional: check if doc belongs to current_user
    if doc.assigned_officer_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to update this document")
        
    old_status = doc.status
    doc.status = status
    
    # Audit log
    audit_log = AuditLog(
        document_id=doc.id,
        action=f"STATUS_CHANGED_TO_{status.value.upper()}",
        actor_id=current_user.id,
        details=f"Status changed from {old_status.value} to {status.value}"
    )
    db.add(audit_log)
    db.commit()
    db.refresh(doc)
    
    return doc
