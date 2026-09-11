"""
services/ai_feedback.py - AI Feedback Generator
=================================================
Generates actionable improvement suggestions for the resume.

- If OPENAI_API_KEY is set: uses GPT to produce rich, nuanced feedback.
- If no key is set (or API fails): falls back to a detailed rule-based
  feedback engine that works 100% offline.

This file is the only place you need to touch to upgrade AI quality.
"""

import os
import logging
from typing import List

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────
# Try to import the OpenAI client (may not be installed in minimal setups)
# ─────────────────────────────────────────────────────────────
try:
    from openai import OpenAI
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False
    logger.info("openai package not installed — using rule-based fallback")


# ─────────────────────────────────────────────────────────────
# Rule-based suggestion bank
# Each entry is a dict with: condition (lambda), tip (string)
# ─────────────────────────────────────────────────────────────
SUGGESTION_RULES = [
    # Action verbs
    {
        "id": "low_action_verbs",
        "condition": lambda d: d.get("action_verb_score", 100) < 50,
        "tip": (
            "💡 Use stronger action verbs to start your bullet points. "
            "Examples: Architected, Delivered, Spearheaded, Optimised, Launched. "
            "Action verbs make your impact immediately clear to recruiters."
        ),
    },
    # Quantified achievements
    {
        "id": "no_metrics",
        "condition": lambda d: not d.get("quantified", {}).get("found", False),
        "tip": (
            "📊 Add measurable results to your bullet points. "
            "Instead of 'Improved performance', write 'Improved API response time by 40%, "
            "serving 10,000+ daily users'. Numbers prove real-world impact."
        ),
    },
    # Missing summary
    {
        "id": "no_summary",
        "condition": lambda d: "summary" not in d.get("sections_keys", []),
        "tip": (
            "📝 Add a 3–4 sentence Professional Summary at the top. "
            "This is the first thing recruiters read. Include your years of experience, "
            "top skills, and what you are seeking."
        ),
    },
    # Missing skills section
    {
        "id": "no_skills",
        "condition": lambda d: "skills" not in d.get("sections_keys", []),
        "tip": (
            "🛠 Add a dedicated Skills section listing your technical and soft skills. "
            "ATS systems scan for specific keywords — a skills section makes it easy."
        ),
    },
    # Missing experience
    {
        "id": "no_experience",
        "condition": lambda d: "experience" not in d.get("sections_keys", []),
        "tip": (
            "💼 Add a Work Experience section with your job titles, companies, "
            "dates, and bullet-point achievements for each role."
        ),
    },
    # Missing education
    {
        "id": "no_education",
        "condition": lambda d: "education" not in d.get("sections_keys", []),
        "tip": (
            "🎓 Add an Education section with your degree(s), institution, "
            "graduation year, and relevant coursework or GPA if above 3.5."
        ),
    },
    # Too short
    {
        "id": "too_short",
        "condition": lambda d: d.get("word_count", 500) < 250,
        "tip": (
            "📄 Your resume appears to be too short (under 250 words). "
            "Expand your experience bullet points and add a skills section. "
            "Aim for 400–700 words for a one-page resume."
        ),
    },
    # Too long
    {
        "id": "too_long",
        "condition": lambda d: d.get("word_count", 0) > 900,
        "tip": (
            "✂️ Your resume is quite long. Consider trimming older or less relevant "
            "experience. Recruiters spend an average of 7 seconds on first scan — "
            "keep it to 1 page (2 pages max for senior roles)."
        ),
    },
    # Low structure score
    {
        "id": "poor_structure",
        "condition": lambda d: d.get("structure_score", 100) < 50,
        "tip": (
            "🗂 Ensure your resume has clearly labelled sections with standard headings: "
            "Contact Info, Summary, Skills, Experience, Education. "
            "ATS parsers rely on these headers to categorise your information."
        ),
    },
    # Missing bullet points
    {
        "id": "no_bullets",
        "condition": lambda d: d.get("bullet_count", 10) < 3,
        "tip": (
            "• Use bullet points in your Experience section instead of paragraphs. "
            "Each bullet should describe one accomplishment using the format: "
            "Action verb + Task + Result (with metric)."
        ),
    },
    # Low keyword diversity
    {
        "id": "low_keywords",
        "condition": lambda d: len(d.get("technical_skills", [])) < 5,
        "tip": (
            "🔍 Add more specific technical skills to pass ATS keyword filters. "
            "Include technologies, tools, frameworks, and methodologies relevant "
            "to your target role."
        ),
    },
    # Missing contact info
    {
        "id": "no_contact",
        "condition": lambda d: not d.get("contact", {}).get("email"),
        "tip": (
            "📧 Make sure your email address is clearly visible at the top. "
            "Also add your LinkedIn profile URL and GitHub/portfolio link if applicable."
        ),
    },
    # Missing projects
    {
        "id": "no_projects",
        "condition": lambda d: "projects" not in d.get("sections_keys", [])
                              and len(d.get("technical_skills", [])) > 3,
        "tip": (
            "🚀 Consider adding a Projects section highlighting 2–3 personal or "
            "academic projects. Include tech stack, your role, and outcomes. "
            "This is especially valuable for students and career changers."
        ),
    },
    # ATS issues
    {
        "id": "ats_issues",
        "condition": lambda d: d.get("ats_score", 100) < 60,
        "tip": (
            "🤖 Your resume may have ATS compatibility issues. Tips: "
            "(1) Use standard section headers, (2) Avoid tables and text boxes, "
            "(3) Use common fonts like Arial/Calibri, (4) Submit as .docx when possible."
        ),
    },
    # Generic tip always shown
    {
        "id": "tailor_to_jd",
        "condition": lambda d: True,
        "tip": (
            "🎯 Always tailor your resume for each job application. "
            "Mirror keywords from the job description naturally in your experience "
            "and skills sections to maximise ATS match scores."
        ),
    },
]


