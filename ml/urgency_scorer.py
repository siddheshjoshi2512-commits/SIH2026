"""
ml/urgency_scorer.py
====================
Statute-Aware Urgency Scoring for GovFlow MVP-1.

Two-stage scoring:
  Stage 1 - Rule Engine:  Keyword match against statute_rules.json
                          → matched statute, SLA days, base score
  Stage 2 - ML Classifier: TF-IDF + Logistic Regression trained on
                            synthetic labelled samples
                            → probability-calibrated urgency score

Combined score = 0.6 * rule_score + 0.4 * ml_score

The model is SAVED to ml/models/ so it can be loaded without retraining.
"""

import os
import json
import logging
import re
from pathlib import Path
from typing import Dict, Any, Optional
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

# ── Paths ─────────────────────────────────────────────────────────────────────
ML_DIR = Path(__file__).parent
RULES_PATH = ML_DIR / "statute_rules.json"
MODELS_DIR = ML_DIR / "models"
MODEL_PATH = MODELS_DIR / "urgency_model.pkl"
ENCODER_PATH = MODELS_DIR / "label_encoder.pkl"

# Urgency tiers
TIER_CRITICAL = "CRITICAL"    # score >= 0.85
TIER_HIGH = "HIGH"            # score >= 0.65
TIER_MEDIUM = "MEDIUM"        # score >= 0.40
TIER_LOW = "LOW"              # score < 0.40


