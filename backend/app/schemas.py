from datetime import datetime
from pydantic import BaseModel, EmailStr, Field


class UserRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class UserOut(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    created_at: datetime

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class SubjectOut(BaseModel):
    name: str
    category: str
    description: str
    topics: list[str]


class ExamGenerateRequest(BaseModel):
    subject: str = Field(..., min_length=1, max_length=100)


class PublicQuestionOut(BaseModel):
    index: int
    question_text: str
    options: list[str]


class ExamGenerateResponse(BaseModel):
    session_id: str
    subject: str
    total_questions: int
    duration_seconds: int
    started_at: datetime
    expires_at: datetime
    generation_source: str
    questions: list[PublicQuestionOut]


class ExamSubmitRequest(BaseModel):
    session_id: str
    answers: dict[str, int | None] = Field(default_factory=dict)
    time_taken: int = Field(default=0, ge=0, le=1500)


class QuestionReviewOut(BaseModel):
    question_index: int
    question_text: str
    options: list[str]
    selected_option_index: int | None
    correct_option_index: int
    is_correct: bool
    explanation: str


class ExamAttemptSummaryOut(BaseModel):
    id: int
    subject: str
    score: int
    total_questions: int
    percentage: float
    accuracy: float
    attempted_count: int
    time_taken: int
    passed: bool
    timestamp: datetime


class ExamAttemptDetailOut(ExamAttemptSummaryOut):
    review: list[QuestionReviewOut]
