"""
routes/dashboard_routes.py - Dashboard Blueprint
=================================================
Handles: /dashboard/ (user home + upload form), /dashboard/history
"""

import json
from flask import Blueprint, render_template, redirect, url_for, flash
from flask_login import login_required, current_user
from models import ResumeAnalysis

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/")
@login_required
def index():
    """
    Main dashboard: shows upload form + list of recent analyses.
    """
    # Get the 10 most recent analyses for this user
    recent = (
        ResumeAnalysis.query
        .filter_by(user_id=current_user.id)
        .order_by(ResumeAnalysis.uploaded_at.desc())
        .limit(10)
        .all()
    )

    # Compute a quick stats summary
    total_analyses = ResumeAnalysis.query.filter_by(user_id=current_user.id).count()
    best_score = 0
    if total_analyses:
        best = (
            ResumeAnalysis.query
            .filter_by(user_id=current_user.id)
            .order_by(ResumeAnalysis.overall_score.desc())
            .first()
        )
        best_score = best.overall_score if best else 0

    return render_template(
        "dashboard.html",
        recent_analyses = recent,
        total_analyses  = total_analyses,
        best_score      = best_score,
    )


@dashboard_bp.route("/history")
@login_required
def history():
    """Show full paginated analysis history."""
    page = 1
    per_page = 15
    try:
        from flask import request
        page = int(request.args.get("page", 1))
    except Exception:
        pass

    pagination = (
        ResumeAnalysis.query
        .filter_by(user_id=current_user.id)
        .order_by(ResumeAnalysis.uploaded_at.desc())
        .paginate(page=page, per_page=per_page, error_out=False)
    )

    return render_template("history.html", pagination=pagination)
