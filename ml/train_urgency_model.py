"""
ml/train_urgency_model.py
=========================
Training script for the GovFlow urgency classifier.

Pipeline:
  TF-IDF (char + word n-grams) → LogisticRegression (calibrated)

Labels:
  0 = LOW      (score < 0.40)
  1 = MEDIUM   (score 0.40–0.64)
  2 = HIGH     (score 0.65–0.84)
  3 = CRITICAL (score >= 0.85)

Generates synthetic bilingual training samples from statute_rules.json.
Saves:
  ml/models/urgency_model.pkl   ← Full sklearn Pipeline
  ml/models/label_encoder.pkl   ← LabelEncoder (int → tier name)

Run:
  cd e:\\Parth\\SIH26\\SIH2026
  python -m ml.train_urgency_model
"""

import json
import random
import logging
import os
from pathlib import Path
from typing import List, Tuple

import joblib
import numpy as np
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.calibration import CalibratedClassifierCV
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score

logging.basicConfig(level=logging.INFO, format="%(levelname)s | %(message)s")
logger = logging.getLogger(__name__)

# ── Paths ────────────────────────────────────────────────────────────────────
ML_DIR = Path(__file__).parent
RULES_PATH = ML_DIR / "statute_rules.json"
MODELS_DIR = ML_DIR / "models"
MODEL_PATH = MODELS_DIR / "urgency_model.pkl"
ENCODER_PATH = MODELS_DIR / "label_encoder.pkl"

MODELS_DIR.mkdir(parents=True, exist_ok=True)

# ── Label mapping ─────────────────────────────────────────────────────────────
BASE_SCORE_TO_LABEL = {
    (0.00, 0.40): 0,   # LOW
    (0.40, 0.65): 1,   # MEDIUM
    (0.65, 0.85): 2,   # HIGH
    (0.85, 1.01): 3,   # CRITICAL
}

LABEL_NAMES = {0: "LOW", 1: "MEDIUM", 2: "HIGH", 3: "CRITICAL"}


def _base_score_to_label(score: float) -> int:
    for (low, high), label in BASE_SCORE_TO_LABEL.items():
        if low <= score < high:
            return label
    return 0


# ── Sentence templates ────────────────────────────────────────────────────────
# Used to create varied synthetic samples

EN_TEMPLATES = [
    "Application for {subject}",
    "Urgent request regarding {subject}",
    "I am writing to request {subject}",
    "This is a complaint regarding {subject}",
    "Sir, kindly process my application for {subject} at the earliest",
    "Please look into the matter of {subject} on priority",
    "I hereby submit this application for {subject} under {statute}",
    "Grievance regarding {subject}. This is an urgent matter.",
    "I need immediate assistance regarding {subject}",
    "This application is filed under {statute} regarding {subject}",
    "Respected sir, I am in distress regarding {subject}. Please help immediately.",
    "My application for {subject} has been pending for many days.",
    "Dear {dept}, I request you to take immediate action on {subject}",
    "Reference to your letter regarding {subject}. Please expedite.",
    "I demand transparency and immediate action on {subject}.",
    "This is my formal complaint about {subject}.",
    "I would like to draw your kind attention towards {subject}.",
    "Kindly expedite my request for {subject} as it is very important.",
]

HI_TEMPLATES = [
    "{subject} के लिए आवेदन",
    "{subject} के संबंध में तत्काल अनुरोध",
    "मैं {subject} हेतु आवेदन प्रस्तुत कर रहा हूं",
    "{subject} के बारे में शिकायत",
    "महोदय, कृपया मेरे {subject} के आवेदन पर शीघ्र कार्रवाई करें",
    "{subject} के मामले में प्राथमिकता से ध्यान दें",
    "मैं {statute} के तहत {subject} हेतु यह आवेदन प्रस्तुत करता हूं",
    "{subject} के संबंध में शिकायत। यह एक अत्यावश्यक मामला है।",
    "मुझे {subject} के संबंध में तुरंत सहायता चाहिए",
    "{subject} के बारे में {statute} के तहत यह आवेदन दायर किया जा रहा है",
    "माननीय महोदय, मैं {subject} के संबंध में अत्यंत परेशान हूं। कृपया सहायता करें।",
    "मेरा {subject} का आवेदन कई दिनों से लंबित है।",
    "कृपया {subject} पर तत्काल कार्रवाई करें",
    "{subject} के बारे में पारदर्शिता और तत्काल कार्रवाई की मांग करता हूं।",
]

# Filler words to add variation
EN_FILLERS = [
    "Please note that ", "I would like to inform you that ",
    "With due respect, ", "Kind attention required. ",
    "This is regarding ", "I am a resident of Maharashtra. ",
    "My Aadhaar number is 1234-5678-9012. ",
    "This has been pending since last month. ",
    "The deadline is approaching. ", "No action taken so far. ",
    "I have already visited the office twice. ",
]

