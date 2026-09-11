# AI Resume Analyzer — Setup Guide

## 1. Prerequisites
- Python 3.10 or newer  (check: `python --version`)
- pip (check: `pip --version`)

---

## 2. Create & Activate Virtual Environment

```bash
# Windows (PowerShell)
python -m venv venv
.\venv\Scripts\Activate.ps1

# macOS / Linux
python -m venv venv
source venv/bin/activate
```

---

## 3. Install Python Dependencies

```bash
pip install -r requirements.txt
```

> This installs Flask, SQLAlchemy, pdfplumber, python-docx, spaCy, NLTK, scikit-learn, openai, reportlab, and all other packages.

---

## 4. Download NLP Model (Required)

spaCy needs a pre-trained English model for keyword extraction:

```bash
python -m spacy download en_core_web_sm
```

---

## 5. Download NLTK Data (Required)

```bash
python -c "import nltk; nltk.download('stopwords'); nltk.download('punkt'); nltk.download('averaged_perceptron_tagger')"
```

---

## 6. Configure Environment Variables

Copy `.env.example` to `.env` and fill in:

```bash
cp .env.example .env    # macOS / Linux
copy .env.example .env  # Windows
```

Open `.env` and set:

```
SECRET_KEY=some-long-random-string
OPENAI_API_KEY=sk-...         # Leave blank to use offline rule-based fallback
OPENAI_MODEL=gpt-3.5-turbo
```

> **The app works fully offline without an OpenAI key.** All scoring and feedback will use the built-in rule-based analyzer. When you add an OpenAI key, it automatically switches to AI-powered feedback.

---

## 7. Run the Application

```bash
python app.py
```

Then open: **http://127.0.0.1:5000**

---

## 8. Environment Variable Reference

| Variable | Default | Description |
|---|---|---|
| `SECRET_KEY` | `dev-fallback-key...` | Flask session signing key — **change in production** |
| `OPENAI_API_KEY` | *(empty)* | Your OpenAI key — leave blank for offline mode |
| `OPENAI_MODEL` | `gpt-3.5-turbo` | GPT model to use for AI feedback |
| `MAX_UPLOAD_MB` | `5` | Max resume file size in MB |
| `FLASK_ENV` | `development` | `development` or `production` |
| `PORT` | `5000` | Server port |

---

## 9. Project Structure

```
resume_analyzer/
+-- app.py                  # Flask app factory + entry point
+-- config.py               # Config classes (dev/test/prod)
+-- extensions.py           # db + login_manager instances
+-- models.py               # SQLAlchemy models: User, ResumeAnalysis
+-- requirements.txt        # All Python dependencies
+-- .env.example            # Environment variable template
+-- .gitignore
¦
+-- routes/
¦   +-- auth_routes.py      # /auth/login, /auth/signup, /auth/logout
¦   +-- resume_routes.py    # /resume/upload, /resume/analyze
¦   +-- dashboard_routes.py # /dashboard/, /dashboard/history
¦
+-- services/
¦   +-- resume_parser.py    # PDF/DOCX text extraction
¦   +-- nlp_analyzer.py     # spaCy skill/keyword extraction
¦   +-- scorer.py           # Resume scoring logic (0-100)
¦   +-- jd_matcher.py       # TF-IDF cosine similarity vs JD
¦   +-- ai_feedback.py      # OpenAI API + rule-based fallback
¦
+-- static/
¦   +-- css/
¦   ¦   +-- style.css       # Main stylesheet + dark mode
¦   +-- js/
¦   ¦   +-- main.js         # Dark mode toggle, chart animations
¦   +-- uploads/            # Uploaded resume files (gitignored)
¦
+-- templates/
¦   +-- base.html           # Base layout with navbar + footer
¦   +-- index.html          # Landing page
¦   +-- login.html          # Login form
¦   +-- signup.html         # Registration form
¦   +-- dashboard.html      # User dashboard + history
¦   +-- result.html         # Analysis results page
¦
+-- database/
    +-- resume_analyzer.db  # SQLite DB (auto-created on first run)
```