def generate_rule_based_feedback(analysis_data: dict) -> List[str]:
    """
    Run all suggestion rules against the analysis data and return
    the list of applicable improvement tips.

    Args:
        analysis_data: Dict containing scores, sections, skills, stats etc.
    Returns:
        List of suggestion strings (max 10 most relevant).
    """
    suggestions = []

    for rule in SUGGESTION_RULES:
        try:
            if rule["condition"](analysis_data):
                suggestions.append(rule["tip"])
        except Exception as e:
            logger.warning(f"Rule '{rule['id']}' evaluation failed: {e}")

    # Limit to 10 most actionable suggestions
    return suggestions[:10]


def generate_openai_feedback(
    resume_text: str,
    scores: dict,
    technical_skills: List[str],
    sections: dict,
    api_key: str,
    model: str = "gpt-3.5-turbo",
) -> str:
    """
    Use the OpenAI Chat API to generate rich, personalised resume feedback.

    Only called when OPENAI_API_KEY is configured.
    Falls back to rule-based on any API error.

    Args:
        resume_text:      Raw resume text (truncated to 3000 chars)
        scores:           Score dict from scorer.run_full_scoring()
        technical_skills: List of extracted technical skills
        sections:         Dict of parsed resume sections
        api_key:          OpenAI API key string
        model:            GPT model name

    Returns:
        Feedback string (markdown-formatted)
    """
    if not OPENAI_AVAILABLE:
        logger.warning("OpenAI package not available")
        return ""

    try:
        client = OpenAI(api_key=api_key)

        # Build a focused prompt — keep it concise to save tokens
        sections_present = list(sections.keys())
        prompt = f"""You are an expert resume coach reviewing a resume for a job applicant.

Resume excerpt (first 2500 characters):
---
{resume_text[:2500]}
---

Analysis Summary:
- Overall Score: {scores.get('overall_score', 'N/A')}/100
- Keywords/Skills Score: {scores.get('keyword_score', 'N/A')}/100
- Structure Score: {scores.get('structure_score', 'N/A')}/100
- Action Verbs Score: {scores.get('action_verb_score', 'N/A')}/100
- Readability Score: {scores.get('readability_score', 'N/A')}/100
- ATS Score: {scores.get('ats_score', 'N/A')}/100
- Sections Detected: {', '.join(sections_present)}
- Technical Skills Found: {', '.join(technical_skills[:15])}

Please provide:
1. 3-4 sentences of overall assessment
2. Top 5 specific, actionable improvement suggestions (as bullet points)
3. One thing the candidate is doing well

Format your response in clear markdown. Keep it concise and encouraging."""

        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a professional resume coach. Be specific, encouraging, and action-oriented."},
                {"role": "user", "content": prompt},
            ],
            max_tokens=600,
            temperature=0.7,
        )

        return response.choices[0].message.content.strip()

    except Exception as e:
        logger.error(f"OpenAI API error: {e}")
        return ""


def generate_ai_summary_rewrite(
    original_summary: str,
    api_key: str,
    model: str = "gpt-3.5-turbo",
) -> str:
    """
    [BONUS] Use OpenAI to rewrite the candidate's summary section
    to be more impactful and professional.
    """
    if not OPENAI_AVAILABLE or not api_key:
        return ""

    try:
        client = OpenAI(api_key=api_key)
        prompt = f"""Rewrite the following resume summary to be more impactful, 
professional, and ATS-friendly. Keep it to 3-4 sentences. 
Use strong, active language. Focus on value delivered.

Original Summary:
{original_summary[:500]}

Rewritten Summary:"""

        response = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=200,
            temperature=0.8,
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        logger.error(f"Summary rewrite failed: {e}")
        return ""


def get_feedback(analysis_data: dict, config=None) -> dict:
    """
    Main entry point for feedback generation.
    Tries OpenAI first, falls back to rule-based.

    Args:
        analysis_data: Full analysis result dict
        config:        Flask app.config dict (to read OPENAI_API_KEY)

    Returns:
        Dict with 'ai_feedback' (str) and 'suggestions' (list of str)
    """
    api_key = ""
    model   = "gpt-3.5-turbo"

    if config:
        api_key = config.get("OPENAI_API_KEY", "")
        model   = config.get("OPENAI_MODEL", "gpt-3.5-turbo")

    ai_feedback_text = ""

    # ── Try OpenAI if key is provided ────────────────────────
    if api_key and api_key.startswith("sk-"):
        logger.info("Using OpenAI for feedback generation")
        ai_feedback_text = generate_openai_feedback(
            resume_text      = analysis_data.get("text", ""),
            scores           = analysis_data,
            technical_skills = analysis_data.get("technical_skills", []),
            sections         = analysis_data.get("sections", {}),
            api_key          = api_key,
            model            = model,
        )
    else:
        logger.info("No OpenAI key — using rule-based fallback feedback")

    # ── Always generate rule-based suggestions too ────────────
    suggestions = generate_rule_based_feedback(analysis_data)

    return {
        "ai_feedback":  ai_feedback_text,  # empty string if no API key
        "suggestions":  suggestions,
        "used_ai":      bool(ai_feedback_text),
    }
