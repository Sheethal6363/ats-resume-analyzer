"""
services/nlp_analyzer.py - NLP Skill & Keyword Extraction
===========================================================
Uses spaCy for entity recognition and a curated skills dictionary
to identify technical + soft skills in resume text.
"""

import re
import logging
from typing import List, Tuple

import spacy
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize, sent_tokenize

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────
# Load spaCy model (en_core_web_sm)
# If not installed, run: python -m spacy download en_core_web_sm
# ─────────────────────────────────────────────────────────────
try:
    nlp = spacy.load("en_core_web_sm")
    logger.info("spaCy model loaded successfully")
except OSError:
    logger.warning(
        "spaCy model 'en_core_web_sm' not found. "
        "Run: python -m spacy download en_core_web_sm"
    )
    nlp = None

# ─────────────────────────────────────────────────────────────
# Download NLTK data (stopwords, punkt)
# ─────────────────────────────────────────────────────────────
try:
    nltk.data.find("corpora/stopwords")
except LookupError:
    nltk.download("stopwords", quiet=True)

try:
    nltk.data.find("tokenizers/punkt")
except LookupError:
    nltk.download("punkt", quiet=True)

try:
    nltk.data.find("tokenizers/punkt_tab")
except LookupError:
    nltk.download("punkt_tab", quiet=True)

STOP_WORDS = set(stopwords.words("english"))

# ─────────────────────────────────────────────────────────────
# Curated Skills Dictionary
# Add more skills to each category as needed for your domain.
# ─────────────────────────────────────────────────────────────
TECHNICAL_SKILLS = {
    # Programming Languages
    "python", "java", "javascript", "typescript", "c++", "c#", "ruby",
    "go", "golang", "rust", "swift", "kotlin", "php", "scala", "r",
    "matlab", "perl", "dart", "elixir", "haskell", "lua",

    # Web Frameworks & Libraries
    "react", "angular", "vue", "vue.js", "next.js", "nuxt", "svelte",
    "flask", "django", "fastapi", "express", "node.js", "nodejs",
    "spring", "spring boot", "rails", "laravel", "asp.net",

    # Data Science / ML
    "machine learning", "deep learning", "neural networks", "nlp",
    "natural language processing", "computer vision", "tensorflow",
    "pytorch", "keras", "scikit-learn", "pandas", "numpy", "scipy",
    "matplotlib", "seaborn", "opencv", "hugging face", "transformers",
    "bert", "gpt", "llm", "reinforcement learning", "feature engineering",
    "data wrangling", "eda", "exploratory data analysis",

    # Databases
    "sql", "mysql", "postgresql", "sqlite", "mongodb", "redis",
    "cassandra", "elasticsearch", "dynamodb", "firebase", "oracle",
    "neo4j", "influxdb", "bigquery",

    # Cloud & DevOps
    "aws", "azure", "gcp", "google cloud", "docker", "kubernetes",
    "terraform", "ansible", "jenkins", "github actions", "ci/cd",
    "heroku", "vercel", "netlify", "linux", "bash", "shell scripting",
    "nginx", "apache", "cloudformation",

    # APIs & Tools
    "rest", "restful", "graphql", "grpc", "websocket", "oauth",
    "jwt", "swagger", "postman", "celery", "rabbitmq", "kafka",
    "git", "github", "gitlab", "bitbucket", "jira", "confluence",

    # Mobile
    "android", "ios", "react native", "flutter", "xamarin",

    # Other Tech
    "microservices", "serverless", "agile", "scrum", "devops",
    "blockchain", "solidity", "web3", "cybersecurity", "networking",
    "tcp/ip", "html", "css", "sass", "webpack", "vite",
}

SOFT_SKILLS = {
    "leadership", "communication", "teamwork", "problem solving",
    "problem-solving", "critical thinking", "time management",
    "adaptability", "creativity", "collaboration", "attention to detail",
    "analytical", "multitasking", "self-motivated", "organized",
    "interpersonal", "presentation", "negotiation", "conflict resolution",
    "mentoring", "coaching", "strategic thinking", "decision making",
    "project management", "stakeholder management", "customer service",
    "work ethic", "initiative", "empathy", "active listening",
}

ALL_SKILLS = TECHNICAL_SKILLS | SOFT_SKILLS

# ─────────────────────────────────────────────────────────────
# Action verbs commonly used in strong resumes
# ─────────────────────────────────────────────────────────────
ACTION_VERBS = {
    "achieved", "accelerated", "built", "created", "delivered",
    "designed", "developed", "drove", "engineered", "established",
    "executed", "generated", "implemented", "improved", "increased",
    "launched", "led", "managed", "optimised", "optimized", "oversaw",
    "pioneered", "produced", "reduced", "refactored", "scaled",
    "shipped", "solved", "spearheaded", "streamlined", "transformed",
    "architected", "automated", "collaborated", "contributed", "coordinated",
    "deployed", "enhanced", "facilitated", "maintained", "mentored",
    "migrated", "negotiated", "orchestrated", "owned", "published",
    "researched", "resolved", "reviewed", "supervised", "tested",
}


