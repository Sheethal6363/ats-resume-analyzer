from flask import Blueprint, render_template, session, redirect, url_for

views_bp = Blueprint('views', __name__)

@views_bp.route('/')
def landing():
    return render_template('index.html')

@views_bp.route('/chat')
def chat():
    return render_template('chat.html')

@views_bp.route('/login')
def login():
    if 'user_id' in session:
        return redirect(url_for('views.chat'))
    return render_template('login.html')

@views_bp.route('/signup')
def signup():
    if 'user_id' in session:
        return redirect(url_for('views.chat'))
    return render_template('signup.html')
