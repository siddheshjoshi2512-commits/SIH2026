"""
ml/ocr_engine.py
================
Multilingual OCR Engine for GovFlow MVP-1.

Supports:
  - English (printed text)
  - Hindi / Devanagari (printed text)
  - Auto language detection
  - Input: PDF bytes, image bytes, or plain text
  - Output: raw text string + detected language code
"""

import os
import io
import logging
from typing import Optional, Tuple

# --- Tesseract path config ---
# Override via environment variable TESSERACT_PATH if installed elsewhere
TESSERACT_PATH = os.getenv(
    "TESSERACT_PATH",
    r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)

POPPLER_PATH = os.getenv(
    "POPPLER_PATH",
    r"C:\poppler-26.02.0\Library\bin"
)

logger = logging.getLogger(__name__)


def _configure_tesseract():
    """Configure pytesseract path. Called lazily."""
    try:
        import pytesseract
        if os.path.exists(TESSERACT_PATH):
            pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH
        return pytesseract
    except ImportError:
        raise ImportError(
            "pytesseract not installed. Run: pip install pytesseract pillow"
        )


def _detect_language(text: str) -> str:
    """
    Detect language of text.
    Returns ISO 639-1 code: 'en', 'hi', or 'unknown'.
    """
    # Check if Devanagari Unicode block characters are present
    # Devanagari block: U+0900–U+097F
    devanagari_chars = sum(
        1 for ch in text if '\u0900' <= ch <= '\u097F'
    )
    if devanagari_chars > 5:
        return "hi"

    try:
        from langdetect import detect, DetectorFactory
        DetectorFactory.seed = 42  # Reproducibility
        lang = detect(text)
        return lang if lang in ("en", "hi") else "en"
    except Exception:
        return "en"


def _image_to_text(image, lang_hint: str = "eng") -> str:
    """Run Tesseract OCR on a PIL Image."""
    pytesseract = _configure_tesseract()
    from PIL import Image

    # Build language string
    # Tesseract lang codes: eng (English), hin (Hindi)
    # Combined: "eng+hin" for multilingual
    tess_lang = "eng+hin"  # Always try both for best coverage

    config = "--oem 3 --psm 6"  # OEM 3 = default LSTM, PSM 6 = assume block of text
    text = pytesseract.image_to_string(image, lang=tess_lang, config=config)
    return text.strip()


def ocr_from_image_bytes(image_bytes: bytes) -> Tuple[str, str]:
    """
    Run OCR on raw image bytes (PNG, JPEG, TIFF, BMP, etc.)

    Returns:
        (extracted_text, detected_language)  e.g. ("Some text...", "hi")
    """
    from PIL import Image

    try:
        image = Image.open(io.BytesIO(image_bytes))
        raw_text = _image_to_text(image)
        lang = _detect_language(raw_text)
        logger.info(f"OCR complete. Detected language: {lang}, chars: {len(raw_text)}")
        return raw_text, lang
    except Exception as e:
        logger.error(f"Image OCR failed: {e}")
        return "", "en"


def ocr_from_pdf_bytes(pdf_bytes: bytes) -> Tuple[str, str]:
    """
    Run OCR on PDF bytes. Converts each page to image, then runs Tesseract.

    Returns:
        (extracted_text, detected_language)
    """
    try:
        from pdf2image import convert_from_bytes
    except ImportError:
        raise ImportError(
            "pdf2image not installed. Run: pip install pdf2image\n"
            "Also ensure Poppler is installed and on PATH."
        )

    try:
        # Convert PDF pages to PIL Images
        poppler_kwarg = {}
        if os.path.exists(POPPLER_PATH):
            poppler_kwarg["poppler_path"] = POPPLER_PATH

        images = convert_from_bytes(pdf_bytes, dpi=200, **poppler_kwarg)
        all_text_parts = []

        for i, image in enumerate(images):
            logger.info(f"Processing PDF page {i + 1}/{len(images)}")
            page_text = _image_to_text(image)
            all_text_parts.append(page_text)

        full_text = "\n\n".join(all_text_parts)
        lang = _detect_language(full_text)
        logger.info(f"PDF OCR complete. Pages: {len(images)}, language: {lang}")
        return full_text, lang

    except Exception as e:
        logger.error(f"PDF OCR failed: {e}")
        return "", "en"


def ocr_from_text_bytes(text_bytes: bytes) -> Tuple[str, str]:
    """
    Handle plain text files (.txt). No OCR needed, just decode.

    Returns:
        (decoded_text, detected_language)
    """
    try:
        text = text_bytes.decode("utf-8", errors="replace")
        lang = _detect_language(text)
        return text.strip(), lang
    except Exception as e:
        logger.error(f"Text decode failed: {e}")
        return "", "en"


def run_ocr(file_bytes: bytes, mime_type: str = "auto") -> Tuple[str, str]:
    """
    Main OCR dispatcher. Routes to the correct OCR method based on MIME type.

    Args:
        file_bytes: Raw file bytes
        mime_type:  MIME type string e.g. "application/pdf", "image/jpeg",
                    "text/plain", or "auto" for auto-detection

    Returns:
        (extracted_text, detected_language)  language: "en" | "hi"
    """
    if mime_type == "auto":
        # Sniff the file header
        header = file_bytes[:8]
        if header[:4] == b'%PDF':
            mime_type = "application/pdf"
        elif header[:2] in (b'\xff\xd8', b'\x89PNG', b'GIF8', b'BM'):
            mime_type = "image/jpeg"
        else:
            mime_type = "text/plain"

    mime_lower = mime_type.lower()

    if "pdf" in mime_lower:
        return ocr_from_pdf_bytes(file_bytes)
    elif any(img in mime_lower for img in ["jpeg", "jpg", "png", "tiff", "bmp", "gif", "webp", "image"]):
        return ocr_from_image_bytes(file_bytes)
    elif "text" in mime_lower:
        return ocr_from_text_bytes(file_bytes)
    else:
        logger.warning(f"Unknown MIME type '{mime_type}', attempting text decode.")
        return ocr_from_text_bytes(file_bytes)


# ── Quick test ──────────────────────────────────────────────────────────────
if __name__ == "__main__":
    # Test with a simple synthetic text block
    sample_en = b"Subject: RTI Application for land records\nApplicant: Ramesh Kumar\nDate: 19/08/2026\nThis is an urgent request under Right to Information Act 2005."
    sample_hi = "विषय: आरटीआई आवेदन - भूमि अभिलेखों हेतु\nआवेदक: रमेश कुमार\nतारीख: 19/08/2026\nयह सूचना का अधिकार अधिनियम 2005 के तहत एक तत्काल अनुरोध है।".encode("utf-8")

    print("=== English Text Test ===")
    text, lang = ocr_from_text_bytes(sample_en)
    print(f"Language: {lang}\nText:\n{text}\n")

    print("=== Hindi Text Test ===")
    text, lang = ocr_from_text_bytes(sample_hi)
    print(f"Language: {lang}\nText:\n{text}\n")