def _load_rules() -> Dict[str, Any]:
    """Load statute rules from JSON."""
    with open(RULES_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def _text_to_lower_tokens(text: str) -> str:
    """Normalize text for matching: lowercase, keep Devanagari."""
    return text.lower()


def _rule_engine_score(text: str, rules: Dict[str, Any]) -> Dict[str, Any]:
    """
    Stage 1: Rule-based scoring.

    Scans text for keywords from each statute bucket.
    Returns the BEST matching bucket (highest base_score among all matches).
    """
    text_lower = _text_to_lower_tokens(text)
    best_match = None
    best_score = 0.0
    all_matches = []

    for statute_key, rule in rules.items():
        match_count = 0

        # Check English keywords
        for kw in rule.get("keywords_en", []):
            if kw.lower() in text_lower:
                match_count += 1

        # Check Hindi keywords (direct unicode match)
        for kw in rule.get("keywords_hi", []):
            if kw in text:
                match_count += 1

        if match_count > 0:
            # Score boost proportional to number of keyword hits
            boost = min(0.1 * match_count, 0.20)
            effective_score = min(rule["base_score"] + boost, 0.99)
            all_matches.append({
                "statute_key": statute_key,
                "statute": rule.get("statute", statute_key),
                "sla_days": rule["sla_days"],
                "base_score": rule["base_score"],
                "effective_score": effective_score,
                "keyword_hits": match_count,
                "description": rule.get("description", ""),
            })
            if effective_score > best_score:
                best_score = effective_score
                best_match = all_matches[-1]

    if best_match is None:
        # Default: GENERAL
        general = rules.get("GENERAL", {})
        best_match = {
            "statute_key": "GENERAL",
            "statute": general.get("statute", "General Guidelines"),
            "sla_days": general.get("sla_days", 30),
            "base_score": general.get("base_score", 0.35),
            "effective_score": general.get("base_score", 0.35),
            "keyword_hits": 0,
            "description": general.get("description", "General Inquiry"),
        }

    return best_match


def _ml_score(text: str) -> float:
    """
    Stage 2: ML-based urgency probability.
    Loads the saved model bundle (char_vectorizer + word_vectorizer + classifier).
    Returns float in [0, 1], or -1.0 if model not available.
    """
    try:
        import joblib
        from scipy.sparse import hstack

        if not MODEL_PATH.exists():
            logger.warning(
                "Urgency model not found. Run: python -m ml.train_urgency_model\n"
                "Falling back to rule-only score."
            )
            return -1.0  # Signal: model not available

        # Load model bundle (dict with vectorizers + classifier)
        bundle = joblib.load(MODEL_PATH)
        char_vec = bundle["char_vectorizer"]
        word_vec = bundle["word_vectorizer"]
        clf = bundle["classifier"]

        # Transform input
        X_char = char_vec.transform([text])
        X_word = word_vec.transform([text])
        X = hstack([X_char, X_word])

        # Get class probabilities
        proba = clf.predict_proba(X)[0]
        classes = clf.classes_  # Integer labels: 0=LOW, 1=MEDIUM, 2=HIGH, 3=CRITICAL

        # Map classes back to urgency scores
        urgency_weights = {0: 0.20, 1: 0.50, 2: 0.75, 3: 0.95}
        weighted_score = sum(
            proba[i] * urgency_weights.get(int(cls), 0.35)
            for i, cls in enumerate(classes)
        )
        return float(weighted_score)

    except Exception as e:
        logger.error(f"ML scoring failed: {e}")
        return -1.0


def _score_to_tier(score: float) -> str:
    """Map float score to human-readable urgency tier."""
    if score >= 0.85:
        return TIER_CRITICAL
    elif score >= 0.65:
        return TIER_HIGH
    elif score >= 0.40:
        return TIER_MEDIUM
    else:
        return TIER_LOW


def score_document(text: str, language: str = "en") -> Dict[str, Any]:
    """
    Main scoring function. Combines rule engine + ML model.

    Args:
        text:       OCR-extracted / raw text
        language:   'en' or 'hi'

    Returns:
        dict with:
            - urgency_score     : float [0.0 – 1.0]
            - urgency_tier      : str "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
            - matched_statute   : str  (e.g., "RTI Act 2005, Section 7")
            - statute_key       : str  (e.g., "RTI")
            - sla_days          : int
            - legal_deadline    : datetime
            - rule_score        : float (rule engine component)
            - ml_score          : float (ML component, -1 if model not loaded)
            - keyword_hits      : int
            - scoring_method    : str
    """
    if not text or not text.strip():
        return {
            "urgency_score": 0.20,
            "urgency_tier": TIER_LOW,
            "matched_statute": "General Guidelines",
            "statute_key": "GENERAL",
            "sla_days": 30,
            "legal_deadline": datetime.utcnow() + timedelta(days=30),
            "rule_score": 0.20,
            "ml_score": -1.0,
            "keyword_hits": 0,
            "scoring_method": "default_empty_text",
        }

    rules = _load_rules()

    # Stage 1: Rule engine
    rule_result = _rule_engine_score(text, rules)
    rule_score = rule_result["effective_score"]

    # Stage 2: ML model
    ml_score_val = _ml_score(text)

    # Combine
    if ml_score_val < 0:
        # Model not available — use rule score only
        final_score = rule_score
        method = "rule_only"
    else:
        final_score = 0.60 * rule_score + 0.40 * ml_score_val
        method = "rule+ml"

    final_score = round(min(max(final_score, 0.01), 0.99), 4)
    legal_deadline = datetime.utcnow() + timedelta(days=rule_result["sla_days"])

    result = {
        "urgency_score": final_score,
        "urgency_tier": _score_to_tier(final_score),
        "matched_statute": rule_result["statute"],
        "statute_key": rule_result["statute_key"],
        "sla_days": rule_result["sla_days"],
        "legal_deadline": legal_deadline,
        "rule_score": round(rule_score, 4),
        "ml_score": round(ml_score_val, 4) if ml_score_val >= 0 else -1.0,
        "keyword_hits": rule_result["keyword_hits"],
        "scoring_method": method,
    }

    logger.info(
        f"Urgency scored | tier={result['urgency_tier']} | "
        f"score={final_score:.3f} | statute={result['statute_key']} | "
        f"sla={result['sla_days']}d | method={method}"
    )

    return result


# ── Quick test ─────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    tests = [
        ("RTI urgent request for land records information", "en"),
        ("Application for caste certificate", "en"),
        ("URGENT: Court order compliance required immediately", "en"),
        ("सूचना का अधिकार आवेदन - भूमि अभिलेखों हेतु तत्काल", "hi"),
        ("पेंशन लाभ हेतु आवेदन", "hi"),
    ]

    for text, lang in tests:
        result = score_document(text, lang)
        print(f"\nText: '{text[:50]}...' [{lang.upper()}]")
        print(f"  Score: {result['urgency_score']} | Tier: {result['urgency_tier']}")
        print(f"  Statute: {result['matched_statute']}")
        print(f"  SLA: {result['sla_days']} days | Deadline: {result['legal_deadline'].date()}")
        print(f"  Method: {result['scoring_method']}")
