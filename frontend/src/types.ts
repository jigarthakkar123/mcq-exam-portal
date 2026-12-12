export interface User {
  id: number;
  full_name: string;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Subject {
  name: string;
  category: string;
  description: string;
  topics: string[];
}

export interface PublicQuestion {
  index: number;
  question_text: string;
  options: string[];
}

export interface ExamSessionData {
  session_id: string;
  subject: string;
  total_questions: number;
  duration_seconds: number;
  started_at: string;
  expires_at: string;
  generation_source: string;
  questions: PublicQuestion[];
}

export interface QuestionReview {
  question_index: number;
  question_text: string;
  options: string[];
  selected_option_index: number | null;
  correct_option_index: number;
  is_correct: boolean;
  explanation: string;
}

export interface ExamAttemptSummary {
  id: number;
  subject: string;
  score: number;
  total_questions: number;
  percentage: number;
  accuracy: number;
  attempted_count: number;
  time_taken: number;
  passed: boolean;
  timestamp: string;
}

export interface ExamAttemptDetail extends ExamAttemptSummary {
  review: QuestionReview[];
}
