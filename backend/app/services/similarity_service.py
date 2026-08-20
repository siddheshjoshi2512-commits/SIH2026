"""
similarity_service.py
─────────────────────
AI similarity engine for GovFlow MVP2.

check_citizen_duplicate  → TF-IDF cosine similarity, threshold >= 0.75
get_grouped_queries      → DBSCAN cluster view for officers (system-wide)
Fallback                 → Jaccard similarity (no sklearn required)
"""

from __future__ import annotations
from typing import Any, Dict, List, Optional

SIMILARITY_THRESHOLD = 0.75

# ── Try sklearn, fall back to Jaccard ─────────────────────────────────────────
try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    from sklearn.cluster import DBSCAN
    import numpy as np
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False


# ─────────────────────────────────────────────────────────────────────────────
# Text helpers
# ─────────────────────────────────────────────────────────────────────────────

def _build_text(service_type: Optional[str], remarks: Optional[str]) -> str:
    """Concatenate service_type + remarks into a single comparable string."""
    parts = []
    if service_type:
        parts.append(service_type.strip().lower())
    if remarks:
        parts.append(remarks.strip().lower())
    return " ".join(parts) if parts else ""


def _jaccard_similarity(a: str, b: str) -> float:
    """Token-level Jaccard similarity — fallback when sklearn is absent."""
    set_a = set(a.split())
    set_b = set(b.split())
    if not set_a or not set_b:
        return 0.0
    return len(set_a & set_b) / len(set_a | set_b)


def _cosine_sim_pair(text_a: str, text_b: str) -> float:
    """Cosine similarity via TF-IDF (preferred) or Jaccard (fallback)."""
    if not text_a or not text_b:
        return 0.0
    if SKLEARN_AVAILABLE:
        vect = TfidfVectorizer().fit_transform([text_a, text_b])
        return float(cosine_similarity(vect[0:1], vect[1:2])[0][0])
    return _jaccard_similarity(text_a, text_b)


# ─────────────────────────────────────────────────────────────────────────────
# Public API — Citizen duplicate check
# ─────────────────────────────────────────────────────────────────────────────

def check_citizen_duplicate(
    citizen_id: int,
    service_type: Optional[str],
    remarks: Optional[str],
    db: Any,
) -> Dict[str, Any]:
    """
    Compare the incoming submission against all of this citizen's prior
    applications. Returns the best match if similarity >= SIMILARITY_THRESHOLD.

    Returns
    -------
    {
      "is_duplicate": bool,
      "similarity_score": float,          # best score found (0.0 – 1.0)
      "matching_doc": {                   # present only when is_duplicate=True
          "tracking_id": str,
          "service_type": str,
          "remarks": str,
          "status": str,
          "upload_date": str (ISO),
      }
    }
    """
    from app.models.domain import Document

    new_text = _build_text(service_type, remarks)
    if not new_text:
        return {"is_duplicate": False, "similarity_score": 0.0, "matching_doc": None}

    prior_docs = (
        db.query(Document)
        .filter(Document.citizen_id == citizen_id)
        .order_by(Document.upload_date.desc())
        .all()
    )

    best_score = 0.0
    best_doc: Optional[Any] = None

    for doc in prior_docs:
        prior_text = _build_text(doc.service_type, doc.remarks)
        score = _cosine_sim_pair(new_text, prior_text)
        if score > best_score:
            best_score = score
            best_doc = doc

    is_dup = best_score >= SIMILARITY_THRESHOLD
    result: Dict[str, Any] = {
        "is_duplicate": is_dup,
        "similarity_score": round(best_score, 4),
        "matching_doc": None,
    }

    if is_dup and best_doc:
        result["matching_doc"] = {
            "tracking_id": best_doc.tracking_id,
            "service_type": best_doc.service_type or "—",
            "remarks": best_doc.remarks or "",
            "status": best_doc.status.value if best_doc.status else "unknown",
            "upload_date": best_doc.upload_date.isoformat() if best_doc.upload_date else "",
        }

    return result


# ─────────────────────────────────────────────────────────────────────────────
# Public API — Officer grouped queries
# ─────────────────────────────────────────────────────────────────────────────

