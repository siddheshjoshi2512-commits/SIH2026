from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.models.domain import DocumentStatus

class AuditLogBase(BaseModel):
    action: str
    timestamp: datetime
    actor_id: Optional[int] = None
    details: Optional[str] = None

class AuditLogResponse(AuditLogBase):
    id: int
    
    class Config:
        from_attributes = True

class DocumentBase(BaseModel):
    filename: str

class DocumentCreate(DocumentBase):
    pass

class DocumentResponse(DocumentBase):
    id: int
    tracking_id: str
    upload_date: datetime
    status: DocumentStatus
    
    # Extracted data
    subject: Optional[str] = None
    sender_name: Optional[str] = None
    urgency_score: Optional[float] = None
    legal_deadline: Optional[datetime] = None
    
    citizen_id: Optional[int] = None
    service_type: Optional[str] = None
    remarks: Optional[str] = None
    department: Optional[str] = None
    extracted_text: Optional[str] = None
    is_flagged_duplicate: Optional[bool] = False
    
    assigned_officer_id: Optional[int] = None
    audit_logs: List[AuditLogResponse] = []

    class Config:
        from_attributes = True
