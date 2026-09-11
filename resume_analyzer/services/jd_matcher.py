"""
services/jd_matcher.py - Job Description Matching
===================================================
Uses TF-IDF vectorisation + cosine similarity to compare
a resume against a job description and find matched/missing keywords.
"""

import re
import logging
from typing import List, Tuple

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from nltk.corpus import stopwords

logger = logging.getLogger(__name__)

try:
    STOP_WORDS = list(stopwords.words("english"))
except Exception:
    STOP_WORDS = []


def preprocess_text(text: str) -> str:
    """
    Lowercase, remove punctuation, collapse whitespace.
    Keeps numbers (they can be meaningful in a JD: '5 years experience').
    """
    text = text.lower()
    text = re.sub(r"[^\w\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def compute_similarity(resume_text: str, jd_text: str) -> float:
    """
    Compute TF-IDF cosine similarity between resume and job description.

    Steps:
      1. Preprocess both texts.
      2. Fit a TF-IDF vectoriser on both together.
      3. Transform each text into a TF-IDF vector.
      4. Compute cosine similarity (0.0 → 1.0) and scale to 0–100.

    Returns:
        Match percentage (0.0 to 100.0)
    """
    try:
        resume_clean = preprocess_text(resume_text)
        jd_clean     = preprocess_text(jd_text)

        # Fit vectoriser on both documents together
        vectorizer = TfidfVectorizer(
            stop_words=STOP_WORDS,
            max_features=5000,
            ngram_range=(1, 2),   # include bigrams like "machine learning"
        )
        tfidf_matrix = vectorizer.fit_transform([resume_clean, jd_clean])

        # Cosine similarity between the two document vectors
        similarity = cosine_similarity(tfidf_matrix[0], tfidf_matrix[1])[0][0]
        return round(float(similarity) * 100, 1)

    except Exception as e:
        logger.error(f"Similarity computation failed: {e}")
        return 0.0


def extract_jd_keywords(jd_text: str, top_n: int = 30) -> List[str]:
    """
    Extract the most important keywords from a job description using TF-IDF.
    Returns the top N keywords by TF-IDF weight.
    """
    try:
        jd_clean = preprocess_text(jd_text)

        vectorizer = TfidfVectorizer(
            stop_words=STOP_WORDS,
            max_features=1000,
            ngram_range=(1, 2),
        )
        tfidf_matrix = vectorizer.fit_transform([jd_clean])
        feature_names = vectorizer.get_feature_names_out()
        scores        = tfidf_matrix.toarray()[0]

        # Sort by TF-IDF score descending
        ranked = sorted(
            zip(feature_names, scores), key=lambda x: x[1], reverse=True
        )
        # Return top keywords that are at least 3 chars long
        return [kw for kw, score in ranked if len(kw) >= 3][:top_n]

    except Exception as e:
        logger.error(f"JD keyword extraction failed: {e}")
        return []


def find_matched_and_missing(
    resume_text: str,
    jd_keywords: List[str],
) -> Tuple[List[str], List[str]]:
    """
    Compare JD keywords against resume text to identify:
      - matched_keywords: JD keywords found in the resume
      - missing_keywords: JD keywords NOT found in the resume

    Args:
        resume_text: Raw resume text.
        jd_keywords: List of important JD keywords (from extract_jd_keywords).

    Returns:
        Tuple of (matched_keywords, missing_keywords)
    """
    resume_lower = resume_text.lower()
    matched  = []
    missing  = []

    for kw in jd_keywords:
        # Check if keyword (or its significant part) appears in resume
        kw_clean = preprocess_text(kw)
        if kw_clean and kw_clean in resume_lower:
            matched.append(kw)
        else:
            missing.append(kw)

    return matched, missing


def run_jd_matching(resume_text: str, jd_text: str) -> dict:
    """
    Full JD matching pipeline. Returns a dict with all results.
    Call this from the resume route after upload.
    """
    if not jd_text or not jd_text.strip():
        return {
            "jd_match_score":    None,
            "matched_keywords":  [],
            "missing_keywords":  [],
            "jd_keywords":       [],
        }

    match_score   = compute_similarity(resume_text, jd_text)
    jd_keywords   = extract_jd_keywords(jd_text, top_n=25)
    matched, missing = find_matched_and_missing(resume_text, jd_keywords)

    return {
        "jd_match_score":   match_score,
        "matched_keywords": matched,
        "missing_keywords": missing,
        "jd_keywords":      jd_keywords,
    }
