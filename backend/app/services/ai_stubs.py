import random
from datetime import datetime, timedelta
from typing import Dict, Any

def mock_process_document(filename: str, content_bytes: bytes) -> Dict[str, Any]:
    """
    Mock AI pipeline that simulates:
    1. OCR (TrOCR/LayoutLM)
    2. Data Extraction (LLM)
    3. Urgency Scoring (Statute-aware rules)
    """
    # Simulate processing delay
    
    # Mock extracted data
    urgency = random.uniform(0.1, 1.0)
    
    deadline_days = 30 # Default RTI act days
    if urgency > 0.8:
        deadline_days = 3 # High urgency
    elif urgency > 0.5:
        deadline_days = 7
        
    return {
        "extracted_text": f"Mock OCR content for {filename}. This simulates what the model would read.",
        "subject": f"Mock Subject for {filename} related to grievance.",
        "sender_name": "John Doe",
        "urgency_score": urgency,
        "legal_deadline": datetime.utcnow() + timedelta(days=deadline_days)
    }
