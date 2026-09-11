"""
extensions.py - Flask Extension Instances
Create extension objects here (NOT inside app factory) to avoid
circular imports. They are initialised with the app in app.py.
"""

from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager

# SQLAlchemy ORM instance - imported by models.py and services
db = SQLAlchemy()

# Flask-Login manager - handles user sessions
login_manager = LoginManager()

# Redirect anonymous users to the login page
login_manager.login_view = "auth.login"
login_manager.login_message = "Please log in to access this page."
login_manager.login_message_category = "warning"