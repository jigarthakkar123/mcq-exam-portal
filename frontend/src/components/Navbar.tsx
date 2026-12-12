import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, History, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isDashboard = location.pathname === "/dashboard";
  const isHistory = location.pathname.startsWith("/history");

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#E2E4E9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center bg-[#002FA7] text-white text-xs font-bold tracking-tight">
              EX
            </span>
            <span className="text-base font-semibold tracking-tight text-[#111318]">
              MCQ Exam Portal
            </span>
          </Link>

          <nav className="hidden sm:flex items-center gap-1">
            <Link
              to="/dashboard"
              className={`inline-flex items-center gap-2 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                isDashboard
                  ? "border-[#002FA7] text-[#002FA7]"
                  : "border-transparent text-[#5A6070] hover:text-[#111318]"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Subjects</span>
            </Link>
            <Link
              to="/history"
              className={`inline-flex items-center gap-2 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                isHistory
                  ? "border-[#002FA7] text-[#002FA7]"
                  : "border-transparent text-[#5A6070] hover:text-[#111318]"
              }`}
            >
              <History className="w-4 h-4" />
              <span>Exam History</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {user && (
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-medium text-[#111318] leading-tight">
                {user.full_name}
              </span>
              <span className="text-xs text-[#5A6070]">{user.email}</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-[#111318] border border-[#E2E4E9] hover:border-[#111318] bg-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      <div className="sm:hidden border-t border-[#E2E4E9] flex">
        <Link
          to="/dashboard"
          className={`flex-1 py-2.5 text-center text-xs font-medium ${
            isDashboard ? "text-[#002FA7] bg-[#F7F7F8]" : "text-[#5A6070]"
          }`}
        >
          Subjects
        </Link>
        <Link
          to="/history"
          className={`flex-1 py-2.5 text-center text-xs font-medium border-l border-[#E2E4E9] ${
            isHistory ? "text-[#002FA7] bg-[#F7F7F8]" : "text-[#5A6070]"
          }`}
        >
          Exam History
        </Link>
      </div>
    </header>
  );
}
