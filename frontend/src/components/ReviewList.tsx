import { useMemo, useState } from "react";
import { CheckCircle2, MinusCircle, XCircle } from "lucide-react";
import { QuestionReview } from "../types";
import { InlineFormattedText } from "./InlineFormattedText";

const OPTION_LABELS = ["A", "B", "C", "D"];

type FilterMode = "all" | "correct" | "incorrect" | "skipped";

export function ReviewList({ review }: { review: QuestionReview[] }) {
  const [filter, setFilter] = useState<FilterMode>("all");

  const counts = useMemo(() => {
    const correct = review.filter((r) => r.is_correct).length;
    const skipped = review.filter((r) => r.selected_option_index === null).length;
    const incorrect = review.length - correct - skipped;
    return { all: review.length, correct, incorrect, skipped };
  }, [review]);

  const filtered = useMemo(() => {
    if (filter === "correct") return review.filter((r) => r.is_correct);
    if (filter === "skipped") return review.filter((r) => r.selected_option_index === null);
    if (filter === "incorrect") {
      return review.filter((r) => !r.is_correct && r.selected_option_index !== null);
    }
    return review;
  }, [review, filter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: "all", label: `All (${counts.all})` },
            { key: "correct", label: `Correct (${counts.correct})` },
            { key: "incorrect", label: `Incorrect (${counts.incorrect})` },
            { key: "skipped", label: `Skipped (${counts.skipped})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
              filter === tab.key
                ? "bg-[#111318] text-white border-[#111318]"
                : "bg-white text-[#5A6070] border-[#E2E4E9] hover:border-[#111318] hover:text-[#111318]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E4E9] p-8 text-center text-sm text-[#5A6070]">
          No questions in this category.
        </div>
      ) : null}

      {filtered.map((item) => {
        const isSkipped = item.selected_option_index === null;
        return (
          <article
            key={item.question_index}
            className="bg-white border border-[#E2E4E9] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E4E9]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5A6070] tabular-nums">
                Question {String(item.question_index + 1).padStart(2, "0")}
              </span>

              {item.is_correct ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Correct (+1)</span>
                </span>
              ) : isSkipped ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6070]">
                  <MinusCircle className="w-4 h-4" />
                  <span>Skipped (0)</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E4002B]">
                  <XCircle className="w-4 h-4" />
                  <span>Incorrect (0)</span>
                </span>
              )}
            </div>

            <h3 className="mt-4 text-base font-medium text-[#111318] leading-relaxed">
              <InlineFormattedText text={item.question_text} />
            </h3>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {item.options.map((opt, idx) => {
                const isCorrectOpt = idx === item.correct_option_index;
                const isSelectedOpt = idx === item.selected_option_index;

                let style = "border-[#E2E4E9] bg-white text-[#111318]";
                if (isCorrectOpt) {
                  style = "border-[#059669] bg-emerald-50 text-[#111318]";
                } else if (isSelectedOpt && !item.is_correct) {
                  style = "border-[#E4002B] bg-red-50 text-[#111318]";
                }

                return (
                  <div key={idx} className={`p-3 border text-sm flex items-start gap-2.5 ${style}`}>
                    <span className="font-semibold text-xs pt-0.5 shrink-0">
                      {OPTION_LABELS[idx]}.
                    </span>
                    <span className="flex-1">
                      <InlineFormattedText text={opt} />
                    </span>
                    {isCorrectOpt && (
                      <span className="text-[11px] font-semibold text-[#059669] shrink-0">
                        Correct
                      </span>
                    )}
                    {isSelectedOpt && !isCorrectOpt && (
                      <span className="text-[11px] font-semibold text-[#E4002B] shrink-0">
                        Your choice
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-sm text-[#5A6070] bg-[#F7F7F8] border-l-2 border-[#002FA7] px-3.5 py-2.5">
              <strong className="text-[#111318]">Explanation:</strong>{" "}
              <InlineFormattedText text={item.explanation} />
            </p>
          </article>
        );
      })}
    </div>
  );
}
