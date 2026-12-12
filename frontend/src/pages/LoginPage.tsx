import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F8] flex flex-col justify-center px-4 py-12">
      <div className="max-w-md w-full mx-auto bg-white border border-[#E2E4E9] p-8 sm:p-10">
        <div className="flex items-center gap-2.5 mb-8">
          <span className="inline-flex h-8 w-8 items-center justify-center bg-[#002FA7] text-white text-xs font-bold">
            EX
          </span>
          <span className="text-base font-semibold tracking-tight text-[#111318]">
            MCQ Exam Portal
          </span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-[#111318]">Sign in</h1>
        <p className="mt-1.5 text-sm text-[#5A6070]">
          Enter your student credentials to access subjects and exam history.
        </p>

        {error && (
          <div className="mt-5 p-3 border border-[#E4002B] bg-red-50 text-sm text-[#E4002B]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-[#5A6070] mb-1.5">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@university.edu"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E2E4E9] focus:border-[#002FA7] focus:outline-none bg-white"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-[#5A6070] mb-1.5">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm border border-[#E2E4E9] focus:border-[#002FA7] focus:outline-none bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#002FA7] hover:bg-[#002382] disabled:opacity-60 text-white text-sm font-medium transition-colors"
          >
            <span>{submitting ? "Signing in..." : "Sign in"}</span>
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-[#E2E4E9] text-sm text-[#5A6070]">
          New student?{" "}
          <Link to="/register" className="font-medium text-[#002FA7] hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
