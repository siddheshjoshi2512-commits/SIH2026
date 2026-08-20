import os
import logging
from pathlib import Path
from typing import Dict, Any, Optional

import joblib

logger = logging.getLogger(__name__)

# Absolute paths to the teammate's chatbot model artifacts
PROJECT_ROOT = Path(__file__).parent.parent.parent.parent
MODELS_DIR = PROJECT_ROOT / "MODELS" / "models"
MODEL_PATH = MODELS_DIR / "risk_classifier.pkl"
VEC_PATH = MODELS_DIR / "tfidf_vectorizer.pkl"

# Lazy load model and vectorizer
_model = None
_vectorizer = None

def _load_model_if_needed():
    global _model, _vectorizer
    if _model is None or _vectorizer is None:
        if not MODEL_PATH.exists() or not VEC_PATH.exists():
            logger.error(f"Chatbot model not found at {MODELS_DIR}. Run training script first.")
            raise RuntimeError("Chatbot model not found on disk.")
        try:
            _model = joblib.load(str(MODEL_PATH))
            _vectorizer = joblib.load(str(VEC_PATH))
            logger.info("Chatbot model successfully loaded into memory.")
        except Exception as e:
            logger.error(f"Error loading chatbot model: {e}")
            raise

def get_action_protocol(risk_level: str) -> str:
    """
    Returns automated actionable triage directions based on risk category
    (Copied from MODELS/model.py)
    """
    protocols = {
        "HIGH": "🚨 CRITICAL ACTION REQUIRED: Route to legal counsel and operations head within 1 hour.",
        "MEDIUM": "⚠️ STANDARD ESCALATION: Route to dedicated support supervisor. SLA resolution within 24 hours.",
        "LOW": "✅ STANDARD QUEUE: File under standard log. Resolve via routine customer automated templates."
    }
    return protocols.get(risk_level.upper(), "Standard review queue.")

def predict_risk(text: str) -> Dict[str, Any]:
    """
    Takes clean raw text input, creates probability distributions, and returns metrics.
    """
    clean_text = text.strip()
    if not clean_text:
        return {
            "error": "Complaint entry text blank. Please provide standard context details."
        }
        
    _load_model_if_needed()

    # Process and transform the single text input array
    vec_text = _vectorizer.transform([clean_text])
    
    prediction = str(_model.predict(vec_text)[0]).upper()
    probabilities = _model.predict_proba(vec_text)[0]
    
    # Render probability dictionary mapping class -> score
    prob_dict = {
        cls.upper(): float(prob) 
        for cls, prob in zip(_model.classes_, probabilities)
    }
    
    return {
        "prediction": prediction,
        "probabilities": prob_dict,
        "protocol": get_action_protocol(prediction)
    }
