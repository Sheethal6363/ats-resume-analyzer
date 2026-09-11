"""
routes/resume_routes.py - Resume Upload & Analysis Blueprint
=============================================================
Handles: /resume/upload, /resume/analyze/<id>, /resume/delete/<id>
Orchestrates the full pipeline: parse → NLP → score → JD match → feedback
"""

import os
import json
import uuid
import logging
from datetime import datetime, timezone

from flask import (
    Blueprint, render_template, redirect, url_for,
    flash, request, current_app, jsonify
)
from flask_login import login_required, current_user
from werkzeug.utils import secure_filename

from extensions import db
from models import ResumeAnalysis
from services import resume_parser, nlp_analyzer, scorer, jd_matcher, ai_feedback

logger = logging.getLogger(__name__)
resume_bp = Blueprint("resume", __name__)


def allowed_file(filename: str) -> bool:
    """Check file extension is in the allowed set (pdf, docx)."""
    allowed = current_app.config.get("ALLOWED_EXTENSIONS", {"pdf", "docx"})
    return "." in filename and filename.rsplit(".", 1)[1].lower() in allowed


@resume_bp.route("/upload", methods=["GET", "POST"])
@login_required
def upload():
    """
    GET:  Show the upload form (redirects to dashboard).
    POST: Accept file + optional JD, run full analysis, save to DB,
          redirect to result page.
    """
    if request.method == "GET":
        return redirect(url_for("dashboard.index"))

    # ── Validate uploaded file ───────────────────────────────
    if "resume" not in request.files:
        flash("No file selected. Please choose a PDF or DOCX file.", "warning")
        return redirect(url_for("dashboard.index"))

    file = request.files["resume"]
    if file.filename == "":
        flash("No file selected.", "warning")
        return redirect(url_for("dashboard.index"))

    if not allowed_file(file.filename):
        flash("Invalid file type. Only PDF and DOCX files are accepted.", "danger")
        return redirect(url_for("dashboard.index"))

    # ── Save file securely ───────────────────────────────────
    original_name   = file.filename
    file_ext        = original_name.rsplit(".", 1)[1].lower()
    safe_name       = secure_filename(original_name)
    unique_filename = f"{current_user.id}_{uuid.uuid4().hex[:8]}_{safe_name}"
    upload_folder   = current_app.config["UPLOAD_FOLDER"]
    filepath        = os.path.join(upload_folder, unique_filename)

    try:
        file.save(filepath)
    except Exception as e:
        logger.error(f"File save failed: {e}")
        flash("Could not save file. Please try again.", "danger")
        return redirect(url_for("dashboard.index"))

    # ── Extract text ─────────────────────────────────────────
    try:
        text = resume_parser.extract_text(filepath)
    except Exception as e:
        logger.error(f"Text extraction failed: {e}")
        flash("Could not parse the file. Please ensure it is a valid PDF/DOCX.", "danger")
        os.remove(filepath)
        return redirect(url_for("dashboard.index"))

    if len(text.strip()) < 50:
        flash(
            "The uploaded file appears to be empty or the text could not be extracted. "
            "Try a different file or ensure it is not image-only.", "warning"
        )
        os.remove(filepath)
        return redirect(url_for("dashboard.index"))

    # ── Parse sections & contact info ────────────────────────
    sections        = resume_parser.parse_sections(text)
    contact_info    = resume_parser.extract_contact_info(text)

    # ── NLP Analysis ─────────────────────────────────────────
    technical_skills, soft_skills = nlp_analyzer.extract_skills(text)
    action_verbs    = nlp_analyzer.extract_action_verbs(text)
    text_stats      = nlp_analyzer.count_sentences_and_bullets(text)
    quantified      = nlp_analyzer.check_quantified_achievements(text)

    # ── Scoring ──────────────────────────────────────────────
    score_report = scorer.run_full_scoring(
        text             = text,
        sections         = sections,
        technical_skills = technical_skills,
        soft_skills      = soft_skills,
        action_verbs     = action_verbs,
        text_stats       = text_stats,
        quantified       = quantified,
    )

    # ── Job Description Matching (optional) ──────────────────
    jd_text   = request.form.get("job_description", "").strip()
    jd_result = jd_matcher.run_jd_matching(text, jd_text)

    # ── AI / Rule-based Feedback ─────────────────────────────
    feedback_data = ai_feedback.get_feedback(
        analysis_data={
            **score_report,
            "text":            text,
            "sections":        sections,
            "sections_keys":   list(sections.keys()),
            "technical_skills":technical_skills,
            "soft_skills":     soft_skills,
            "contact":         contact_info,
            "quantified":      quantified,
            "word_count":      text_stats.get("word_count", 0),
            "bullet_count":    text_stats.get("bullet_count", 0),
            "ats_score":       score_report.get("ats_score", 0),
        },
        config=current_app.config,
    )

    # ── Build AI summary rewrite (bonus — only with OpenAI) ──
    api_key = current_app.config.get("OPENAI_API_KEY", "")
    summary_text = sections.get("summary", "")
    rewritten_summary = ""
    if api_key and summary_text:
        try:
            rewritten_summary = ai_feedback.generate_ai_summary_rewrite(
                summary_text, api_key,
                current_app.config.get("OPENAI_MODEL", "gpt-3.5-turbo")
            )
        except Exception:
            pass

    # ── Save analysis to database ─────────────────────────────
    analysis = ResumeAnalysis(
        user_id           = current_user.id,
        original_filename = original_name,
        stored_filename   = unique_filename,
        file_type         = file_ext,
        overall_score     = score_report["overall_score"],
        keyword_score     = score_report["keyword_score"],
        structure_score   = score_report["structure_score"],
        action_verb_score = score_report["action_verb_score"],
        readability_score = score_report["readability_score"],
        ats_score         = score_report["ats_score"],
        extracted_text    = text[:10000],  # store first 10k chars
        skills_json       = json.dumps({
            "technical": technical_skills,
            "soft":      soft_skills,
            "action_verbs": action_verbs,
        }),
        sections_json     = json.dumps({k: v[:500] for k, v in sections.items()}),
        suggestions_json  = json.dumps(feedback_data["suggestions"]),
        job_description   = jd_text[:5000] if jd_text else None,
        jd_match_score    = jd_result.get("jd_match_score"),
        matched_keywords_json = json.dumps(jd_result.get("matched_keywords", [])),
        missing_keywords_json = json.dumps(jd_result.get("missing_keywords", [])),
        ai_feedback           = feedback_data["ai_feedback"],
        ai_summary_rewrite    = rewritten_summary,
    )
    db.session.add(analysis)
    db.session.commit()

    flash("Resume analysed successfully! Here are your results.", "success")
    return redirect(url_for("resume.result", analysis_id=analysis.id))


