"""
ml/extractor.py
===============
Field extraction from raw OCR text for GovFlow MVP-1.

Extracts:
  - sender_name   : Person or organization name
  - subject       : Document subject line
  - ref_number    : Reference/Application/File number
  - dates         : All dates found in the document
  - application_date: Best candidate for the document date
  - keywords      : Key terms found

Supports English (spaCy NER) and Hindi (regex patterns).
"""

import re
import logging
from typing import Dict, Any, List, Optional
from datetime import datetime

logger = logging.getLogger(__name__)

# ── Date pattern constants ────────────────────────────────────────────────────

# English date patterns: DD/MM/YYYY, DD-MM-YYYY, Month DD YYYY, DD Month YYYY
DATE_PATTERNS_EN = [
    r"\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})\b",           # 19/08/2026
    r"\b(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})\b",
    r"\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),?\s+(\d{4})\b",
]

# Hindi date patterns
DATE_PATTERNS_HI = [
    r"\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})\b",
    r"(\d{1,2})\s*(जनवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर)\s*(\d{4})",
]

HINDI_MONTHS = {
    "जनवरी": 1, "फरवरी": 2, "मार्च": 3, "अप्रैल": 4,
    "मई": 5, "जून": 6, "जुलाई": 7, "अगस्त": 8,
    "सितंबर": 9, "अक्टूबर": 10, "नवंबर": 11, "दिसंबर": 12
}

ENGLISH_MONTHS = {
    "january": 1, "february": 2, "march": 3, "april": 4,
    "may": 5, "june": 6, "july": 7, "august": 8,
    "september": 9, "october": 10, "november": 11, "december": 12
}

# ── Reference number patterns ─────────────────────────────────────────────────
REF_PATTERNS = [
    r"(?:Ref(?:erence)?\.?\s*(?:No\.?|Number)?|File\s*No\.?|App(?:lication)?\s*No\.?|GovFlow-)\s*[:\-]?\s*([A-Za-z0-9\-\/]+)",
    r"(?:संदर्भ\s*(?:क्रमांक|नं\.?)?|फाइल\s*नं\.?|आवेदन\s*नं\.?)\s*[:\-]?\s*([A-Za-z0-9\-\/]+)",
]

# ── Subject line patterns ─────────────────────────────────────────────────────
SUBJECT_PATTERNS_EN = [
    r"(?:Subject|Sub|RE|Reg|Regarding|Matter)[:\-\.\s]+([^\n]{5,120})",
    r"(?:Application\s+for|Request\s+for|Complaint\s+regarding)[:\-\.\s]?([^\n]{5,120})",
]
SUBJECT_PATTERNS_HI = [
    r"(?:विषय|सब्जेक्ट|प्रसंग)[:\-\.\s]+([^\n]{5,120})",
    r"(?:आवेदन|शिकायत|अनुरोध)[:\-\.\s]+([^\n]{5,120})",
]

# ── Sender/Name patterns ──────────────────────────────────────────────────────
SENDER_PATTERNS_EN = [
    r"(?:From|Applicant(?:\s+Name)?|Sender|Name|Submitted\s+by|Signed\s+by)[:\-\.\s]+([A-Z][a-zA-Z\s\.]{2,50})",
    r"^([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,3})\s*$",   # Lines that look like a name
]
SENDER_PATTERNS_HI = [
    r"(?:से|आवेदक(?:\s+का\s+नाम)?|प्रेषक|नाम)[:\-\.\s]+([^\n\d]{3,50})",
    r"(?:द्वारा|हस्ताक्षर)[:\-\.\s]+([^\n\d]{3,50})",
]

# ... [Skipping _extract_dates and _extract_subject which are unchanged]

def _extract_dates(text: str, language: str) -> List[datetime]:
    """Extract all dates from text and return as datetime objects."""
    found_dates = []
    patterns = DATE_PATTERNS_HI if language == "hi" else DATE_PATTERNS_EN

    for pattern in patterns:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            try:
                groups = match.groups()
                if len(groups) == 3:
                    g0, g1, g2 = groups
                    # Try numeric date
                    if g0.isdigit() and g2.isdigit():
                        if g1.isdigit():
                            dt = datetime(int(g2), int(g1), int(g0))
                        elif language == "hi" and g1 in HINDI_MONTHS:
                            dt = datetime(int(g2), HINDI_MONTHS[g1], int(g0))
                        elif g1.lower() in ENGLISH_MONTHS:
                            dt = datetime(int(g2), ENGLISH_MONTHS[g1.lower()], int(g0))
                        else:
                            continue
                        found_dates.append(dt)
            except (ValueError, TypeError):
                continue

    return found_dates


