"""
ai_features.py
──────────────
Two AI-powered endpoints for GovFlow MVP2.

POST /api/ai/check-duplicate
    Called by the citizen dashboard before submission.
    Accepts service_type + remarks, returns similarity result.
    Requires: citizen auth token.

GET /api/ai/grouped-queries
    Called by the officer dashboard Grouped Queries tab.
    Returns DBSCAN-clustered pending applications system-wide.
    Requires: officer auth token.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.api.deps import get_current_active_user
from app.models.domain import User, UserRole
from app.services.similarity_service import check_citizen_duplicate, get_grouped_queries

router = APIRouter()


# ── Request / Response schemas ─────────────────────────────────────────────────

class DuplicateCheckRequest(BaseModel):
    service_type: Optional[str] = None
    remarks: Optional[str] = None


class MatchingDoc(BaseModel):
    tracking_id: str
    service_type: str
    remarks: str
    status: str
    upload_date: str


class DuplicateCheckResponse(BaseModel):
    is_duplicate: bool
    similarity_score: float
    matching_doc: Optional[MatchingDoc] = None


# ── Endpoints ──────────────────────────────────────────────────────────────────

@router.post("/check-duplicate", response_model=DuplicateCheckResponse)
def check_duplicate(
    body: DuplicateCheckRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Check if a citizen's new application is semantically similar to one they
    have already submitted. Similarity threshold: >= 0.75 (TF-IDF cosine).
    Only callable by CITIZEN role users.
    """
    if current_user.role != UserRole.CITIZEN:
        raise HTTPException(status_code=403, detail="Only citizens can check for duplicates.")

    result = check_citizen_duplicate(
        citizen_id=current_user.id,
        service_type=body.service_type,
        remarks=body.remarks,
        db=db,
    )
    return result


@router.get("/grouped-queries")
def grouped_queries(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """
    Return all pending applications clustered by semantic similarity.
    Provides officers a system-wide view to handle bulk similar requests.
    Only callable by OFFICER role users.
    """
    if current_user.role != UserRole.OFFICER:
        raise HTTPException(status_code=403, detail="Only officers can access grouped queries.")

    clusters = get_grouped_queries(db)
    return clusters
