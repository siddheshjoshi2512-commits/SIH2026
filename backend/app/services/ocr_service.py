import sys
from pathlib import Path
from typing import Dict, Any

# Ensure project root is in path so we can import the ml package
root_path = str(Path(__file__).parent.parent.parent.parent)
if root_path not in sys.path:
    sys.path.insert(0, root_path)

from ml.ocr_engine import run_ocr
from ml.extractor import extract_fields
from ml.urgency_scorer import score_document

def process_document(filename: str, content_bytes: bytes, content_type: str = "auto") -> Dict[str, Any]:
    """
    Real AI pipeline that performs:
    1. OCR (Tesseract for English/Hindi)
    2. Data Extraction (spaCy + Regex)
    3. Urgency Scoring (Rule Engine + ML Model)
    """
    
    # 1. OCR Stage
    raw_text, language = run_ocr(content_bytes, mime_type=content_type)
    
    # 2. Extraction Stage
    extracted_fields = extract_fields(raw_text, language)
    
    # 3. Urgency Scoring Stage
    urgency_results = score_document(raw_text, language)
    
    # Map ML results to match the expected Document schema
    return {
        "extracted_text": raw_text,
        "subject": extracted_fields.get("subject"),
        "sender_name": extracted_fields.get("sender_name"),
        "urgency_score": urgency_results.get("urgency_score"),
        "legal_deadline": urgency_results.get("legal_deadline"),
        
        # Additional fields we can log or store later if needed
        "language": language,
        "urgency_tier": urgency_results.get("urgency_tier"),
        "statute": urgency_results.get("matched_statute"),
        "statute_key": urgency_results.get("statute_key"),
    }