def _extract_subject(text: str, language: str) -> Optional[str]:
    """Extract the subject/topic line from the document."""
    patterns = SUBJECT_PATTERNS_HI if language == "hi" else SUBJECT_PATTERNS_EN
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE | re.MULTILINE)
        if match:
            subject = match.group(1).strip()
            # Clean up
            subject = re.sub(r'\s+', ' ', subject)
            if len(subject) > 5:
                return subject[:200]  # Cap at 200 chars
    return None

def _extract_sender_name_en(text: str) -> Optional[str]:
    """Extract sender name prioritizing explicit regex over spaCy."""
    # First try explicit regex (e.g. 'Applicant Name: Rakesh Patil')
    regex_match = _extract_sender_regex(text, "en")
    if regex_match:
        return regex_match

    # If no explicit keyword, fallback to spaCy NER
    try:
        import spacy
        nlp = spacy.load("en_core_web_sm")
        doc = nlp(text[:2000])
        persons = [ent.text for ent in doc.ents if ent.label_ == "PERSON"]
        if persons:
            name = persons[0].strip()
            name = re.sub(r'\s+', ' ', name)
            if len(name) > 2 and name.lower() not in ["sir", "madam"]:
                return name
    except (ImportError, OSError):
        pass

    return None


def _extract_sender_regex(text: str, language: str) -> Optional[str]:
    """Regex fallback for sender name extraction."""
    patterns = SENDER_PATTERNS_HI if language == "hi" else SENDER_PATTERNS_EN
    for pattern in patterns:
        match = re.search(pattern, text, re.MULTILINE)
        if match:
            name = match.group(1).strip()
            name = re.sub(r'\s+', ' ', name)
            if 2 < len(name) < 80:
                return name
    return None


def _extract_ref_number(text: str) -> Optional[str]:
    """Extract reference/file/application number."""
    for pattern in REF_PATTERNS:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            ref = match.group(1).strip().rstrip('.,;')
            if len(ref) >= 3:
                return ref
    return None


def extract_fields(raw_text: str, language: str = "en") -> Dict[str, Any]:
    """
    Main extraction function.

    Args:
        raw_text:   OCR-extracted text (string)
        language:   Detected language code ('en' or 'hi')

    Returns:
        dict with keys:
            - sender_name       : str or None
            - subject           : str or None
            - ref_number        : str or None
            - application_date  : datetime or None
            - all_dates         : list of datetime
            - word_count        : int
            - language          : str
    """
    if not raw_text or not raw_text.strip():
        return {
            "sender_name": None,
            "subject": None,
            "ref_number": None,
            "application_date": None,
            "all_dates": [],
            "word_count": 0,
            "language": language,
        }

    # ── Extract each field ────────────────────────────────────────────────
    subject = _extract_subject(raw_text, language)

    if language == "hi":
        sender_name = _extract_sender_regex(raw_text, "hi")
    else:
        sender_name = _extract_sender_name_en(raw_text)

    ref_number = _extract_ref_number(raw_text)
    all_dates = _extract_dates(raw_text, language)

    # Best candidate for application date: earliest date found
    application_date = min(all_dates) if all_dates else None

    # If no subject found, use first non-empty line as fallback
    if not subject:
        for line in raw_text.split('\n'):
            line = line.strip()
            if len(line) > 10 and not line.startswith(('Dear', 'To,', 'From,')):
                subject = line[:200]
                break

    word_count = len(raw_text.split())

    result = {
        "sender_name": sender_name,
        "subject": subject,
        "ref_number": ref_number,
        "application_date": application_date,
        "all_dates": all_dates,
        "word_count": word_count,
        "language": language,
    }

    logger.info(
        f"Extraction complete | lang={language} | "
        f"subject={'Yes' if subject else 'No'} | "
        f"sender={'Yes' if sender_name else 'No'} | "
        f"dates={len(all_dates)}"
    )

    return result


# ── Quick test ────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    test_en = """
    From: Ramesh Kumar Sharma
    Date: 19/08/2026
    Subject: Urgent RTI Application for Land Records
    Reference No: GovFlow-AB1234

    Dear PIO,
    This is an urgent application under Right to Information Act 2005.
    Please provide information regarding my land records immediately.
    """

    test_hi = """
    विषय: सूचना का अधिकार आवेदन - भूमि अभिलेखों हेतु
    आवेदक: रमेश कुमार
    तारीख: 19/08/2026
    संदर्भ नं: GF-2026-001

    यह सूचना का अधिकार अधिनियम 2005 के तहत एक तत्काल अनुरोध है।
    """

    print("=== English Extraction ===")
    result = extract_fields(test_en, "en")
    for k, v in result.items():
        print(f"  {k}: {v}")

    print("\n=== Hindi Extraction ===")
    result = extract_fields(test_hi, "hi")
    for k, v in result.items():
        print(f"  {k}: {v}")