def extract_skills(text: str) -> Tuple[List[str], List[str]]:
    """
    Extract technical and soft skills from resume text.

    Strategy:
      1. Lowercase the text, normalise whitespace.
      2. Match against the curated TECHNICAL_SKILLS and SOFT_SKILLS sets.
         Multi-word skills (e.g. 'machine learning') are matched as phrases.
      3. Optionally use spaCy NER to catch skills mentioned as PRODUCT/ORG
         entities not in our dictionary.

    Returns:
        Tuple of (technical_skills_list, soft_skills_list)
    """
    text_lower = text.lower()

    # ── Dictionary-based matching ────────────────────────────
    found_technical = set()
    for skill in TECHNICAL_SKILLS:
        # Use word boundary for single words, direct substring for multi-word
        if " " in skill:
            if skill in text_lower:
                found_technical.add(skill)
        else:
            # \b avoids matching 'r' inside 'react'
            if re.search(r"\b" + re.escape(skill) + r"\b", text_lower):
                found_technical.add(skill)

    found_soft = set()
    for skill in SOFT_SKILLS:
        pattern = r"\b" + re.escape(skill) + r"\b"
        if re.search(pattern, text_lower):
            found_soft.add(skill)

    # ── spaCy NER boost ──────────────────────────────────────
    # Catch proper-noun tech tools (e.g. "Snowflake", "Figma") not in our dict
    if nlp:
        try:
            doc = nlp(text[:50000])  # spaCy has a default limit
            for ent in doc.ents:
                if ent.label_ in ("PRODUCT", "ORG", "WORK_OF_ART"):
                    ent_lower = ent.text.lower().strip()
                    if ent_lower in TECHNICAL_SKILLS:
                        found_technical.add(ent_lower)
        except Exception as e:
            logger.warning(f"spaCy NER failed: {e}")

    return (
        sorted(found_technical),
        sorted(found_soft),
    )


def extract_action_verbs(text: str) -> List[str]:
    """
    Find action verbs used in the resume.
    Returns a sorted list of unique action verbs found.
    """
    text_lower = text.lower()
    found = set()
    for verb in ACTION_VERBS:
        if re.search(r"\b" + re.escape(verb) + r"\b", text_lower):
            found.add(verb)
    return sorted(found)


def check_quantified_achievements(text: str) -> dict:
    """
    Detect whether the resume contains quantified results
    (percentages, dollar amounts, large numbers, time periods).

    Returns:
        dict with 'found' (bool) and 'examples' (list of strings)
    """
    # Patterns: 20%, $5M, 3x, reduced by 50, saved $200K, etc.
    patterns = [
        r"\d+\s*%",                      # percentages
        r"\$[\d,]+[KMBkmb]?",           # dollar amounts
        r"\d+[xX]\s*(faster|improvement|increase|growth)",
        r"\b\d{2,}\s*(users?|customers?|clients?|employees?|team)",
        r"(increased|reduced|improved|grew|saved|generated)\s+\w+\s+by\s+\d+",
        r"\b(million|billion|thousand)\b",
    ]

    examples = []
    for pattern in patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        if matches:
            for m in matches[:2]:  # limit to 2 examples per pattern
                if isinstance(m, tuple):
                    m = " ".join(m)
                examples.append(m.strip())

    return {
        "found": len(examples) > 0,
        "count": len(examples),
        "examples": examples[:5],  # show top 5
    }


def count_sentences_and_bullets(text: str) -> dict:
    """
    Count bullet points and sentences — used for readability scoring.
    """
    lines = text.split("\n")
    bullet_lines = [
        l for l in lines
        if re.match(r"^\s*[•\-\*\+◦▪▸►>]\s+", l)
    ]

    # Sentence count via NLTK
    try:
        sentences = sent_tokenize(text)
        sentence_count = len(sentences)
    except Exception:
        sentence_count = text.count(". ")

    return {
        "bullet_count": len(bullet_lines),
        "sentence_count": sentence_count,
        "word_count": len(text.split()),
        "char_count": len(text),
    }


def get_all_keywords(text: str) -> List[str]:
    """
    Extract all meaningful (non-stopword) keywords from the resume.
    Used for TF-IDF based JD matching.
    """
    text_lower = text.lower()
    # Tokenise and remove stopwords + punctuation
    try:
        tokens = word_tokenize(text_lower)
    except Exception:
        tokens = re.findall(r"\b[a-z][a-z0-9\+#\-.]{1,}\b", text_lower)

    keywords = [
        t for t in tokens
        if t not in STOP_WORDS and len(t) > 2 and t.isalpha()
    ]
    return keywords
