"""
services/scorer.py - Resume Scoring Engine
============================================
Computes a weighted score out of 100 based on five sub-dimensions.
All logic is rule-based and works completely offline (no API key needed).
"""

import re
import logging
from typing import List

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────
# Score Weight Distribution (must sum to 100)
# ─────────────────────────────────────────────────────────────
WEIGHTS = {
    "keyword_score":    30,   # Breadth of relevant skills/keywords
    "structure_score":  25,   # Completeness of standard resume sections
    "action_verb_score":20,   # Use of strong action verbs
    "readability_score":15,   # Word count, sentence length, bullets
    "ats_score":        10,   # ATS-friendliness checks
}

# ATS-unfriendly content flags
ATS_RED_FLAGS = [
    "table", "text box", "header", "footer", "columns",
    "image", "graphic", "chart", "logo",
]

# Optimal resume length range (words)
OPTIMAL_MIN_WORDS = 300
OPTIMAL_MAX_WORDS = 800


def score_keywords(technical_skills: List[str], soft_skills: List[str]) -> float:
    """
    Score based on the number of recognised skills.
    - 15+ technical skills → full marks
    - 3+ soft skills → bonus points
    Max raw score: 100 (scaled to WEIGHTS["keyword_score"] later)
    """
    tech_score = min(len(technical_skills) / 15, 1.0) * 70
    soft_score = min(len(soft_skills) / 5, 1.0) * 30
    return round(tech_score + soft_score, 1)


def score_structure(sections: dict) -> float:
    """
    Score based on presence of key resume sections.
    Each important section adds points. Missing critical sections penalise.

    Sections and their weights:
      - experience:     25 pts (critical)
      - education:      20 pts (critical)
      - skills:         20 pts (critical)
      - summary:        15 pts (important)
      - contact/header: 10 pts (important)
      - projects:        5 pts (bonus)
      - certifications:  5 pts (bonus)
    """
    section_weights = {
        "experience":     25,
        "education":      20,
        "skills":         20,
        "summary":        15,
        "header":         10,
        "contact":        10,
        "projects":        5,
        "certifications":  5,
    }

    earned = 0
    section_keys = {k.lower() for k in sections.keys()}

    for section, weight in section_weights.items():
        if section in section_keys:
            # Check the section actually has content
            content = sections.get(section, "").strip()
            if len(content) > 20:  # at least 20 chars of real content
                earned += weight

    # Cap at 100
    return round(min(earned, 100), 1)


def score_action_verbs(action_verbs_found: List[str]) -> float:
    """
    Score based on how many strong action verbs appear.
    - 10+ verbs → 100/100
    - 0 verbs → 0/100
    """
    count = len(action_verbs_found)
    if count >= 10:
        return 100.0
    elif count >= 7:
        return 80.0
    elif count >= 5:
        return 65.0
    elif count >= 3:
        return 45.0
    elif count >= 1:
        return 25.0
    else:
        return 0.0


def score_readability(text_stats: dict, quantified: dict) -> float:
    """
    Score based on:
      - Word count (resume shouldn't be too short or too long)
      - Bullet point usage (good resumes use structured bullets)
      - Quantified achievements (numbers prove impact)

    Args:
        text_stats: Output from nlp_analyzer.count_sentences_and_bullets()
        quantified: Output from nlp_analyzer.check_quantified_achievements()
    """
    word_count    = text_stats.get("word_count", 0)
    bullet_count  = text_stats.get("bullet_count", 0)
    quant_count   = quantified.get("count", 0)
    score = 0.0

    # Word count (40 pts)
    if OPTIMAL_MIN_WORDS <= word_count <= OPTIMAL_MAX_WORDS:
        score += 40
    elif word_count > OPTIMAL_MAX_WORDS:
        # Penalise for being too long (verbose)
        overflow = word_count - OPTIMAL_MAX_WORDS
        score += max(40 - (overflow / 50) * 5, 10)
    else:
        # Too short
        score += max((word_count / OPTIMAL_MIN_WORDS) * 40, 0)

    # Bullet points (30 pts)
    if bullet_count >= 10:
        score += 30
    elif bullet_count >= 5:
        score += 20
    elif bullet_count >= 2:
        score += 10
    else:
        score += 0

    # Quantified achievements (30 pts)
    if quant_count >= 5:
        score += 30
    elif quant_count >= 3:
        score += 22
    elif quant_count >= 1:
        score += 12
    else:
        score += 0

    return round(min(score, 100), 1)


