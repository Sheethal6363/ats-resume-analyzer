import os
from flask import Flask, jsonify
from flask_cors import CORS

from config import config_by_name
from backend.models.db import db
from backend.services.ai_service import AIService
from backend.services.chat_service import ChatService


def create_app(config_name=None):
    if config_name is None:
        config_name = os.environ.get('FLASK_ENV', 'development')

    app = Flask(
        __name__,
        template_folder=os.path.join(os.path.dirname(__file__), '..', 'templates'),
        static_folder=os.path.join(os.path.dirname(__file__), '..', 'static')
    )

    # Load configuration
    config_cls = config_by_name.get(config_name, config_by_name['default'])
    app.config.from_object(config_cls)

    # Initialize extensions
    db.init_app(app)
    CORS(app)

    # Instantiate services
    ai_service = AIService(app.config)
    chat_service = ChatService(
        ai_service=ai_service,
        max_context_messages=app.config.get('MAX_CONTEXT_MESSAGES', 10)
    )
    app.ai_service = ai_service
    app.chat_service = chat_service

    # Create tables automatically
    with app.app_context():
        # Ensure instance folder exists for sqlite database
        instance_path = os.path.join(app.root_path, '..', 'instance')
        os.makedirs(instance_path, exist_ok=True)
        db.create_all()

    # Register blueprints
    from backend.routes.views import views_bp
    from backend.routes.auth import auth_bp
    from backend.routes.chat import chat_bp
    from backend.routes.conversations import conversations_bp

    app.register_blueprint(views_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(chat_bp)
    app.register_blueprint(conversations_bp)

    # Error handlers
    @app.errorhandler(404)
    def page_not_found(e):
        return jsonify({"success": False, "message": "Resource not found"}), 404

    @app.errorhandler(500)
    def internal_server_error(e):
        app.logger.error(f"Internal Error: {e}")
        return jsonify({"success": False, "message": "Internal server error occurred."}), 500

    return app
