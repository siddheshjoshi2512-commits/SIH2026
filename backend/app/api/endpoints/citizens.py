from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.api.deps import get_current_active_user
from app.models.domain import User, Document, UserRole
from app.schemas.document import DocumentResponse

router = APIRouter()

@router.get("/my-applications", response_model=List[DocumentResponse])
def get_citizen_applications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get all documents uploaded by the current citizen."""
    if current_user.role != UserRole.CITIZEN:
        raise HTTPException(status_code=403, detail="Not authorized as citizen")
    
    docs = db.query(Document).filter(Document.citizen_id == current_user.id).order_by(Document.upload_date.desc()).all()
    return docs

@router.get("/status/{tracking_id}", response_model=DocumentResponse)
def get_document_status(tracking_id: str, db: Session = Depends(get_db)):
    """Public endpoint for citizens (e.g. via WhatsApp bot) to check status."""
    doc = db.query(Document).filter(Document.tracking_id == tracking_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document tracking ID not found")
        
    # We might want to return a more limited schema for citizens in production
    # to not expose internal officer details, but for MVP returning full doc is fine.
    return doc
