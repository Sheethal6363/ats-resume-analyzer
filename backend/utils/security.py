import re
from functools import wraps
from flask import session, jsonify, request

def login_required(f):
    """Decorator to enforce login on protected API endpoints."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({
                "success": False,
                "error": "Unauthorized",
                "message": "Please log in to access this feature."
            }), 401
        return f(*args, **kwargs)
    return decorated_function

def validate_email(email: str) -> bool:
    """Validate email format using regex."""
    if not email:
        return False
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email.strip()))

def validate_password(password: str) -> tuple[bool, str]:
    """
    Validate password strength:
    - At least 6 characters long
    """
    if not password or len(password) < 6:
        return False, "Password must be at least 6 characters long."
    return True, ""

def get_current_user_id():
    """Retrieve current logged in user ID from session if exists."""
    return session.get('user_id')

def get_or_create_session_id():
    """Retrieve or create a unique guest session ID if user is not logged in."""
    if 'session_id' not in session:
        import uuid
        session['session_id'] = str(uuid.uuid4())
    return session['session_id']
