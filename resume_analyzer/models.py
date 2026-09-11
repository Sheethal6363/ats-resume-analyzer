"""
models.py - SQLAlchemy Database Models
Defines two tables:
  - User           : stores registered users (email, hashed password)
  - ResumeAnalysis : stores each upload + full analysis result per user
"""

from datetime import datetime, timezone
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash
from extensions import db


class User(UserMixin, db.Model):
    """
    Represents a registered user.
    UserMixin provides: is_authenticated, is_active, is_anonymous, get_id()
    """
    __tablename__ = "users"

    id            = db.Column(db.Integer, primary_key=True)
    username      = db.Column(db.String(80),  unique=True,  nullable=False)
    email         = db.Column(db.String(120), unique=True,  nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    created_at    = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # One user can have many resume analysis records
    analyses = db.relationship("ResumeAnalysis", backref="owner", lazy="dynamic",
                               cascade="all, delete-orphan")

    def set_password(self, password: str) -> None:
        """Hash and store password using Werkzeug pbkdf2."""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        """Verify a plaintext password against the stored hash."""
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f"<User {self.username}>"


class ResumeAnalysis(db.Model):
    """
    Stores the result of one resume upload + analysis run.
    JSON-serialisable fields keep the schema flexible.
    """
    __tablename__ = "resume_analyses"

    id            = db.Column(db.Integer, primary_key=True)
    user_id       = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    # File metadata
    original_filename = db.Column(db.String(255), nullable=False)
    stored_filename   = db.Column(db.String(255), nullable=False)
    file_type         = db.Column(db.String(10))
    uploaded_at       = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Scores (0-100)
    overall_score        = db.Column(db.Float, default=0.0)
    keyword_score        = db.Column(db.Float, default=0.0)
    structure_score      = db.Column(db.Float, default=0.0)
    action_verb_score    = db.Column(db.Float, default=0.0)
    readability_score    = db.Column(db.Float, default=0.0)
    ats_score            = db.Column(db.Float, default=0.0)

    # Extracted content (JSON strings)
    extracted_text       = db.Column(db.Text)
    skills_json          = db.Column(db.Text)
    sections_json        = db.Column(db.Text)
    suggestions_json     = db.Column(db.Text)

    # Job Description matching
    job_description         = db.Column(db.Text)
    jd_match_score          = db.Column(db.Float)
    matched_keywords_json   = db.Column(db.Text)
    missing_keywords_json   = db.Column(db.Text)

    # AI feedback
    ai_feedback          = db.Column(db.Text)
    ai_summary_rewrite   = db.Column(db.Text)

    def __repr__(self):
        return f"<ResumeAnalysis id={self.id} score={self.overall_score}>"