from flask import Blueprint, request, jsonify, current_app
from backend.utils.security import get_current_user_id, get_or_create_session_id

conversations_bp = Blueprint('conversations', __name__, url_prefix='/api/conversations')

def get_chat_service():
    return current_app.chat_service

@conversations_bp.route('', methods=['GET'])
def list_conversations():
    user_id = get_current_user_id()
    session_id = get_or_create_session_id() if not user_id else None
    
    chat_service = get_chat_service()
    convs = chat_service.get_user_conversations(user_id=user_id, session_id=session_id)
    return jsonify({
        "success": True,
        "data": [conv.to_dict() for conv in convs]
    }), 200


@conversations_bp.route('', methods=['POST'])
def create_conversation():
    data = request.get_json() or {}
    title = data.get('title', 'New Chat').strip()
    
    user_id = get_current_user_id()
    session_id = get_or_create_session_id() if not user_id else None

    chat_service = get_chat_service()
    conv = chat_service.create_conversation(user_id=user_id, session_id=session_id, title=title)
    return jsonify({
        "success": True,
        "data": conv.to_dict()
    }), 201


@conversations_bp.route('/<int:conversation_id>', methods=['GET'])
def get_conversation(conversation_id):
    user_id = get_current_user_id()
    session_id = get_or_create_session_id() if not user_id else None

    chat_service = get_chat_service()
    conv = chat_service.get_conversation_by_id(conversation_id, user_id=user_id, session_id=session_id)
    if not conv:
        return jsonify({"success": False, "message": "Conversation not found."}), 404

    return jsonify({
        "success": True,
        "data": conv.to_dict(include_messages=True)
    }), 200


@conversations_bp.route('/<int:conversation_id>', methods=['PUT'])
def update_conversation(conversation_id):
    data = request.get_json() or {}
    title = data.get('title', '').strip()
    if not title:
        return jsonify({"success": False, "message": "Title cannot be empty."}), 400

    user_id = get_current_user_id()
    session_id = get_or_create_session_id() if not user_id else None

    chat_service = get_chat_service()
    success = chat_service.rename_conversation(conversation_id, title, user_id=user_id, session_id=session_id)
    if not success:
        return jsonify({"success": False, "message": "Conversation not found or unauthorized."}), 404

    return jsonify({"success": True, "message": "Conversation title updated."}), 200


@conversations_bp.route('/<int:conversation_id>', methods=['DELETE'])
def delete_conversation(conversation_id):
    user_id = get_current_user_id()
    session_id = get_or_create_session_id() if not user_id else None

    chat_service = get_chat_service()
    success = chat_service.delete_conversation(conversation_id, user_id=user_id, session_id=session_id)
    if not success:
        return jsonify({"success": False, "message": "Conversation not found or unauthorized."}), 404

    return jsonify({"success": True, "message": "Conversation deleted successfully."}), 200


@conversations_bp.route('/search', methods=['GET'])
def search_conversations():
    q = request.args.get('q', '').strip()
    user_id = get_current_user_id()
    session_id = get_or_create_session_id() if not user_id else None

    chat_service = get_chat_service()
    results = chat_service.search_conversations(q, user_id=user_id, session_id=session_id)
    return jsonify({
        "success": True,
        "data": [conv.to_dict() for conv in results]
    }), 200
