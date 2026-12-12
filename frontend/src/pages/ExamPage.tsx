import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  LayoutGrid,
  Send,
  X,
} from "lucide-react";
import { api } from "../api/client";
import { InlineFormattedText } from "../components/InlineFormattedText";
import { ExamSessionData } from "../types";

const OPTION_LABELS = ["A", "B", "C", "D"];

function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ExamPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const [session] = useState<ExamSessionData | null>(() => {
    const stateSession = (location.state as { session?: ExamSessionData } | null)?.session;
    if (stateSession && stateSession.session_id === sessionId) {
      return stateSession;
    }
    if (sessionId) {
      const cached = sessionStorage.getItem(`exam_session_${sessionId}`);
      if (cached) {
        try {
          return JSON.parse(cached) as ExamSessionData;
        } catch {
          return null;
        }
      }
    }
    return null;
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    if (!session) return 1500;
    const expiresMs = new Date(session.expires_at).getTime();
    const diff = Math.floor((expiresMs - Date.now()) / 1000);
    return Math.max(0, Math.min(session.duration_seconds, diff));
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasAutoSubmittedRef = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const submitExam = useCallback(async () => {
    if (!session || hasAutoSubmittedRef.current) return;
    hasAutoSubmittedRef.current = true;
    setSubmitting(true);
    setError(null);

    const startedMs = new Date(session.started_at).getTime();
    const elapsedSeconds = Math.max(
      0,
      Math.min(session.duration_seconds, Math.round((Date.now() - startedMs) / 1000))
    );

    try {
      const result = await api.submitExam({
        session_id: session.session_id,
        answers: answersRef.current,
        time_taken: elapsedSeconds,
      });
      sessionStorage.removeItem(`exam_session_${session.session_id}`);
      navigate(`/result/${result.id}`, { state: { result }, replace: true });
    } catch (err) {
      hasAutoSubmittedRef.current = false;
      setSubmitting(false);
      setError(err instanceof Error ? err.message : "Failed to submit exam.");
    }
  }, [navigate, session]);

  useEffect(() => {
    if (!session) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          void submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [session, submitExam]);

  const answeredCount = useMemo(
    () => Object.values(answers).filter((v) => v !== null && v !== undefined).length,
    [answers]
  );

  if (!session) {
    return (
      <div className="min-h-screen bg-[#F7F7F8] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E2E4E9] p-8 text-center">
          <h1 className="text-lg font-semibold text-[#111318]">Exam session unavailable</h1>
          <p className="mt-2 text-sm text-[#5A6070]">
            Please select a subject from the dashboard to start a new exam attempt.
          </p>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="mt-6 px-5 py-2.5 bg-[#002FA7] text-white text-sm font-medium"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = session.questions[currentIndex];
  const selectedOption = answers[String(currentIndex)] ?? null;
  const isTimeCritical = remainingSeconds <= 120;

  const handleSelectOption = (optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [String(currentIndex)]: optionIndex }));
  };

  const handleClearSelection = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[String(currentIndex)];
      return next;
    });
  };

  const renderPaletteGrid = (onSelect?: () => void) => (
    <>
      <div className="flex items-center justify-between pb-4 border-b border-[#E2E4E9]">
        <h3 className="text-sm font-semibold text-[#111318]">Question Palette</h3>
        <span className="text-xs text-[#5A6070] tabular-nums">
          {answeredCount} / {session.total_questions} Answered
        </span>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-2">
        {session.questions.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = answers[String(idx)] !== undefined && answers[String(idx)] !== null;

          let cellStyle = "border-[#E2E4E9] bg-white text-[#5A6070] hover:border-[#111318]";
          if (isCurrent) {
            cellStyle = "border-[#002FA7] bg-[#002FA7] text-white font-semibold";
          } else if (isAnswered) {
            cellStyle = "border-[#059669] bg-emerald-50 text-[#059669] font-semibold";
          }

          return (
            <button
              key={q.index}
              type="button"
              onClick={() => {
                setCurrentIndex(idx);
                onSelect?.();
              }}
              className={`h-10 border text-xs tabular-nums transition-colors ${cellStyle}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-6 pt-4 border-t border-[#E2E4E9] space-y-2 text-xs text-[#5A6070]">
        <div className="flex items-center gap-2">
          <span className="inline-block w-3.5 h-3.5 bg-[#002FA7]" />
          <span>Current Question</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3.5 h-3.5 border border-[#059669] bg-emerald-50" />
          <span>Answered ({answeredCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block w-3.5 h-3.5 border border-[#E2E4E9] bg-white" />
          <span>Unanswered ({session.total_questions - answeredCount})</span>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F7F7F8] flex flex-col">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E2E4E9]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <span className="hidden sm:inline-flex h-8 px-2.5 items-center justify-center bg-[#002FA7] text-white text-xs font-bold shrink-0">
              LIVE EXAM
            </span>
            <h1 className="text-sm sm:text-lg font-semibold text-[#111318] truncate">
              {session.subject}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-5 shrink-0">
            <span className="text-xs sm:text-sm font-medium text-[#5A6070] tabular-nums whitespace-nowrap">
              <span className="hidden xs:inline">Question </span>
              {currentIndex + 1} of {session.total_questions}
            </span>

            <button
              type="button"
              onClick={() => setMobilePaletteOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-[#E2E4E9] bg-white text-xs font-medium text-[#111318]"
              aria-label="Open Question Palette"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#002FA7]" />
              <span className="tabular-nums">{answeredCount}/25</span>
            </button>

            <div
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 border text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap ${
                isTimeCritical
                  ? "border-[#E4002B] bg-red-50 text-[#E4002B]"
                  : "border-[#E2E4E9] bg-[#F7F7F8] text-[#111318]"
              }`}
            >
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{formatSeconds(remainingSeconds)}</span>
            </div>
          </div>
        </div>
      </header>

      {error && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="p-3 border border-[#E4002B] bg-red-50 text-sm text-[#E4002B]">
            {error}
          </div>
        </div>
      )}

      {/* Main Content + Question Palette Sidebar */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question Card */}
        <section className="lg:col-span-8 bg-white border border-[#E2E4E9] p-5 sm:p-8">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E4E9]">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#002FA7] tabular-nums">
              Question {String(currentIndex + 1).padStart(2, "0")}
            </span>
            <span className="text-xs text-[#5A6070]">Single Choice · +1 Mark</span>
          </div>

          <h2 className="mt-5 text-base sm:text-xl font-medium text-[#111318] leading-relaxed">
            <InlineFormattedText text={currentQuestion.question_text} />
          </h2>

          <div className="mt-6 space-y-3">
            {currentQuestion.options.map((optionText, optIdx) => {
              const isSelected = selectedOption === optIdx;
              return (
                <label
                  key={optIdx}
                  className={`flex items-start gap-3.5 p-3.5 sm:p-4 border cursor-pointer transition-colors ${
                    isSelected
                      ? "border-[#002FA7] bg-blue-50/40"
                      : "border-[#E2E4E9] hover:border-[#111318] bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentIndex}`}
                    checked={isSelected}
                    onChange={() => handleSelectOption(optIdx)}
                    className="sr-only"
                  />
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center text-xs font-semibold shrink-0 border ${
                      isSelected
                        ? "bg-[#002FA7] text-white border-[#002FA7]"
                        : "bg-[#F7F7F8] text-[#111318] border-[#E2E4E9]"
                    }`}
                  >
                    {OPTION_LABELS[optIdx]}
                  </span>
                  <span className="text-sm sm:text-base text-[#111318] leading-snug pt-0.5">
                    <InlineFormattedText text={optionText} />
                  </span>
                </label>
              );
            })}
          </div>

          {/* Controls */}
          <div className="mt-8 pt-6 border-t border-[#E2E4E9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIndex === 0 || submitting}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 border border-[#E2E4E9] hover:border-[#111318] disabled:opacity-40 text-sm font-medium text-[#111318] bg-white"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                disabled={selectedOption === null || submitting}
                onClick={handleClearSelection}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 border border-[#E2E4E9] hover:border-[#111318] disabled:opacity-40 text-sm font-medium text-[#5A6070] hover:text-[#111318] bg-white whitespace-nowrap"
              >
                <Eraser className="w-4 h-4" />
                <span>Clear Selection</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {currentIndex < session.total_questions - 1 ? (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(session.total_questions - 1, i + 1))
                  }
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 bg-[#111318] hover:bg-black text-white text-sm font-medium"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : null}

              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmOpen(true)}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 bg-[#002FA7] hover:bg-[#002382] disabled:opacity-60 text-white text-sm font-medium whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? "Submitting..." : "Submit Exam"}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Desktop Question Palette Sidebar */}
        <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24 bg-white border border-[#E2E4E9] p-6">
          {renderPaletteGrid()}
        </aside>
      </main>

      {/* Mobile / Tablet Question Palette Drawer */}
      {mobilePaletteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Question Palette"
          className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4 lg:hidden"
        >
          <div className="w-full sm:max-w-md bg-white border border-[#E2E4E9] p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobilePaletteOpen(false)}
                className="p-1.5 border border-[#E2E4E9] text-[#5A6070] hover:text-[#111318]"
                aria-label="Close Question Palette"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderPaletteGrid(() => setMobilePaletteOpen(false))}
          </div>
        </div>
      )}

      {/* Confirm Submit Modal */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
        >
          <div className="max-w-md w-full bg-white border border-[#E2E4E9] p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#002FA7] shrink-0 mt-0.5" />
              <div>
                <h2 id="confirm-submit-title" className="text-base font-semibold text-[#111318]">
                  Submit Examination?
                </h2>
                <p className="mt-1.5 text-sm text-[#5A6070]">
                  You have answered{" "}
                  <strong className="text-[#111318]">{answeredCount}</strong> of{" "}
                  <strong className="text-[#111318]">{session.total_questions}</strong> questions.
                  Once submitted, answers cannot be changed.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 border border-[#E2E4E9] text-sm font-medium text-[#111318] hover:border-[#111318]"
              >
                Review Answers
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setConfirmOpen(false);
                  void submitExam();
                }}
                className="px-4 py-2 bg-[#002FA7] hover:bg-[#002382] text-white text-sm font-medium"
              >
                {submitting ? "Submitting..." : "Confirm Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
