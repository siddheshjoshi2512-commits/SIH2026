import enum
from sqlalchemy import Boolean, Column, Integer, String, DateTime, ForeignKey, Enum, Float
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime

Base = declarative_base()

class UserRole(str, enum.Enum):
    ADMIN = "admin"
    OFFICER = "officer"
    CITIZEN = "citizen"

class DocumentStatus(str, enum.Enum):
    RECEIVED = "received"
    PROCESSING = "processing"
    ROUTED = "routed"
    COMPLETED = "completed"
    REJECTED = "rejected"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    role = Column(Enum(UserRole), default=UserRole.OFFICER)
    department = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)

    documents = relationship("Document", foreign_keys="[Document.assigned_officer_id]", back_populates="assigned_officer")

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    tracking_id = Column(String, unique=True, index=True, nullable=False) # e.g., GovFlow-2026-XYZ
    filename = Column(String)
    upload_date = Column(DateTime, default=datetime.utcnow)
    status = Column(Enum(DocumentStatus), default=DocumentStatus.RECEIVED)
    
    # AI Extracted Data Fields
    extracted_text = Column(String, nullable=True) # Full OCR output
    subject = Column(String, nullable=True)
    sender_name = Column(String, nullable=True)
    urgency_score = Column(Float, nullable=True) # Statute-driven score
    legal_deadline = Column(DateTime, nullable=True) # Extracted deadline based on rules
    
    # Application specifics
    service_type = Column(String, nullable=True)
    remarks = Column(String, nullable=True)
    department = Column(String, nullable=True)  # Target department for routing
    is_flagged_duplicate = Column(Boolean, default=False)  # Set when citizen force-submits a detected duplicate
    
    # Tracking uploaders
    citizen_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # Routing
    assigned_officer_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    assigned_officer = relationship("User", foreign_keys=[assigned_officer_id], back_populates="documents")
    audit_logs = relationship("AuditLog", back_populates="document")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"))
    timestamp = Column(DateTime, default=datetime.utcnow)
    action = Column(String, nullable=False) # e.g., "OCR_COMPLETED", "ROUTED_TO_OFFICER"
    actor_id = Column(Integer, ForeignKey("users.id"), nullable=True) # Officer who took action, or null for System AI
    details = Column(String, nullable=True) # JSON or text details of action
    
    document = relationship("Document", back_populates="audit_logs")