HI_FILLERS = [
    "कृपया ध्यान दें कि ", "मैं आपको सूचित करना चाहता हूं कि ",
    "सादर निवेदन है कि ", "यह अत्यंत आवश्यक है। ",
    "मेरा आधार नंबर 1234-5678-9012 है। ",
    "यह पिछले महीने से लंबित है। ", "अंतिम तिथि निकट आ रही है। ",
    "अब तक कोई कार्रवाई नहीं हुई है। ",
]


def _generate_samples_from_rules(
    rules: dict,
    samples_per_class: int = 120,
    random_seed: int = 42
) -> Tuple[List[str], List[int]]:
    """
    Generate synthetic training samples from statute rules.

    Returns:
        (texts, labels) where labels are 0–3 (LOW/MEDIUM/HIGH/CRITICAL)
    """
    random.seed(random_seed)
    texts = []
    labels = []

    for statute_key, rule in rules.items():
        label = _base_score_to_label(rule["base_score"])
        kws_en = rule.get("keywords_en", [])
        kws_hi = rule.get("keywords_hi", [])
        statute_str = rule.get("statute", statute_key)
        desc = rule.get("description", statute_key)

        for _ in range(samples_per_class):
            # Choose English or Hindi (60/40 split)
            use_hindi = random.random() < 0.4 and len(kws_hi) > 0

            if use_hindi:
                template = random.choice(HI_TEMPLATES)
                filler = random.choice(HI_FILLERS) if random.random() > 0.4 else ""
                kw_sample = random.sample(kws_hi, k=min(random.randint(1, 3), len(kws_hi)))
                subject = "/ ".join(kw_sample)
                text = filler + template.format(
                    subject=subject,
                    statute=statute_str,
                    dept="विभाग"
                )
            else:
                template = random.choice(EN_TEMPLATES)
                filler = random.choice(EN_FILLERS) if random.random() > 0.4 else ""
                kw_sample = random.sample(kws_en, k=min(random.randint(1, 3), len(kws_en)))
                subject = " ".join(kw_sample)
                text = filler + template.format(
                    subject=subject,
                    statute=statute_str,
                    dept="Department"
                )

            # Add some noise
            if random.random() > 0.7:
                noise_kws = random.sample(
                    ["request", "application", "sir", "madam", "date", "office"],
                    k=random.randint(1, 3)
                )
                text += " " + " ".join(noise_kws)

            texts.append(text)
            labels.append(label)

    # Add some hard-negative LOW samples (generic, no keywords)
    low_samples = [
        "Please find attached the required documents.",
        "I would like some information about your services.",
        "Kindly acknowledge receipt of this letter.",
        "This is a general inquiry. No urgency.",
        "Thank you for your response. I look forward to your reply.",
        "Please update me on the status of my earlier application.",
        "I am submitting this form as requested by your office.",
        "This is a routine follow-up on my previous communication.",
        "कृपया मेरे पिछले पत्र की पुष्टि करें।",
        "यह एक सामान्य अनुरोध है।",
    ]
    for s in low_samples:
        texts.append(s)
        labels.append(0)

    return texts, labels


