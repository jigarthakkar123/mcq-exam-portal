import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Award, CheckCircle2, ClipboardList, History, Search } from "lucide-react";
import { api } from "../api/client";
import { Navbar } from "../components/Navbar";
import { ExamAttemptSummary, Subject } from "../types";

export function DashboardPage() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [history, setHistory] = useState<ExamAttemptSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    Promise.all([api.getSubjects(), api.getHistory().catch(() => [])])
      .then(([subjectsData, historyData]) => {
        setSubjects(subjectsData);
        setHistory(historyData);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load subjects"))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const total = history.length;
    if (total === 0) {
      return { total: 0, avgPercentage: 0, passed: 0 };
    }
    const avgPercentage = history.reduce((acc, item) => acc + item.percentage, 0) / total;
    const passed = history.filter((item) => item.passed).length;
    return { total, avgPercentage, passed };
  }, [history]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(subjects.map((s) => s.category)));
    return ["All", ...unique];
  }, [subjects]);

  const filteredSubjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects.filter((s) => {
      const matchesCat = selectedCategory === "All" || s.category === selectedCategory;
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.topics.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [subjects, selectedCategory, query]);

  const handleStartExam = (subjectName: string) => {
    navigate(`/instructions/${encodeURIComponent(subjectName)}`);
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 sm:pb-8 border-b border-[#E2E4E9]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111318]">
              Select an Examination Subject
            </h1>
            <p className="mt-2 text-sm text-[#5A6070] max-w-2xl">
              Choose one subject below to review the exam rules and launch a 25-question,
              25-minute randomized assessment.
            </p>
          </div>
          <Link
            to="/history"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#E2E4E9] hover:border-[#111318] text-sm font-medium text-[#111318] bg-[#F7F7F8] self-stretch sm:self-start md:self-auto whitespace-nowrap transition-colors"
          >
            <History className="w-4 h-4 text-[#002FA7]" />
            <span>View Exam History</span>
          </Link>
        </div>

        {/* Quick Stats Strip */}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 py-6 border-b border-[#E2E4E9]">
            <div className="p-4 bg-[#F7F7F8] border border-[#E2E4E9] flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#5A6070]">
                  Available Subjects
                </p>
                <p className="mt-1 text-2xl font-semibold text-[#111318] tabular-nums">
                  {subjects.length}
                </p>
              </div>
              <ClipboardList className="w-5 h-5 text-[#002FA7]" />
            </div>

            <div className="p-4 bg-[#F7F7F8] border border-[#E2E4E9] flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#5A6070]">
                  Completed Exams
                </p>
                <p className="mt-1 text-2xl font-semibold text-[#111318] tabular-nums">
                  {stats.total}
                </p>
              </div>
              <CheckCircle2 className="w-5 h-5 text-[#059669]" />
            </div>

            <div className="p-4 bg-[#F7F7F8] border border-[#E2E4E9] flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#5A6070]">
                  Average Score / Passed
                </p>
                <p className="mt-1 text-2xl font-semibold text-[#111318] tabular-nums">
                  {stats.total > 0 ? `${stats.avgPercentage.toFixed(1)}%` : "—"}{" "}
                  <span className="text-sm font-normal text-[#5A6070]">
                    ({stats.passed} passed)
                  </span>
                </p>
              </div>
              <Award className="w-5 h-5 text-[#002FA7]" />
            </div>
          </div>
        )}

        {/* Filter Bar */}
        <div className="py-5 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
                  selectedCategory === cat
                    ? "bg-[#111318] text-white border-[#111318]"
                    : "bg-white text-[#5A6070] border-[#E2E4E9] hover:border-[#111318] hover:text-[#111318]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#5A6070] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter subjects or topics..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2E4E9] focus:border-[#002FA7] focus:outline-none bg-white"
            />
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-52 border border-[#E2E4E9] bg-[#F7F7F8] animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-4 border border-[#E4002B] bg-red-50 text-sm text-[#E4002B]">{error}</div>
        ) : filteredSubjects.length === 0 ? (
          <div className="p-10 border border-[#E2E4E9] text-center text-sm text-[#5A6070]">
            No subjects match your current filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredSubjects.map((subject, idx) => {
              const folio = String(idx + 1).padStart(2, "0");
              return (
                <article
                  key={subject.name}
                  className="group flex flex-col justify-between border border-[#E2E4E9] hover:border-[#111318] bg-white p-5 sm:p-6 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-semibold text-[#002FA7] tabular-nums">
                        {folio}
                      </span>
                      <span className="text-xs font-medium text-[#5A6070] bg-[#F7F7F8] px-2 py-0.5 border border-[#E2E4E9]">
                        {subject.category}
                      </span>
                    </div>

                    <h2 className="text-lg font-semibold text-[#111318] tracking-tight">
                      {subject.name}
                    </h2>
                    <p className="mt-2 text-sm text-[#5A6070] leading-relaxed">
                      {subject.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {subject.topics.map((topic) => (
                        <span
                          key={topic}
                          className="text-[11px] text-[#5A6070] bg-[#F7F7F8] px-2 py-0.5"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E2E4E9] flex items-center justify-between gap-3">
                    <span className="text-xs text-[#5A6070] tabular-nums whitespace-nowrap">
                      25 MCQs · 25 Min
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStartExam(subject.name)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#002FA7] hover:bg-[#002382] text-white text-xs font-semibold tracking-wide whitespace-nowrap transition-colors"
                    >
                      <span>Start Exam</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
