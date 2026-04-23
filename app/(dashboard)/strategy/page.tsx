"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { loadStrategy } from "@/lib/userService";
import { StrategyRenderer } from "@/lib/StrategyRenderer";

type Strategy = {
  businessName?: string;
  category?: string;
  totalPages?: number;
  dominanceMonth?: number;
  sections?: {
    diagnostic?: string;
    architecture?: string;
    executionSequence?: string;
    commandPack?: string;
    qualityGates?: string;
    successMetrics?: string;
  };
};

const SECTIONS = [
  { key: "diagnostic",        label: "Section A",  title: "Category Position Diagnostic",   color: "bg-blue-500" },
  { key: "architecture",      label: "Section B",  title: "Six-Tier Dominance Architecture", color: "bg-purple-500" },
  { key: "executionSequence", label: "Section C",  title: "18-Month Execution Sequence",     color: "bg-green-500" },
  { key: "commandPack",       label: "Section D",  title: "Manus Command Pack",               color: "bg-orange-500" },
  { key: "qualityGates",      label: "Section E",  title: "The 10 Quality Gates",             color: "bg-red-500" },
  { key: "successMetrics",    label: "Section F",  title: "Success Metrics",                  color: "bg-cyan-500" },
] as const;

export default function StrategyPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<string>("diagnostic");

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/sign-in"); return; }

    loadStrategy(user.uid).then((data) => {
      if (data?.strategy) {
        setStrategy(data.strategy as Strategy);
      } else {
        const stored = localStorage.getItem("dominance_strategy");
        if (stored) { try { setStrategy(JSON.parse(stored)); } catch { /* ignore */ } }
      }
      setLoading(false);
    });
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!strategy || !strategy.sections) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-bold text-gray-900 mb-2">No strategy found</h2>
          <p className="text-gray-500 mb-6">Complete the diagnostic to generate your architecture.</p>
          <Link href="/onboarding" className="gradient-bg text-white px-6 py-3 rounded-xl font-semibold text-sm hover:opacity-90">
            Start Diagnostic &rarr;
          </Link>
        </div>
      </div>
    );
  }

  const activeContent = strategy.sections[activeSection as keyof typeof strategy.sections] || "";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm">
            &#8592; Dashboard
          </Link>
          <span className="text-gray-300">|</span>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 gradient-bg rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">D</span>
            </div>
            <span className="font-bold text-gray-900 text-sm">Dominance Architecture</span>
          </div>
        </div>
        <Link
          href="/command-pack"
          className="gradient-bg text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
        >
          Manus Command Pack &#8599;
        </Link>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8 flex gap-6">

        {/* Sidebar */}
        <div className="w-64 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden sticky top-24">
            <div className="p-4 border-b border-gray-100">
              <p className="font-bold text-gray-900 text-sm truncate">{strategy.businessName || "Your Business"}</p>
              <p className="text-xs text-gray-400 mt-0.5 truncate">{strategy.category || ""}</p>
            </div>
            <div className="p-2">
              {SECTIONS.map((sec) => {
                const hasContent = !!strategy.sections?.[sec.key as keyof typeof strategy.sections]?.trim();
                return (
                  <button
                    key={sec.key}
                    onClick={() => setActiveSection(sec.key)}
                    className={`w-full text-left px-3 py-3 rounded-lg text-sm transition-colors flex items-center gap-3 ${
                      activeSection === sec.key
                        ? "bg-blue-50 text-blue-700 font-semibold"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${hasContent ? sec.color : "bg-gray-200"}`} />
                    <span>
                      <span className="block text-xs font-bold opacity-60">{sec.label}</span>
                      <span className="block text-xs leading-tight">{sec.title}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {SECTIONS.filter((s) => s.key === activeSection).map((sec) => (
            <div key={sec.key} className="bg-white rounded-xl border border-gray-200 p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <span className={`w-3 h-3 rounded-full ${sec.color}`} />
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{sec.label}</p>
                  <h1 className="text-xl font-bold text-gray-900">{sec.title}</h1>
                </div>
                {sec.key === "commandPack" && (
                  <Link
                    href="/command-pack"
                    className="ml-auto gradient-bg text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90"
                  >
                    Open Full Page &#8599;
                  </Link>
                )}
              </div>
              {activeContent.trim() ? (
                <StrategyRenderer content={activeContent} />
              ) : (
                <p className="text-gray-400 italic text-sm">
                  This section was not generated. Please re-run the diagnostic.
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
