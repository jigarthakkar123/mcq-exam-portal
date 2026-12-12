import {
  AuthResponse,
  ExamAttemptDetail,
  ExamAttemptSummary,
  ExamSessionData,
  Subject,
  User,
} from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const TOKEN_KEY = "mcq_portal_token";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (typeof data?.detail === "string") {
        message = data.detail;
      } else if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
        message = data.detail[0].msg;
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const api = {
  register(payload: { full_name: string; email: string; password: string }) {
    return request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  login(payload: { email: string; password: string }) {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getMe() {
    return request<User>("/auth/me");
  },
  getSubjects() {
    return request<Subject[]>("/exams/subjects");
  },
  generateExam(subject: string) {
    return request<ExamSessionData>("/exams/generate", {
      method: "POST",
      body: JSON.stringify({ subject }),
    });
  },
  submitExam(payload: {
    session_id: string;
    answers: Record<string, number | null>;
    time_taken: number;
  }) {
    return request<ExamAttemptDetail>("/exams/submit", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getHistory() {
    return request<ExamAttemptSummary[]>("/exams/history");
  },
  getAttemptDetail(attemptId: number | string) {
    return request<ExamAttemptDetail>(`/exams/history/${attemptId}`);
  },
};
