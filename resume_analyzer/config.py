"""
config.py - Application Configuration
Reads settings from environment variables (via .env file).
Three config classes let you switch between dev/test/prod easily.
"""

import os
from dotenv import load_dotenv

# Load variables from .env file into os.environ
load_dotenv()

BASE_DIR = os.path.abspath(os.path.dirname(__file__))


class Config:
    """Base configuration shared across all environments."""

    # Security - IMPORTANT: Change SECRET_KEY in production!
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-fallback-key-change-in-prod")

    # Database - SQLite stored in the database/ folder
    SQLALCHEMY_DATABASE_URI = "sqlite:///" + os.path.join(
        BASE_DIR, "database", "resume_analyzer.db"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # File Uploads
    UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")
    MAX_CONTENT_LENGTH = int(os.environ.get("MAX_UPLOAD_MB", 5)) * 1024 * 1024
    ALLOWED_EXTENSIONS = {"pdf", "docx"}

    # OpenAI (optional - app works without it via fallback)
    # Set OPENAI_API_KEY in your .env file to enable real AI feedback.
    OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "")
    OPENAI_MODEL = os.environ.get("OPENAI_MODEL", "gpt-3.5-turbo")

    # WTForms CSRF
    WTF_CSRF_ENABLED = True


class DevelopmentConfig(Config):
    """Development - debug mode on, verbose errors."""
    DEBUG = True
    TESTING = False


class TestingConfig(Config):
    """Testing - uses in-memory SQLite, CSRF disabled."""
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    WTF_CSRF_ENABLED = False


class ProductionConfig(Config):
    """Production - debug off, stricter settings."""
    DEBUG = False
    TESTING = False


# Map string names to config classes (used in app.py)
config_map = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
    "default": DevelopmentConfig,
}