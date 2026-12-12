from datetime import datetime, timedelta, timezone
import json
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth_utils import get_current_user
from app.database import get_db
from app.models import ExamAttempt, ExamSession, User
from app.schemas import (
    ExamAttemptDetailOut,
    ExamAttemptSummaryOut,
    ExamGenerateRequest,
    ExamGenerateResponse,
    ExamSubmitRequest,
    PublicQuestionOut,
    QuestionReviewOut,
    SubjectOut,
)
from app.services.question_generator import generate_exam_questions
from app.subjects import SUBJECT_NAMES, SUBJECTS

router = APIRouter(prefix="/exams", tags=["Exams"])

EXAM_DURATION_SECONDS = 25 * 60
PASS_PERCENTAGE_THRESHOLD = 60.0


def _build_attempt_summary(attempt: ExamAttempt, review_items: list[dict]) -> ExamAttemptSummaryOut:
    attempted_count = sum(1 for item in review_items if item.get("selected_option_index") is not None)
    return ExamAttemptSummaryOut(
        id=attempt.id,
        subject=attempt.subject,
        score=attempt.score,
        total_questions=attempt.total_questions,
        percentage=attempt.percentage,
        accuracy=attempt.accuracy,
        attempted_count=attempted_count,
        time_taken=attempt.time_taken,
        passed=attempt.passed,
        timestamp=attempt.timestamp,
    )


@router.get("/subjects", response_model=list[SubjectOut])
def list_subjects(current_user: User = Depends(get_current_user)):
    return [SubjectOut(**s) for s in SUBJECTS]


@router.post("/generate", response_model=ExamGenerateResponse, status_code=status.HTTP_201_CREATED)
def generate_exam(
    payload: ExamGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    subject = payload.subject.strip()
    if subject not in SUBJECT_NAMES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported subject '{subject}'.",
        )

    questions, source = generate_exam_questions(subject)
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(seconds=EXAM_DURATION_SECONDS)
    session_id = str(uuid.uuid4())

    exam_session = ExamSession(
        id=session_id,
        user_id=current_user.id,
        subject=subject,
        questions_json=json.dumps(questions),
        generation_source=source,
        started_at=now,
        expires_at=expires_at,
        is_submitted=False,
    )
    db.add(exam_session)
    db.commit()

    # Security rule: never expose correct_option_index or explanation while exam is in progress.
    public_questions = [
        PublicQuestionOut(
            index=idx,
            question_text=q["question_text"],
            options=q["options"],
        )
        for idx, q in enumerate(questions)
    ]

    return ExamGenerateResponse(
        session_id=session_id,
        subject=subject,
        total_questions=len(public_questions),
        duration_seconds=EXAM_DURATION_SECONDS,
        started_at=now,
        expires_at=expires_at,
        generation_source=source,
        questions=public_questions,
    )


@router.post("/submit", response_model=ExamAttemptDetailOut)
def submit_exam(
    payload: ExamSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    exam_session = (
        db.query(ExamSession)
        .filter(ExamSession.id == payload.session_id, ExamSession.user_id == current_user.id)
        .first()
    )
    if not exam_session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam session not found.",
        )

    # Idempotent return if already submitted (e.g., auto-submit racing with manual click).
    if exam_session.is_submitted:
        existing_attempt = (
            db.query(ExamAttempt)
            .filter(ExamAttempt.session_id == exam_session.id, ExamAttempt.user_id == current_user.id)
            .first()
        )
        if existing_attempt:
            review_items = json.loads(existing_attempt.answers_json)
            summary = _build_attempt_summary(existing_attempt, review_items)
            return ExamAttemptDetailOut(
                **summary.model_dump(),
                review=[QuestionReviewOut(**item) for item in review_items],
            )
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Exam session already submitted.")

    questions: list[dict] = json.loads(exam_session.questions_json)
    total_questions = len(questions)
    score = 0
    attempted_count = 0
    review_items: list[dict] = []

    for idx, q in enumerate(questions):
        raw_selected = payload.answers.get(str(idx))
        selected_idx = raw_selected if isinstance(raw_selected, int) and 0 <= raw_selected <= 3 else None
        correct_idx = int(q["correct_option_index"])
        is_correct = selected_idx is not None and selected_idx == correct_idx

        if selected_idx is not None:
            attempted_count += 1
        if is_correct:
            score += 1

        review_items.append(
            {
                "question_index": idx,
                "question_text": q["question_text"],
                "options": q["options"],
                "selected_option_index": selected_idx,
                "correct_option_index": correct_idx,
                "is_correct": is_correct,
                "explanation": q["explanation"],
            }
        )

    percentage = round((score / total_questions) * 100, 1) if total_questions else 0.0
    accuracy = round((score / attempted_count) * 100, 1) if attempted_count else 0.0
    passed = percentage >= PASS_PERCENTAGE_THRESHOLD
    clamped_time = max(0, min(int(payload.time_taken), EXAM_DURATION_SECONDS))

    exam_session.is_submitted = True
    attempt = ExamAttempt(
        user_id=current_user.id,
        session_id=exam_session.id,
        subject=exam_session.subject,
        score=score,
        total_questions=total_questions,
        percentage=percentage,
        accuracy=accuracy,
        time_taken=clamped_time,
        passed=passed,
        answers_json=json.dumps(review_items),
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    summary = _build_attempt_summary(attempt, review_items)
    return ExamAttemptDetailOut(
        **summary.model_dump(),
        review=[QuestionReviewOut(**item) for item in review_items],
    )


@router.get("/history", response_model=list[ExamAttemptSummaryOut])
def get_exam_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    attempts = (
        db.query(ExamAttempt)
        .filter(ExamAttempt.user_id == current_user.id)
        .order_by(ExamAttempt.timestamp.desc(), ExamAttempt.id.desc())
        .all()
    )
    results: list[ExamAttemptSummaryOut] = []
    for attempt in attempts:
        review_items = json.loads(attempt.answers_json)
        results.append(_build_attempt_summary(attempt, review_items))
    return results


@router.get("/history/{attempt_id}", response_model=ExamAttemptDetailOut)
def get_exam_attempt_detail(
    attempt_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    attempt = (
        db.query(ExamAttempt)
        .filter(ExamAttempt.id == attempt_id, ExamAttempt.user_id == current_user.id)
        .first()
    )
    if not attempt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam attempt not found.",
        )

    review_items = json.loads(attempt.answers_json)
    summary = _build_attempt_summary(attempt, review_items)
    return ExamAttemptDetailOut(
        **summary.model_dump(),
        review=[QuestionReviewOut(**item) for item in review_items],
    )
