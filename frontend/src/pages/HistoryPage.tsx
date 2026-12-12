import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import { api } from "../api/client";
import { Navbar } from "../components/Navbar";
import { ExamAttemptSummary } from "../types";
import { formatDuration } from "./ResultPage";

export function HistoryPage() {
  const navigate = useNavigate();
  const [attempts, setAttempts] = useState<ExamAttemptSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getHistory()
      .then((data) => setAttempts(data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load history"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F7F8]">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E4E9]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111318]">
              Exam History & Past Results
            </h1>
            <p className="mt-1.5 text-sm text-[#5A6070]">
              Chronological record of your completed assessments. Click any attempt to review
              questions and explanations.
            </p>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#002FA7] hover:bg-[#002382] text-white text-sm font-medium self-stretch sm:self-auto whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4" />
            <span>Take New Exam</span>
          </Link>
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="h-64 bg-white border border-[#E2E4E9] animate-pulse" />
          ) : error ? (
            <div className="p-4 border border-[#E4002B] bg-red-50 text-sm text-[#E4002B]">
              {error}
            </div>
          ) : attempts.length === 0 ? (
            <div className="bg-white border border-[#E2E4E9] p-12 text-center">
              <p className="text-base font-medium text-[#111318]">No exam attempts yet</p>
              <p className="mt-1 text-sm text-[#5A6070]">
                Select a subject from the dashboard to complete your first exam.
              </p>
              <Link
                to="/dashboard"
                className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 bg-[#002FA7] text-white text-sm font-medium"
              >
                <span>Browse Subjects</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              {/* Mobile Card List (< md) */}
              <div className="md:hidden space-y-3">
                {attempts.map((attempt) => (
                  <article
                    key={attempt.id}
                    onClick={() => navigate(`/history/${attempt.id}`)}
                    className="bg-white border border-[#E2E4E9] p-4 cursor-pointer active:bg-[#F7F7F8]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-base font-semibold text-[#111318]">{attempt.subject}</h2>
                        <p className="text-xs text-[#5A6070] mt-0.5">
                          {new Date(attempt.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 text-xs font-semibold border shrink-0 ${
                          attempt.passed
                            ? "border-[#059669] bg-emerald-50 text-[#059669]"
                            : "border-[#E4002B] bg-red-50 text-[#E4002B]"
                        }`}
                      >
                        {attempt.passed ? "PASS" : "FAIL"}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 pt-3 border-t border-[#E2E4E9] text-xs">
                      <div>
                        <span className="text-[#5A6070] block">Score</span>
                        <span className="font-semibold text-[#111318] tabular-nums">
                          {attempt.score}/{attempt.total_questions} ({attempt.percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <div>
                        <span className="text-[#5A6070] block">Accuracy</span>
                        <span className="font-semibold text-[#111318] tabular-nums">
                          {attempt.accuracy.toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-[#5A6070] block">Time</span>
                        <span className="font-semibold text-[#111318] tabular-nums">
                          {formatDuration(attempt.time_taken)}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Desktop Table (>= md) */}
              <div className="hidden md:block bg-white border border-[#E2E4E9] overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E4E9] bg-[#F7F7F8] text-xs font-semibold uppercase tracking-wider text-[#5A6070]">
                      <th className="py-3.5 px-4">Subject</th>
                      <th className="py-3.5 px-4">Score</th>
                      <th className="py-3.5 px-4">Percentage</th>
                      <th className="py-3.5 px-4">Accuracy</th>
                      <th className="py-3.5 px-4">Time Taken</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Completed At</th>
                      <th className="py-3.5 px-4 text-right">Review</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E4E9] text-sm">
                    {attempts.map((attempt) => (
                      <tr
                        key={attempt.id}
                        onClick={() => navigate(`/history/${attempt.id}`)}
                        className="hover:bg-[#F7F7F8] cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-4 font-semibold text-[#111318]">
                          {attempt.subject}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums text-[#111318] whitespace-nowrap">
                          {attempt.score} / {attempt.total_questions}
                        </td>
                        <td className="py-3.5 px-4 tabular-nums text-[#111318] whitespace-nowrap">
                          {attempt.percentage.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-4 tabular-nums text-[#5A6070] whitespace-nowrap">
                          {attempt.accuracy.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-4 tabular-nums text-[#5A6070] whitespace-nowrap">
                          {formatDuration(attempt.time_taken)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 text-xs font-semibold border ${
                              attempt.passed
                                ? "border-[#059669] bg-emerald-50 text-[#059669]"
                                : "border-[#E4002B] bg-red-50 text-[#E4002B]"
                            }`}
                          >
                            {attempt.passed ? "PASS" : "FAIL"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#5A6070] whitespace-nowrap">
                          {new Date(attempt.timestamp).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#002FA7]">
                            <span>View</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
