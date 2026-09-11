from flask import Blueprint, request, jsonify, current_app, Response
from backend.utils.security import get_current_user_id, get_or_create_session_id

chat_bp = Blueprint('chat', __name__, url_prefix='/api/chat')

def get_chat_service():
    return current_app.chat_service

@chat_bp.route('', methods=['POST'])
def send_message():
    data = request.get_json() or {}
    message_text = data.get('message', '').strip()
    conversation_id = data.get('conversation_id')

    if not message_text:
        return jsonify({
            "success": False,
            "message": "Please enter a message."
        }), 400

    user_id = get_current_user_id()
    session_id = get_or_create_session_id() if not user_id else None

    chat_service = get_chat_service()

    try:
        result = chat_service.process_chat_message(
            user_message=message_text,
            conversation_id=conversation_id,
            user_id=user_id,
            session_id=session_id
        )
        return jsonify(result), 200

    except ValueError as ve:
        return jsonify({"success": False, "message": str(ve)}), 400
    except Exception as e:
        current_app.logger.error(f"Chat processing error: {str(e)}")
        return jsonify({
            "success": False,
            "message": "Sorry, I couldn't generate a response right now. Please try again."
        }), 500


@chat_bp.route('/regenerate', methods=['POST'])
def regenerate_response():
    data = request.get_json() or {}
    conversation_id = data.get('conversation_id')

    if not conversation_id:
        return jsonify({"success": False, "message": "Conversation ID required."}), 400

    user_id = get_current_user_id()
    session_id = get_or_create_session_id() if not user_id else None

    chat_service = get_chat_service()
    conv = chat_service.get_conversation_by_id(conversation_id, user_id=user_id, session_id=session_id)

    if not conv or not conv.messages:
        return jsonify({"success": False, "message": "No conversation history found to regenerate."}), 400

    # Find last user message
    last_user_msg = None
    for msg in reversed(conv.messages):
        if msg.role == 'user':
            last_user_msg = msg.content
            break

    if not last_user_msg:
        return jsonify({"success": False, "message": "No previous user message found."}), 400

    # Delete the last assistant message if present
    if conv.messages[-1].role == 'assistant':
        from backend.models import db
        db.session.delete(conv.messages[-1])
        db.session.commit()

    # Re-process last user message
    try:
        result = chat_service.process_chat_message(
            user_message=last_user_msg,
            conversation_id=conversation_id,
            user_id=user_id,
            session_id=session_id
        )
        return jsonify(result), 200
    except Exception as e:
        current_app.logger.error(f"Regeneration error: {str(e)}")
        return jsonify({
            "success": False,
            "message": "Failed to regenerate response. Please try again."
        }), 500


@chat_bp.route('/export/<int:conversation_id>', methods=['GET'])
def export_chat(conversation_id):
    user_id = get_current_user_id()
    session_id = get_or_create_session_id() if not user_id else None

    chat_service = get_chat_service()
    export_content = chat_service.export_conversation(conversation_id, user_id=user_id, session_id=session_id)

    if not export_content:
        return jsonify({"success": False, "message": "Conversation not found."}), 404

    filename = f"chat_export_{conversation_id}.txt"
    return Response(
        export_content,
        mimetype="text/plain",
        headers={"Content-Disposition": f"attachment;filename={filename}"}
    )