def get_grouped_queries(db: Any) -> List[Dict[str, Any]]:
    """
    Cluster ALL pending (non-completed, non-rejected) documents system-wide
    by semantic similarity and return groups for the officer Cluster View.

    Uses DBSCAN on TF-IDF vectors (sklearn) or a greedy Jaccard grouping.

    Returns
    -------
    List of cluster dicts sorted by count descending:
    {
      "cluster_id": int,
      "representative_text": str,
      "service_type": str,
      "count": int,
      "citizens": [
          {
            "name": str,
            "tracking_id": str,
            "submitted_date": str,
            "remarks": str,
            "is_flagged_duplicate": bool,
          }
      ]
    }
    """
    from app.models.domain import Document, DocumentStatus, User

    pending_docs = (
        db.query(Document)
        .filter(
            Document.status.notin_([DocumentStatus.COMPLETED, DocumentStatus.REJECTED])
        )
        .order_by(Document.upload_date.asc())
        .all()
    )

    if not pending_docs:
        return []

    texts = [_build_text(d.service_type, d.remarks) for d in pending_docs]
    valid_indices = [i for i, t in enumerate(texts) if t.strip()]
    if not valid_indices:
        return []

    valid_texts = [texts[i] for i in valid_indices]
    valid_docs = [pending_docs[i] for i in valid_indices]

    if SKLEARN_AVAILABLE and len(valid_texts) > 1:
        labels = _cluster_sklearn(valid_texts)
    else:
        labels = _cluster_greedy(valid_texts)

    # Group docs by cluster label
    clusters: Dict[int, List[Any]] = {}
    for label, doc in zip(labels, valid_docs):
        clusters.setdefault(label, []).append(doc)

    grouped = []
    for cluster_id, docs_in_cluster in sorted(clusters.items()):
        rep = docs_in_cluster[0]
        citizen_entries = []
        for doc in docs_in_cluster:
            if doc.citizen_id:
                citizen = db.query(User).filter(User.id == doc.citizen_id).first()
                citizen_name = citizen.full_name if citizen else "Unknown"
            else:
                citizen_name = doc.sender_name or "Unknown"

            citizen_entries.append({
                "name": citizen_name,
                "tracking_id": doc.tracking_id,
                "submitted_date": doc.upload_date.strftime("%d %b %Y") if doc.upload_date else "—",
                "remarks": doc.remarks or "",
                "is_flagged_duplicate": bool(doc.is_flagged_duplicate),
            })

        service_types = [d.service_type for d in docs_in_cluster if d.service_type]
        dominant_service = max(set(service_types), key=service_types.count) if service_types else "General"

        grouped.append({
            "cluster_id": int(cluster_id),
            "representative_text": _build_text(rep.service_type, rep.remarks),
            "service_type": dominant_service,
            "count": len(docs_in_cluster),
            "citizens": citizen_entries,
        })

    grouped.sort(key=lambda x: x["count"], reverse=True)
    return grouped


# ─────────────────────────────────────────────────────────────────────────────
# Internal clustering helpers
# ─────────────────────────────────────────────────────────────────────────────

def _cluster_sklearn(texts: List[str]) -> List[int]:
    """TF-IDF + DBSCAN. eps=0.3 → docs must share ~70% cosine sim to cluster."""
    vect = TfidfVectorizer(min_df=1, analyzer="word", ngram_range=(1, 2))
    X = vect.fit_transform(texts)
    distance_matrix = np.clip(1.0 - cosine_similarity(X), 0, None)
    labels = DBSCAN(eps=0.3, min_samples=1, metric="precomputed").fit_predict(distance_matrix)
    return labels.tolist()


def _cluster_greedy(texts: List[str]) -> List[int]:
    """Greedy O(n²) Jaccard grouping — fallback for small datasets / no sklearn."""
    labels = [-1] * len(texts)
    cluster_id = 0
    for i, t1 in enumerate(texts):
        if labels[i] != -1:
            continue
        labels[i] = cluster_id
        for j in range(i + 1, len(texts)):
            if labels[j] == -1 and _jaccard_similarity(t1, texts[j]) >= SIMILARITY_THRESHOLD:
                labels[j] = cluster_id
        cluster_id += 1
    return labels
