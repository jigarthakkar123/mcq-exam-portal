import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, CheckCircle2, Clock, FileCheck2, ListChecks, ShieldCheck } from "lucide-react";
import { api } from "../api/client";
import { Navbar } from "../components/Navbar";

export function InstructionsPage() {
  const { subject } = useParams<{ subject: string }>();
  const decodedSubject = subject ? decodeURIComponent(subject) : "";
  const navigate = useNavigate();
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBeginExam = async () => {
    if (!decodedSubject) return;
    setError(null);
    setGenerating(true);
    try {
      const session = await api.generateExam(decodedSubject);
      sessionStorage.setItem(`exam_session_${session.session_id}`, JSON.stringify(session));
      navigate(`/exam/${session.session_id}`, { state: { session } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate exam questions.");
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F8]">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5A6070] hover:text-[#111318] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Subjects</span>
        </Link>

        <div className="bg-white border border-[#E2E4E9] p-6 sm:p-10">
          <div className="pb-6 border-b border-[#E2E4E9]">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#002FA7]">
              Pre-Exam Instructions
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#111318]">
              {decodedSubject} Examination
            </h1>
            <p className="mt-2 text-sm text-[#5A6070]">
              Read all rules carefully before starting. The 25-minute countdown begins immediately
              after your 25 randomized questions are generated.
            </p>
          </div>

          <div className="py-6 space-y-4">
            <div className="flex items-start gap-3.5 p-4 bg-[#F7F7F8] border border-[#E2E4E9]">
              <ListChecks className="w-5 h-5 text-[#002FA7] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#111318]">Total Questions: 25 MCQs</h2>
                <p className="text-sm text-[#5A6070] mt-0.5">
                  AI-generated and randomized specifically for this attempt.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 bg-[#F7F7F8] border border-[#E2E4E9]">
              <Clock className="w-5 h-5 text-[#002FA7] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#111318]">
                  Time Limit: 25 Minutes total (1 minute per question)
                </h2>
                <p className="text-sm text-[#5A6070] mt-0.5">
                  A live countdown timer remains visible at the top of your screen throughout the exam.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 bg-[#F7F7F8] border border-[#E2E4E9]">
              <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#111318]">Marking Scheme</h2>
                <p className="text-sm text-[#5A6070] mt-0.5">
                  +1 mark for each correct answer. No negative marking (0 marks deducted for wrong or skipped answers). Passing score is 60% (15 / 25).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 bg-[#F7F7F8] border border-[#E2E4E9]">
              <FileCheck2 className="w-5 h-5 text-[#002FA7] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#111318]">
                  Question Format: Single-Choice MCQs (A, B, C, D)
                </h2>
                <p className="text-sm text-[#5A6070] mt-0.5">
                  Each question has 4 options. You can navigate freely via Previous/Next or the Question Palette, and clear selections anytime before submitting.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-4 bg-[#F7F7F8] border border-[#E2E4E9]">
              <ShieldCheck className="w-5 h-5 text-[#E4002B] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-[#111318]">Auto-Submit Rule</h2>
                <p className="text-sm text-[#5A6070] mt-0.5">
                  The exam automatically submits your selected answers when the 25-minute countdown reaches 00:00.
                </p>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-5 p-3.5 border border-[#E4002B] bg-red-50 flex items-center gap-2.5 text-sm text-[#E4002B]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {generating ? (
            <div className="p-6 border border-[#002FA7] bg-blue-50/40 flex flex-col sm:flex-row items-center gap-4">
              <span className="h-6 w-6 border-2 border-[#002FA7] border-t-transparent rounded-full animate-spin shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[#111318]">
                  Generating 25 unique {decodedSubject} questions...
                </p>
                <p className="text-xs text-[#5A6070] mt-0.5">
                  Preparing your randomized exam session. The timer will start as soon as questions load.
                </p>
              </div>
            </div>
          ) : (
            <div className="pt-4 border-t border-[#E2E4E9] flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-[#5A6070]">
                By continuing, you agree to complete this assessment independently.
              </p>
              <button
                type="button"
                onClick={handleBeginExam}
                className="w-full sm:w-auto px-6 py-3 bg-[#002FA7] hover:bg-[#002382] text-white text-sm font-semibold transition-colors"
              >
                I Agree & Begin Exam
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
