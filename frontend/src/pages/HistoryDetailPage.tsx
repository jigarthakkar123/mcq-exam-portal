import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { api } from "../api/client";
import { Navbar } from "../components/Navbar";
import { ReviewList } from "../components/ReviewList";
import { ExamAttemptDetail } from "../types";
import { ResultSummaryHeader } from "./ResultPage";

export function HistoryDetailPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const [detail, setDetail] = useState<ExamAttemptDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    api
      .getAttemptDetail(attemptId)
      .then((data) => setDetail(data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load attempt"))
      .finally(() => setLoading(false));
  }, [attemptId]);

  return (
    <div className="min-h-screen bg-[#F7F7F8]">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <Link
          to="/history"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6070] hover:text-[#111318]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Exam History</span>
        </Link>

        {loading ? (
          <div className="h-64 bg-white border border-[#E2E4E9] animate-pulse" />
        ) : error || !detail ? (
          <div className="p-4 border border-[#E4002B] bg-red-50 text-sm text-[#E4002B]">
            {error || "Exam attempt not found."}
          </div>
        ) : (
          <>
            <ResultSummaryHeader result={detail} />

            <div className="pt-2">
              <h2 className="text-lg font-semibold text-[#111318] mb-4">
                Detailed Question Review
              </h2>
              <ReviewList review={detail.review} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
