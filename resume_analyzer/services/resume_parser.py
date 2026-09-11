"""
services/resume_parser.py - Resume Text Extraction
====================================================
Handles PDF (via pdfplumber with PyPDF2 fallback) and DOCX file parsing.
Returns structured raw text ready for NLP analysis.
"""

import os
import re
import logging
import docx
import pdfplumber
import PyPDF2

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────
# Section header patterns (regex) used to split the resume
# into named sections. Order matters — more specific first.
# ─────────────────────────────────────────────────────────────
SECTION_HEADERS = {
    "contact":        r"\b(contact\s*info(rmation)?|personal\s*details?)\b",
    "summary":        r"\b(professional\s*summary|summary|objective|profile|about\s*me)\b",
    "skills":         r"\b(skills?|technical\s*skills?|core\s*competencies|expertise)\b",
    "experience":     r"\b(experience|work\s*experience|employment|work\s*history|professional\s*experience)\b",
    "education":      r"\b(education|academic(s)?|qualifications?)\b",
    "certifications": r"\b(certifications?|licenses?|credentials?|courses?)\b",
    "projects":       r"\b(projects?|portfolio|personal\s*projects?)\b",
    "awards":         r"\b(awards?|honors?|achievements?|accomplishments?)\b",
    "languages":      r"\b(languages?|language\s*proficiency)\b",
    "references":     r"\b(references?)\b",
}


def extract_text_from_pdf(filepath: str) -> str:
    """
    Extract all text from a PDF file.
    Tries pdfplumber first (better layout handling),
    falls back to PyPDF2 if pdfplumber returns nothing.
    """
    text = ""

    # ── Primary: pdfplumber ──────────────────────────────────
    try:
        with pdfplumber.open(filepath) as pdf:
            pages_text = []
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    pages_text.append(page_text)
            text = "\n".join(pages_text)
    except Exception as e:
        logger.warning(f"pdfplumber failed: {e} — trying PyPDF2")

    # ── Fallback: PyPDF2 ─────────────────────────────────────
    if not text.strip():
        try:
            with open(filepath, "rb") as f:
                reader = PyPDF2.PdfReader(f)
                pages_text = []
                for page in reader.pages:
                    page_text = page.extract_text()
                    if page_text:
                        pages_text.append(page_text)
                text = "\n".join(pages_text)
        except Exception as e:
            logger.error(f"PyPDF2 also failed: {e}")

    return text.strip()


def extract_text_from_docx(filepath: str) -> str:
    """
    Extract all text from a Word (.docx) document.
    Reads paragraphs and table cells (resumes often use tables).
    """
    try:
        doc = docx.Document(filepath)
        parts = []

        # Regular paragraphs
        for para in doc.paragraphs:
            if para.text.strip():
                parts.append(para.text.strip())

        # Table cells (some resume templates embed content in tables)
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip():
                        parts.append(cell.text.strip())

        return "\n".join(parts)
    except Exception as e:
        logger.error(f"DOCX parsing failed: {e}")
        return ""


def extract_text(filepath: str) -> str:
    """
    Main dispatcher: picks the right extractor based on file extension.
    Returns the raw text string or raises ValueError for unsupported types.
    """
    ext = os.path.splitext(filepath)[1].lower()

    if ext == ".pdf":
        return extract_text_from_pdf(filepath)
    elif ext == ".docx":
        return extract_text_from_docx(filepath)
    else:
        raise ValueError(f"Unsupported file type: {ext}")


def parse_sections(text: str) -> dict:
    """
    Split raw resume text into named sections using header pattern matching.

    Strategy:
      1. Split text into lines.
      2. For each line, check if it matches a section header regex.
      3. Accumulate lines under the current section label.
      4. Return a dict: { section_name: "section content" }

    Args:
        text: Raw resume text.
    Returns:
        Dictionary mapping section names to their text content.
    """
    lines = text.split("\n")
    sections = {}
    current_section = "header"   # Lines before any recognised header go here
    buffer = []

    for line in lines:
        stripped = line.strip()
        if not stripped:
            buffer.append("")
            continue

        # Check if this line IS a section header
        matched_section = None
        for section_name, pattern in SECTION_HEADERS.items():
            if re.search(pattern, stripped, re.IGNORECASE):
                # Only treat as header if the line is short (< 50 chars)
                # to avoid false positives inside bullet points
                if len(stripped) < 50:
                    matched_section = section_name
                    break

        if matched_section:
            # Save previous buffer under current section
            if buffer:
                sections[current_section] = "\n".join(buffer).strip()
            current_section = matched_section
            buffer = []
        else:
            buffer.append(stripped)

    # Save the last buffered section
    if buffer:
        sections[current_section] = "\n".join(buffer).strip()

    return sections


def extract_contact_info(text: str) -> dict:
    """
    Pull contact information from the raw text using regex patterns.
    Returns a dict with email, phone, linkedin, github, location fields.
    """
    contact = {
        "email":    None,
        "phone":    None,
        "linkedin": None,
        "github":   None,
        "location": None,
    }

    # Email
    email_match = re.search(
        r"[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}", text
    )
    if email_match:
        contact["email"] = email_match.group(0)

    # Phone (handles +91, (123), dots, dashes)
    phone_match = re.search(
        r"(\+?\d[\d\s\-().]{8,}\d)", text
    )
    if phone_match:
        contact["phone"] = phone_match.group(0).strip()

    # LinkedIn
    linkedin_match = re.search(
        r"linkedin\.com/in/[\w\-]+", text, re.IGNORECASE
    )
    if linkedin_match:
        contact["linkedin"] = "https://" + linkedin_match.group(0)

    # GitHub
    github_match = re.search(
        r"github\.com/[\w\-]+", text, re.IGNORECASE
    )
    if github_match:
        contact["github"] = "https://" + github_match.group(0)

    return contact
