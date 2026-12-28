"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DIAGNOSTIC_QUESTIONS, QUESTION_CATEGORIES } from "@/lib/questions";
import { useAuth } from "@/lib/AuthContext";
import { apiFetch } from "@/lib/apiClient";
import { saveStrategy } from "@/lib/userService";

export default function OnboardingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) router.push("/sign-in");
  }, [user, authLoading, router]);

  const current = DIAGNOSTIC_QUESTIONS[currentIndex];
  const totalQuestions = DIAGNOSTIC_QUESTIONS.length;
  const progress = Math.round(((currentIndex) / totalQuestions) * 100);
  const isLast = currentIndex === totalQuestions - 1;

  function handleNext() {
    if (!answers[current.id]?.trim()) {
      setError("Please answer this question before continuing.");
      return;
    }
    setError("");
    setCurrentIndex((i) => i + 1);
  }

  function handleBack() {
    setError("");
    setCurrentIndex((i) => Math.max(0, i - 1));
  }

  async function handleSubmit() {
    if (!answers[current.id]?.trim()) {
      setError("Please answer this question before submitting.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      // Send all answers to the Claude API route
      const response = await apiFetch("/api/generate-strategy", { answers });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to generate strategy. Please try again.");
      }

      // Save strategy to localStorage for the dashboard to read
      const data = await response.json();

      // Save to Firestore if user is logged in, otherwise fall back to localStorage
      if (user) {
        await saveStrategy(user.uid, answers, data);
      }
      localStorage.setItem("dominance_strategy", JSON.stringify(data));
      localStorage.setItem("dominance_answers", JSON.stringify(answers));

      router.push("/dashboard");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <div className="max-w-2xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">D</span>
            </div>
            <span className="font-bold text-gray-900 text-lg">DominanceKit</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Business Diagnostic</h1>
          <p className="text-gray-500 text-sm mt-1">
            Answer {totalQuestions} questions. Claude builds your complete strategy.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-xs text-gray-400 mb-2">
            <span>Question {currentIndex + 1} of {totalQuestions}</span>
            <span>{progress}% complete</span>
          </div>
          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full gradient-bg rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Category tabs */}
          <div className="flex gap-2 mt-4 flex-wrap">
            {QUESTION_CATEGORIES.map((cat) => {
              const catQuestions = DIAGNOSTIC_QUESTIONS.filter((q) => q.category === cat);
              const catStart = DIAGNOSTIC_QUESTIONS.findIndex((q) => q.category === cat);
              const isActive = current.category === cat;
              const isDone = catStart + catQuestions.length <= currentIndex;
              return (
                <span
                  key={cat}
                  className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                    isActive
                      ? "gradient-bg text-white"
                      : isDone
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {isDone ? "✓ " : ""}{cat}
                </span>
              );
            })}
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white rounded-2xl border border-gray-200 card-shadow p-8">

          {/* Category Badge */}
          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            {current.category}
          </span>

          {/* Question */}
          <h2 className="text-xl font-bold text-gray-900 mt-4 mb-2">
            {current.question}
          </h2>

          {/* Hint */}
          <p className="text-sm text-gray-500 mb-5">{current.hint}</p>

          {/* Answer Textarea */}
          <textarea
            value={answers[current.id] || ""}
            onChange={(e) =>
              setAnswers((prev) => ({ ...prev, [current.id]: e.target.value }))
            }
            placeholder={current.placeholder}
            rows={5}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none leading-relaxed"
          />

          {/* Error */}
          {error && (
            <p className="text-red-500 text-sm mt-2">{error}</p>
          )}

          {/* Tip */}
          <p className="text-xs text-gray-400 mt-3">
            Tip: The more specific your answer, the better your strategy output from Claude.
          </p>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <button
            onClick={handleBack}
            disabled={currentIndex === 0}
            className="px-6 py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition disabled:opacity-30"
          >
            ← Back
          </button>

          {isLast ? (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-8 py-3 gradient-bg text-white rounded-xl text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
            >
              {loading ? "Claude is building your strategy..." : "Generate My Strategy →"}
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-8 py-3 gradient-bg text-white rounded-xl text-sm font-semibold hover:opacity-90 transition"
            >
              Next Question →
            </button>
          )}
        </div>

        {loading && (
          <div className="mt-6 text-center text-sm text-gray-500 animate-pulse">
            Claude is analyzing your answers and building your complete 18-month dominance architecture...
            <br />This takes about 30–60 seconds.
          </div>
        )}
      </div>
    </div>
  );
}
