from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import Base, engine
from app.routers import auth, exams

Base.metadata.create_all(bind=engine)

settings = get_settings()

app = FastAPI(
    title="Online MCQ Examination Portal API",
    version="1.0.0",
    description="FastAPI backend for student authentication, AI-powered 25-MCQ generation, secure grading, and exam history.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(exams.router)


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok"}
