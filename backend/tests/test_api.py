import os
import tempfile

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app
from app.services.fallback_bank import ALL_FALLBACK_QUESTIONS
from app.subjects import SUBJECTS


@pytest.fixture()
def client():
    fd, db_path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    test_engine = create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    test_engine.dispose()
    if os.path.exists(db_path):
        os.remove(db_path)


def test_all_15_subjects_have_25_valid_fallback_questions():
    assert len(SUBJECTS) == 15
    for subject in SUBJECTS:
        name = subject["name"]
        pool = ALL_FALLBACK_QUESTIONS.get(name)
        assert pool is not None, f"Missing fallback bank for {name}"
        assert len(pool) >= 25, f"Expected >=25 questions for {name}, got {len(pool)}"
        seen = set()
        for q in pool:
            assert q["question_text"].strip()
            assert q["question_text"] not in seen
            seen.add(q["question_text"])
            assert len(q["options"]) == 4
            assert len(set(q["options"])) == 4
            assert 0 <= q["correct_option_index"] <= 3
            assert q["explanation"].strip()


def test_unauthenticated_routes_are_protected(client: TestClient):
    assert client.get("/auth/me").status_code == 401
    assert client.get("/exams/subjects").status_code == 401
    assert client.post("/exams/generate", json={"subject": "Python"}).status_code == 401
    assert client.post("/exams/submit", json={"session_id": "abc", "answers": {}, "time_taken": 10}).status_code == 401
    assert client.get("/exams/history").status_code == 401
    assert client.get("/exams/history/1").status_code == 401


def test_auth_exam_generate_grade_and_history_flow(client: TestClient):
    # Register student
    reg_res = client.post(
        "/auth/register",
        json={"full_name": "Aarav Mehta", "email": "aarav@example.com", "password": "Password123!"},
    )
    assert reg_res.status_code == 201
    token = reg_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Duplicate email fails
    dup_res = client.post(
        "/auth/register",
        json={"full_name": "Aarav Mehta", "email": "aarav@example.com", "password": "Password123!"},
    )
    assert dup_res.status_code == 409

    # Login succeeds
    login_res = client.post(
        "/auth/login",
        json={"email": "aarav@example.com", "password": "Password123!"},
    )
    assert login_res.status_code == 200
    assert login_res.json()["user"]["email"] == "aarav@example.com"

    # Generate exam
    gen_res = client.post("/exams/generate", json={"subject": "Python"}, headers=headers)
    assert gen_res.status_code == 201
    exam_data = gen_res.json()
    assert exam_data["subject"] == "Python"
    assert exam_data["total_questions"] == 25
    assert exam_data["duration_seconds"] == 1500
    assert len(exam_data["questions"]) == 25

    # Security rule: correct_option_index and explanation must NOT be leaked
    for q in exam_data["questions"]:
        assert "correct_option_index" not in q
        assert "explanation" not in q
        assert len(q["options"]) == 4

    # Submit answers for first 20 questions
    answers = {str(i): 0 for i in range(20)}
    sub_res = client.post(
        "/exams/submit",
        json={"session_id": exam_data["session_id"], "answers": answers, "time_taken": 420},
        headers=headers,
    )
    assert sub_res.status_code == 200
    result = sub_res.json()
    assert result["subject"] == "Python"
    assert result["total_questions"] == 25
    assert result["attempted_count"] == 20
    assert result["time_taken"] == 420
    assert len(result["review"]) == 25
    for item in result["review"]:
        assert 0 <= item["correct_option_index"] <= 3
        assert item["explanation"]

    # Idempotent re-submit returns same attempt
    resub_res = client.post(
        "/exams/submit",
        json={"session_id": exam_data["session_id"], "answers": answers, "time_taken": 420},
        headers=headers,
    )
    assert resub_res.status_code == 200
    assert resub_res.json()["id"] == result["id"]

    # History list & detail
    hist_res = client.get("/exams/history", headers=headers)
    assert hist_res.status_code == 200
    assert len(hist_res.json()) == 1
    attempt_id = hist_res.json()[0]["id"]

    detail_res = client.get(f"/exams/history/{attempt_id}", headers=headers)
    assert detail_res.status_code == 200
    assert len(detail_res.json()["review"]) == 25

    # Another user cannot read this attempt
    other_reg = client.post(
        "/auth/register",
        json={"full_name": "Priya Nair", "email": "priya@example.com", "password": "Password123!"},
    )
    other_headers = {"Authorization": f"Bearer {other_reg.json()['access_token']}"}
    assert client.get(f"/exams/history/{attempt_id}", headers=other_headers).status_code == 404
