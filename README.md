# Online MCQ Examination Portal

A full-stack Online MCQ Examination Portal built with **React (Vite + TypeScript + Tailwind CSS)** and **Python (FastAPI + SQLAlchemy + SQLite)**, featuring JWT authentication, AI-powered randomized 25-MCQ generation via **Google Gemini (`gemini-2.5-flash`)** with a complete 15-subject local fallback bank, secure backend grading, live countdown timer with auto-submit, and persistent exam history.

## Project Structure

```text
mcq-exam-portal/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── auth_utils.py
│   │   ├── subjects.py
│   │   ├── routers/
│   │   │   ├── auth.py
│   │   │   └── exams.py
│   │   └── services/
│   │       ├── question_generator.py
│   │       ├── fallback_bank.py
│   │       ├── fallback_programming.py
│   │       ├── fallback_qa_design.py
│   │       └── fallback_infra_security.py
│   ├── tests/
│   │   └── test_api.py
│   ├── .env.example
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── api/client.ts
    │   ├── components/
    │   ├── context/AuthContext.tsx
    │   ├── pages/
    │   ├── types.ts
    │   ├── App.tsx
    │   └── main.tsx
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.ts
```

## Setup & Running Locally

### 1. Backend (FastAPI — `http://localhost:8000`)

```bash
cd mcq-exam-portal/backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit .env to add your GEMINI_API_KEY and a secure JWT_SECRET_KEY
# (If GEMINI_API_KEY is left unset, the curated 15-subject local bank is used automatically.)

uvicorn app.main:app --reload --port 8000
```

Run backend tests:
```bash
cd mcq-exam-portal/backend
.\.venv\Scripts\python -m pytest -v
```

### 2. Frontend (React + Vite — `http://localhost:5173`)

```bash
cd mcq-exam-portal/frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
