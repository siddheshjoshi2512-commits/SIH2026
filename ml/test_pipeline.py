"""
ml/test_pipeline.py
===================
CLI end-to-end test for the GovFlow OCR + Urgency Scoring pipeline.

Usage:
  # Run with a real file:
  python -m ml.test_pipeline path/to/file.pdf
  python -m ml.test_pipeline path/to/image.png
  python -m ml.test_pipeline path/to/document.txt

  # Run built-in synthetic tests (no file needed):
  python -m ml.test_pipeline

Output:
  - Detected language
  - Extracted text (first 500 chars)
  - Extracted fields (sender, subject, dates, ref)
  - Urgency score, tier, statute, SLA days
"""

import sys
import os
import logging
from pathlib import Path
from datetime import datetime

# Make sure ml/ package is importable regardless of CWD
sys.path.insert(0, str(Path(__file__).parent.parent))

from ml.ocr_engine import run_ocr, ocr_from_text_bytes
from ml.extractor import extract_fields
from ml.urgency_scorer import score_document

logging.basicConfig(
    level=logging.WARNING,   # Suppress verbose logs in test mode
    format="%(levelname)s | %(message)s"
)


# ── Pretty printer ─────────────────────────────────────────────────────────────
def _sep(title: str = "", char: str = "─", width: int = 65):
    if title:
        side = (width - len(title) - 2) // 2
        print(f"\n{'─' * side} {title} {'─' * side}")
    else:
        print("─" * width)


def _tier_color(tier: str) -> str:
    """ANSI color for tier."""
    colors = {
        "CRITICAL": "\033[91m",  # Red
        "HIGH":     "\033[93m",  # Yellow
        "MEDIUM":   "\033[94m",  # Blue
        "LOW":      "\033[92m",  # Green
    }
    reset = "\033[0m"
    return f"{colors.get(tier, '')}{tier}{reset}"


def run_pipeline(text: str, language: str = "auto", label: str = "") -> dict:
    """Run the full pipeline on a given text string."""
    if label:
        _sep(label)

    # If language not given, detect from text
    if language == "auto":
        from ml.ocr_engine import _detect_language
        language = _detect_language(text)

    print(f"  Language detected : {language.upper()}")
    print(f"  Text preview      : {text[:120].strip()!r}")

    # Stage 2: Extract fields
    fields = extract_fields(text, language)
    print(f"\n  Extracted Fields:")
    print(f"    sender_name       : {fields['sender_name'] or '—'}")
    print(f"    subject           : {fields['subject'] or '—'}")
    print(f"    ref_number        : {fields['ref_number'] or '—'}")
    print(f"    application_date  : {fields['application_date'].strftime('%d-%b-%Y') if fields['application_date'] else '—'}")
    print(f"    word_count        : {fields['word_count']}")

    # Stage 3: Urgency scoring
    score_result = score_document(text, language)
    print(f"\n  Urgency Scoring:")
    print(f"    Final Score   : {score_result['urgency_score']:.4f}")
    print(f"    Tier          : {_tier_color(score_result['urgency_tier'])}")
    print(f"    Statute       : {score_result['matched_statute']}")
    print(f"    Statute Key   : {score_result['statute_key']}")
    print(f"    SLA Days      : {score_result['sla_days']}")
    print(f"    Legal Deadline: {score_result['legal_deadline'].strftime('%d-%b-%Y')}")
    print(f"    Rule Score    : {score_result['rule_score']:.4f}")
    ml_s = score_result['ml_score']
    print(f"    ML Score      : {ml_s:.4f}" if ml_s >= 0 else "    ML Score      : N/A (model not trained yet)")
    print(f"    Keyword Hits  : {score_result['keyword_hits']}")
    print(f"    Method        : {score_result['scoring_method']}")

    return {**fields, **score_result}