@resume_bp.route("/result/<int:analysis_id>")
@login_required
def result(analysis_id: int):
    """Show the full analysis result page for a given analysis ID."""
    analysis = ResumeAnalysis.query.get_or_404(analysis_id)

    # Security: users can only view their own analyses
    if analysis.user_id != current_user.id:
        flash("Access denied.", "danger")
        return redirect(url_for("dashboard.index"))

    # Deserialise JSON fields
    skills_data      = json.loads(analysis.skills_json or "{}")
    sections_data    = json.loads(analysis.sections_json or "{}")
    suggestions      = json.loads(analysis.suggestions_json or "[]")
    matched_keywords = json.loads(analysis.matched_keywords_json or "[]")
    missing_keywords = json.loads(analysis.missing_keywords_json or "[]")

    score_label      = scorer.get_score_label(analysis.overall_score)

    return render_template(
        "result.html",
        analysis         = analysis,
        skills_data      = skills_data,
        sections_data    = sections_data,
        suggestions      = suggestions,
        matched_keywords = matched_keywords,
        missing_keywords = missing_keywords,
        score_label      = score_label,
        weights          = scorer.WEIGHTS,
    )


@resume_bp.route("/delete/<int:analysis_id>", methods=["POST"])
@login_required
def delete(analysis_id: int):
    """Delete an analysis record + its uploaded file."""
    analysis = ResumeAnalysis.query.get_or_404(analysis_id)

    if analysis.user_id != current_user.id:
        flash("Access denied.", "danger")
        return redirect(url_for("dashboard.index"))

    # Delete physical file
    filepath = os.path.join(
        current_app.config["UPLOAD_FOLDER"], analysis.stored_filename
    )
    if os.path.exists(filepath):
        os.remove(filepath)

    db.session.delete(analysis)
    db.session.commit()
    flash("Analysis deleted.", "info")
    return redirect(url_for("dashboard.index"))
