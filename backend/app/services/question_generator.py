import json
import logging
import random
from typing import Literal

from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from app.config import get_settings
from app.services.fallback_bank import get_randomized_fallback_questions

logger = logging.getLogger(__name__)


class GeneratedQuestionSchema(BaseModel):
    question_text: str = Field(..., description="Clear, self-contained technical MCQ question.")
    options: list[str] = Field(..., min_length=4, max_length=4, description="Exactly 4 distinct answer choices.")
    correct_option_index: int = Field(..., ge=0, le=3, description="Zero-based index (0 to 3) of the correct option.")
    explanation: str = Field(..., description="Brief 1-sentence explanation of why the correct answer is right.")


class GeneratedExamSchema(BaseModel):
    questions: list[GeneratedQuestionSchema] = Field(
        ..., min_length=25, max_length=25, description="Exactly 25 unique multiple-choice questions."
    )


def _is_usable_api_key(api_key: str) -> bool:
    cleaned = (api_key or "").strip()
    if not cleaned:
        return False
    placeholders = {"your_gemini_api_key_here", "changeme", "none", "null"}
    return cleaned.lower() not in placeholders


def _validate_and_normalize(raw_questions: list[dict]) -> list[dict]:
    if len(raw_questions) != 25:
        raise ValueError(f"Expected 25 questions, got {len(raw_questions)}")

    seen_texts: set[str] = set()
    normalized: list[dict] = []

    for idx, item in enumerate(raw_questions):
        q_text = str(item.get("question_text", "")).strip()
        options = [str(opt).strip() for opt in item.get("options", [])]
        correct_idx = item.get("correct_option_index")
        explanation = str(item.get("explanation", "")).strip()

        if not q_text or not explanation:
            raise ValueError(f"Question {idx} has empty text or explanation")
        if q_text.lower() in seen_texts:
            raise ValueError(f"Duplicate question text detected at index {idx}")
        seen_texts.add(q_text.lower())

        if len(options) != 4 or any(not opt for opt in options) or len(set(options)) != 4:
            raise ValueError(f"Question {idx} does not have 4 distinct non-empty options")
        if not isinstance(correct_idx, int) or not (0 <= correct_idx <= 3):
            raise ValueError(f"Question {idx} has invalid correct_option_index: {correct_idx}")

        normalized.append(
            {
                "question_text": q_text,
                "options": options,
                "correct_option_index": correct_idx,
                "explanation": explanation,
            }
        )

    return normalized


def generate_exam_questions(subject: str) -> tuple[list[dict], Literal["gemini", "fallback"]]:
    """Generate 25 unique MCQs for `subject` using Gemini 2.5 Flash, with local fallback."""
    settings = get_settings()
    if not _is_usable_api_key(settings.gemini_api_key):
        logger.info("GEMINI_API_KEY not configured; using randomized fallback bank for %s.", subject)
        return get_randomized_fallback_questions(subject, 25), "fallback"

    seed_nonce = random.randint(100000, 999999)
    prompt = (
        f"Generate exactly 25 unique, randomized, industry-relevant multiple-choice questions for the subject: '{subject}'.\n"
        f"Randomization seed: {seed_nonce}.\n"
        "Requirements:\n"
        "- Cover a balanced mix of fundamental, intermediate, and practical applied concepts.\n"
        "- Every question must be self-contained and unambiguous.\n"
        "- Provide exactly 4 distinct options per question, with only 1 unambiguously correct answer.\n"
        "- Vary the position of the correct option across indices 0, 1, 2, and 3.\n"
        "- Provide a concise 1-sentence explanation for the correct answer."
    )

    try:
        client = genai.Client(api_key=settings.gemini_api_key.strip())
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.85,
                response_mime_type="application/json",
                response_json_schema=GeneratedExamSchema.model_json_schema(),
            ),
        )
        raw_text = response.text or ""
        parsed = json.loads(raw_text)
        questions = _validate_and_normalize(parsed.get("questions", []))
        return questions, "gemini"
    except Exception as exc:
        logger.warning("Gemini generation failed for %s (%s). Falling back to local bank.", subject, exc)
        return get_randomized_fallback_questions(subject, 25), "fallback"