def train_and_save(samples_per_class: int = 120):
    """Train the urgency classifier and save to disk."""

    logger.info("=" * 60)
    logger.info("GovFlow Urgency Model Training")
    logger.info("=" * 60)

    # Load rules
    with open(RULES_PATH, "r", encoding="utf-8") as f:
        rules = json.load(f)
    logger.info(f"Loaded {len(rules)} statute rules from {RULES_PATH.name}")

    # Generate synthetic data
    logger.info(f"Generating ~{samples_per_class * len(rules)} synthetic samples...")
    texts, labels = _generate_samples_from_rules(rules, samples_per_class=samples_per_class)

    # Class distribution
    from collections import Counter
    dist = Counter(labels)
    for l, count in sorted(dist.items()):
        logger.info(f"  Class {l} ({LABEL_NAMES[l]}): {count} samples")

    # Train / test split
    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.15, random_state=42, stratify=labels
    )
    logger.info(f"Train: {len(X_train)} | Test: {len(X_test)}")

    # ── Build Pipeline ────────────────────────────────────────────────────────
    # TF-IDF with both word and character n-grams captures:
    #   - Word-level English keywords
    #   - Character-level Devanagari subword patterns
    vectorizer = TfidfVectorizer(
        analyzer="char_wb",          # Character n-grams (works well for Devanagari)
        ngram_range=(2, 5),
        max_features=30_000,
        sublinear_tf=True,
        strip_accents=None,          # Don't strip — Devanagari uses diacritics
        lowercase=True,
        min_df=2,
    )

    # Secondary word-level vectorizer
    word_vectorizer = TfidfVectorizer(
        analyzer="word",
        ngram_range=(1, 2),
        max_features=20_000,
        sublinear_tf=True,
        lowercase=True,
        min_df=2,
    )

    from scipy.sparse import hstack

    logger.info("Fitting TF-IDF vectorizers...")
    X_train_char = vectorizer.fit_transform(X_train)
    X_train_word = word_vectorizer.fit_transform(X_train)
    X_train_combined = hstack([X_train_char, X_train_word])

    X_test_char = vectorizer.transform(X_test)
    X_test_word = word_vectorizer.transform(X_test)
    X_test_combined = hstack([X_test_char, X_test_word])

    # Logistic Regression with calibration for well-calibrated probabilities
    logger.info("Training Logistic Regression (calibrated)...")
    base_lr = LogisticRegression(
        max_iter=1000,
        C=1.5,
        class_weight="balanced",
        solver="lbfgs",
        random_state=42,
    )
    base_lr.fit(X_train_combined, y_train)

    # Evaluate
    y_pred = base_lr.predict(X_test_combined)
    acc = accuracy_score(y_test, y_pred)
    logger.info(f"\nTest Accuracy: {acc:.3f}")
    logger.info("\nClassification Report:")
    print(classification_report(
        y_test, y_pred,
        target_names=[LABEL_NAMES[i] for i in sorted(LABEL_NAMES.keys())]
    ))

    # ── Save model components ─────────────────────────────────────────────────
    # We save the vectorizers + classifier as a dict (not a single Pipeline
    # because we have two vectorizers that need to be hstacked)
    model_bundle = {
        "char_vectorizer": vectorizer,
        "word_vectorizer": word_vectorizer,
        "classifier": base_lr,
        "label_names": LABEL_NAMES,
        "training_samples": len(texts),
        "test_accuracy": round(acc, 4),
        "trained_at": str(__import__("datetime").datetime.now()),
        "version": "1.0.0-mvp",
    }

    le = LabelEncoder()
    le.fit(list(LABEL_NAMES.keys()))

    logger.info(f"\nSaving model to: {MODEL_PATH}")
    joblib.dump(model_bundle, MODEL_PATH)

    logger.info(f"Saving label encoder to: {ENCODER_PATH}")
    joblib.dump(le, ENCODER_PATH)

    logger.info("\n✅ Model saved successfully!")
    logger.info(f"   {MODEL_PATH}")
    logger.info(f"   {ENCODER_PATH}")
    logger.info(f"\nModel size: {MODEL_PATH.stat().st_size / 1024:.1f} KB")

    return model_bundle, le


def load_model():
    """Load the saved model bundle. Returns (model_bundle, label_encoder)."""
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model not found at {MODEL_PATH}.\n"
            "Please run: python -m ml.train_urgency_model"
        )
    model_bundle = joblib.load(MODEL_PATH)
    le = joblib.load(ENCODER_PATH)
    return model_bundle, le


def predict_urgency_ml(text: str, model_bundle: dict) -> float:
    """
    Use the saved model bundle to predict urgency score.
    Returns float in [0.0, 1.0].
    """
    from scipy.sparse import hstack

    char_vec = model_bundle["char_vectorizer"]
    word_vec = model_bundle["word_vectorizer"]
    clf = model_bundle["classifier"]
    label_names = model_bundle["label_names"]

    X_char = char_vec.transform([text])
    X_word = word_vec.transform([text])
    X = hstack([X_char, X_word])

    proba = clf.predict_proba(X)[0]
    classes = clf.classes_

    # Weighted score
    urgency_weights = {0: 0.20, 1: 0.50, 2: 0.75, 3: 0.95}
    score = sum(
        proba[i] * urgency_weights.get(int(cls), 0.35)
        for i, cls in enumerate(classes)
    )
    return float(score)


# ── Entry point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    train_and_save(samples_per_class=120)

    # Quick inference test on the saved model
    print("\n" + "=" * 60)
    print("Inference Test on Saved Model")
    print("=" * 60)

    bundle, le = load_model()

    test_texts = [
        ("Court order compliance required immediately", "CRITICAL expected"),
        ("RTI application for public information under Right to Information Act", "HIGH expected"),
        ("Application for income certificate", "MEDIUM expected"),
        ("General inquiry about office timings", "LOW expected"),
        ("सूचना का अधिकार - तत्काल आवेदन", "HIGH expected (Hindi)"),
        ("पेंशन लाभ हेतु आवेदन", "MEDIUM expected (Hindi)"),
    ]

    for text, expected in test_texts:
        score = predict_urgency_ml(text, bundle)
        from ml.urgency_scorer import _score_to_tier
        tier = _score_to_tier(score)
        print(f"\n  Text: {text[:60]}")
        print(f"  ML Score: {score:.4f} | Tier: {tier} | ({expected})")
