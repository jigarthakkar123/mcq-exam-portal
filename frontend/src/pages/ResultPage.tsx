import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Award, CheckCircle2, Clock, History, Target } from "lucide-react";
import { api } from "../api/client";
import { Navbar } from "../components/Navbar";
import { ReviewList } from "../components/ReviewList";
import { ExamAttemptDetail } from "../types";

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

export function ResultSummaryHeader({ result }: { result: ExamAttemptDetail }) {
  return (
    <section className="bg-white border border-[#E2E4E9] p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E2E4E9]">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#002FA7]">
            Examination Result
          </span>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-[#111318]">
            {result.subject}
          </h1>
          <p className="mt-1 text-xs text-[#5A6070]">
            Completed on {new Date(result.timestamp).toLocaleString()}
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-4 py-2 border text-sm font-semibold self-start sm:self-auto ${
            result.passed
              ? "border-[#059669] bg-emerald-50 text-[#059669]"
              : "border-[#E4002B] bg-red-50 text-[#E4002B]"
          }`}
        >
          <Award className="w-4 h-4" />
          <span>{result.passed ? "PASSED (>= 60%)" : "FAILED (< 60%)"}</span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-[#F7F7F8] border border-[#E2E4E9]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5A6070]">
            <CheckCircle2 className="w-4 h-4 text-[#002FA7]" />
            <span>Score</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#111318] tabular-nums">
            {result.score} / {result.total_questions}
          </p>
        </div>

        <div className="p-4 bg-[#F7F7F8] border border-[#E2E4E9]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5A6070]">
            <Award className="w-4 h-4 text-[#002FA7]" />
            <span>Percentage</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#111318] tabular-nums">
            {result.percentage.toFixed(1)}%
          </p>
        </div>

        <div className="p-4 bg-[#F7F7F8] border border-[#E2E4E9]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5A6070]">
            <Target className="w-4 h-4 text-[#002FA7]" />
            <span>Accuracy ({result.attempted_count} attempted)</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#111318] tabular-nums">
            {result.accuracy.toFixed(1)}%
          </p>
        </div>

        <div className="p-4 bg-[#F7F7F8] border border-[#E2E4E9]">
          <div className="flex items-center gap-2 text-xs font-medium text-[#5A6070]">
            <Clock className="w-4 h-4 text-[#002FA7]" />
            <span>Time Taken</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-[#111318] tabular-nums">
            {formatDuration(result.time_taken)}
          </p>
        </div>
      </div>
    </section>
  );
}

export function ResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const location = useLocation();
  const stateResult = (location.state as { result?: ExamAttemptDetail } | null)?.result ?? null;

  const [result, setResult] = useState<ExamAttemptDetail | null>(stateResult);
  const [loading, setLoading] = useState(!stateResult);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (stateResult || !attemptId) return;
    api
      .getAttemptDetail(attemptId)
      .then((data) => setResult(data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load result"))
      .finally(() => setLoading(false));
  }, [attemptId, stateResult]);

  return (
    <div className="min-h-screen bg-[#F7F7F8]">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6070] hover:text-[#111318]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Subjects</span>
          </Link>

          <Link
            to="/history"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#E2E4E9] bg-white hover:border-[#111318] text-sm font-medium text-[#111318]"
          >
            <History className="w-4 h-4 text-[#002FA7]" />
            <span>Exam History</span>
          </Link>
        </div>

        {loading ? (
          <div className="h-64 bg-white border border-[#E2E4E9] animate-pulse" />
        ) : error || !result ? (
          <div className="p-4 border border-[#E4002B] bg-red-50 text-sm text-[#E4002B]">
            {error || "Result not found."}
          </div>
        ) : (
          <>
            <ResultSummaryHeader result={result} />

            <div className="pt-2">
              <h2 className="text-lg font-semibold text-[#111318] mb-4">
                Question-by-Question Review
              </h2>
              <ReviewList review={result.review} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