def score_ats(text: str, sections: dict) -> float:
    """
    ATS (Applicant Tracking System) compatibility score.
    Checks for common issues that ATS parsers struggle with.

    Checks:
      - Standard section headers present
      - No special characters in bulk
      - Contact info detectable
      - Appropriate length
    """
    score = 100.0

    # Check for ATS red flag phrases in the raw text (tables, text boxes etc.)
    text_lower = text.lower()
    for flag in ATS_RED_FLAGS:
        if flag in text_lower:
            score -= 8  # -8 per red flag, max -80

    # Penalise if no contact section detected
    if "contact" not in {k.lower() for k in sections.keys()} and \
       "header" not in {k.lower() for k in sections.keys()}:
        score -= 15

    # Penalise overly special characters (garbled PDF extraction)
    special_char_ratio = len(re.findall(r"[^\x20-\x7E\n\t]", text)) / max(len(text), 1)
    if special_char_ratio > 0.05:
        score -= 20

    # Penalise if too short to be a real resume
    word_count = len(text.split())
    if word_count < 100:
        score -= 30

    return round(max(score, 0), 1)


def compute_overall_score(
    keyword_score:    float,
    structure_score:  float,
    action_verb_score:float,
    readability_score:float,
    ats_score:        float,
) -> float:
    """
    Compute weighted overall score out of 100.
    """
    overall = (
        (keyword_score    * WEIGHTS["keyword_score"]    / 100) +
        (structure_score  * WEIGHTS["structure_score"]  / 100) +
        (action_verb_score* WEIGHTS["action_verb_score"]/ 100) +
        (readability_score* WEIGHTS["readability_score"]/ 100) +
        (ats_score        * WEIGHTS["ats_score"]        / 100)
    )
    return round(min(overall, 100), 1)


def get_score_label(score: float) -> dict:
    """
    Convert a numeric score into a human-readable label and colour class.
    Used by the frontend to show coloured badges.
    """
    if score >= 80:
        return {"label": "Excellent", "css_class": "score-excellent", "emoji": "🌟"}
    elif score >= 65:
        return {"label": "Good", "css_class": "score-good", "emoji": "✅"}
    elif score >= 50:
        return {"label": "Average", "css_class": "score-average", "emoji": "⚠️"}
    elif score >= 35:
        return {"label": "Needs Work", "css_class": "score-poor", "emoji": "📝"}
    else:
        return {"label": "Weak", "css_class": "score-weak", "emoji": "❌"}


def run_full_scoring(
    text: str,
    sections: dict,
    technical_skills: list,
    soft_skills: list,
    action_verbs: list,
    text_stats: dict,
    quantified: dict,
) -> dict:
    """
    Master scoring function: runs all sub-scorers and returns a
    complete score report dict ready to be stored in the database.

    Args:
        text:             Raw resume text
        sections:         Parsed resume sections dict
        technical_skills: List of extracted technical skills
        soft_skills:      List of extracted soft skills
        action_verbs:     List of action verbs found
        text_stats:       Word/bullet/sentence counts
        quantified:       Quantified achievements dict

    Returns:
        Dictionary with all scores and the composite overall_score.
    """
    kw_score     = score_keywords(technical_skills, soft_skills)
    struct_score = score_structure(sections)
    av_score     = score_action_verbs(action_verbs)
    read_score   = score_readability(text_stats, quantified)
    ats          = score_ats(text, sections)
    overall      = compute_overall_score(kw_score, struct_score, av_score, read_score, ats)

    return {
        "overall_score":     overall,
        "keyword_score":     kw_score,
        "structure_score":   struct_score,
        "action_verb_score": av_score,
        "readability_score": read_score,
        "ats_score":         ats,
        "score_label":       get_score_label(overall),
        "weights":           WEIGHTS,
    }
