"""
app.py - Flask Application Factory
====================================
Uses the Application Factory pattern so the app can be created with
different configs (dev / test / prod) and extensions initialised cleanly.

Run the app:
    python app.py
Or with Flask CLI:
    set FLASK_APP=app.py
    flask run
"""

import os
import markupsafe
from flask import Flask
from config import config_map
from extensions import db, login_manager


def create_app(config_name: str = None) -> Flask:
    """
    Create and configure a Flask application instance.

    Args:
        config_name: One of 'development', 'testing', 'production'.
                     Reads FLASK_ENV env var if not supplied.
    Returns:
        Configured Flask app.
    """
    app = Flask(__name__)

    # -- Pick config ------------------------------------------
    if config_name is None:
        config_name = os.environ.get("FLASK_ENV", "development")
    app.config.from_object(config_map.get(config_name, config_map["default"]))

    # -- Ensure upload folder exists --------------------------
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)
    os.makedirs(os.path.join(os.path.dirname(__file__), "database"), exist_ok=True)

    # -- Initialise extensions with the app ------------------
    db.init_app(app)
    login_manager.init_app(app)

    # -- Custom Jinja2 Filters --------------------------------
    @app.template_filter("nl2br")
    def nl2br_filter(value: str) -> markupsafe.Markup:
        """Convert newlines to <br> tags for display in HTML."""
        if not value:
            return markupsafe.Markup("")
        escaped = markupsafe.escape(value)
        return markupsafe.Markup(str(escaped).replace("\n", "<br>"))

    # -- User loader for Flask-Login --------------------------
    # Flask-Login calls this to reload the user object from the session.
    from models import User

    @login_manager.user_loader
    def load_user(user_id: str):
        return db.session.get(User, int(user_id))

    # -- Register Blueprints (route groups) ------------------
    from routes.auth_routes      import auth_bp
    from routes.resume_routes    import resume_bp
    from routes.dashboard_routes import dashboard_bp

    app.register_blueprint(auth_bp,      url_prefix="/auth")
    app.register_blueprint(resume_bp,    url_prefix="/resume")
    app.register_blueprint(dashboard_bp, url_prefix="/dashboard")

    # -- Main landing page (no blueprint needed) --------------
    from flask import render_template

    @app.route("/")
    def index():
        return render_template("index.html")

    # -- Create DB tables if they do not exist ----------------
    with app.app_context():
        db.create_all()

    return app


# -- Entry point ----------------------------------------------
if __name__ == "__main__":
    flask_app = create_app()
    flask_app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 5000)),
        debug=flask_app.config.get("DEBUG", True),
    )