# ── Built-in test cases ────────────────────────────────────────────────────────
BUILTIN_TESTS = [
    {
        "label": "Test 1: English — Court Order (CRITICAL)",
        "text": """
From: Advocate Priya Singh
Date: 19/08/2026
Reference No: HC-WP-2026-4512
Subject: Immediate Court Order Compliance Required

This application is filed under the Contempt of Courts Act.
The Hon'ble High Court has passed an order dated 15/08/2026 directing
immediate compliance. Any further delay will result in contempt proceedings.
URGENT: Action required within 24 hours.
""",
        "language": "en",
    },
    {
        "label": "Test 2: English — RTI Application (HIGH)",
        "text": """
From: Ramesh Kumar Sharma
Date: 19/08/2026
Application No: RTI/2026/08/1234
Subject: Right to Information Application for Land Records

Dear Public Information Officer,
I hereby submit this application under the Right to Information Act 2005.
I request information regarding land records of survey number 47, village Pune.
Please provide all relevant documents within the stipulated time.

Yours sincerely,
Ramesh Kumar Sharma
""",
        "language": "en",
    },
    {
        "label": "Test 3: English — Certificate (MEDIUM)",
        "text": """
To: Tehsildar Office, Nashik
Subject: Application for Income Certificate

I am applying for an income certificate for my ward's scholarship purpose.
My annual family income is approximately Rs. 1,20,000.
Kindly process the certificate at the earliest.

Applicant: Suresh Patil
Date: 19/08/2026
""",
        "language": "en",
    },
    {
        "label": "Test 4: English — General Inquiry (LOW)",
        "text": """
Hello,
I would like to inquire about the office timings for the revenue department.
Please let me know at what time the office opens and closes.
Thank you for your assistance.

Regards,
Anita Desai
""",
        "language": "en",
    },
    {
        "label": "Test 5: Hindi — RTI Application (HIGH)",
        "text": """
विषय: सूचना का अधिकार आवेदन - भूमि अभिलेखों हेतु

माननीय जन सूचना अधिकारी,
मैं सूचना का अधिकार अधिनियम 2005 के तहत यह आवेदन प्रस्तुत कर रहा हूं।
कृपया सर्वे नंबर 47, ग्राम पुणे की भूमि से संबंधित सभी अभिलेख उपलब्ध कराएं।

आवेदक: रमेश कुमार
तारीख: 19/08/2026
संदर्भ नं: RTI-2026-001
""",
        "language": "hi",
    },
    {
        "label": "Test 6: Hindi — Urgent Pension (MEDIUM-HIGH)",
        "text": """
विषय: पेंशन लाभ हेतु तत्काल आवेदन

महोदय,
मैं एक सेवानिवृत्त सरकारी कर्मचारी हूं। मेरी पेंशन पिछले 3 महीनों से बंद है।
मेरे परिवार की आजीविका इस पर निर्भर है। यह अत्यावश्यक मामला है।
कृपया तत्काल कार्रवाई करें।

आवेदक: मोहन लाल वर्मा
तारीख: 19/08/2026
""",
        "language": "hi",
    },
]


def run_file_pipeline(filepath: str):
    """Run the pipeline on a real file (PDF, image, or text)."""
    path = Path(filepath)
    if not path.exists():
        print(f"❌ File not found: {filepath}")
        sys.exit(1)

    print(f"\n{'═' * 65}")
    print(f"  GovFlow OCR Pipeline — File Test")
    print(f"  File: {path.name}  ({path.stat().st_size / 1024:.1f} KB)")
    print(f"{'═' * 65}")

    # Determine MIME type from extension
    ext_map = {
        ".pdf": "application/pdf",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".tiff": "image/tiff",
        ".tif": "image/tiff",
        ".bmp": "image/bmp",
        ".txt": "text/plain",
    }
    mime = ext_map.get(path.suffix.lower(), "auto")

    print(f"\n  Reading file...")
    file_bytes = path.read_bytes()

    print(f"  Running OCR (MIME: {mime})...")
    raw_text, lang = run_ocr(file_bytes, mime)

    print(f"\n  OCR Output ({len(raw_text)} chars):")
    preview = raw_text[:500].replace('\n', '\n    ')
    print(f"    {preview}")
    if len(raw_text) > 500:
        print(f"    ... [{len(raw_text) - 500} more chars]")

    run_pipeline(raw_text, language=lang, label="Pipeline Results")


def run_builtin_tests():
    """Run all built-in synthetic test cases."""
    print(f"\n{'═' * 65}")
    print(f"  GovFlow OCR Pipeline — Synthetic Test Suite")
    print(f"  {datetime.now().strftime('%d-%b-%Y %H:%M:%S')}")
    print(f"{'═' * 65}")

    passed = 0
    for test in BUILTIN_TESTS:
        try:
            run_pipeline(test["text"], test["language"], test["label"])
            passed += 1
        except Exception as e:
            print(f"  ❌ Test failed: {e}")

    _sep()
    print(f"\n  ✅ Completed {passed}/{len(BUILTIN_TESTS)} tests")
    print(f"\n  NOTE: If ML Score shows N/A, run:")
    print(f"        python -m ml.train_urgency_model")
    print(f"        to train and save the model first.\n")


# ── Main ───────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    if len(sys.argv) > 1:
        run_file_pipeline(sys.argv[1])
    else:
        run_builtin_tests()
