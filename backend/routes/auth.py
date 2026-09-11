from flask import Blueprint, request, jsonify, session
from backend.models import db, User
from backend.utils.security import validate_email, validate_password, get_current_user_id

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

@auth_bp.route('/signup', methods=['POST'])
def signup():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    confirm_password = data.get('confirm_password', '')

    # Validations
    if not username or not email or not password:
        return jsonify({"success": False, "message": "All fields are required."}), 400

    if not validate_email(email):
        return jsonify({"success": False, "message": "Invalid email address format."}), 400

    is_valid_pwd, pwd_error = validate_password(password)
    if not is_valid_pwd:
        return jsonify({"success": False, "message": pwd_error}), 400

    if confirm_password and password != confirm_password:
        return jsonify({"success": False, "message": "Passwords do not match."}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"success": False, "message": "An account with this email already exists."}), 409

    if User.query.filter_by(username=username).first():
        return jsonify({"success": False, "message": "Username is already taken."}), 409

    # Create User
    user = User(username=username, email=email)
    user.set_password(password)

    db.session.add(user)
    db.session.commit()

    # Log user in
    session['user_id'] = user.id
    session['username'] = user.username

    return jsonify({
        "success": True,
        "message": "Account created successfully!",
        "user": user.to_dict()
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({"success": False, "message": "Email and password are required."}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"success": False, "message": "Invalid email or password."}), 401

    session['user_id'] = user.id
    session['username'] = user.username

    return jsonify({
        "success": True,
        "message": "Logged in successfully!",
        "user": user.to_dict()
    }), 200


@auth_bp.route('/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    session.pop('username', None)
    return jsonify({"success": True, "message": "Logged out successfully."}), 200


@auth_bp.route('/me', methods=['GET'])
def get_current_user():
    user_id = get_current_user_id()
    if not user_id:
        return jsonify({"success": True, "authenticated": False, "user": None}), 200

    user = User.query.get(user_id)
    if not user:
        session.pop('user_id', None)
        return jsonify({"success": True, "authenticated": False, "user": None}), 200

    return jsonify({
        "success": True,
        "authenticated": True,
        "user": user.to_dict()
    }), 200
