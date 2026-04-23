'use client';

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { loadStrategy } from "@/lib/userService";
import { logOut } from "@/lib/userService";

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

const TIERS = [
  { tier: "Tier 1", name: "Pillar Articles",    share: 0.11, color: "bg-blue-500" },
  { tier: "Tier 2", name: "Glossary Pages",     share: 0.09, color: "bg-purple-500" },
  { tier: "Tier 3", name: "Comparison Pages",   share: 0.04, color: "bg-green-500" },
  { tier: "Tier 4", name: "Case Narratives",    share: 0.07, color: "bg-orange-500" },
  { tier: "Tier 5", name: "Research Reports",   share: 0.01, color: "bg-red-500" },
  { tier: "Tier 6", name: "Distribution Posts", share: 0.68, color: "bg-cyan-500" },
];

const STRATEGY_LINKS = [
  { key: "diagnostic",        label: "Section A", title: "Category Diagnostic",       color: "text-blue-600",   bg: "bg-blue-50",   border: "border-blue-100", highlight: false },
  { key: "architecture",      label: "Section B", title: "Six-Tier Architecture",     color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-100", highlight: false },
  { key: "executionSequence", label: "Section C", title: "18-Month Execution Plan",   color: "text-green-600",  bg: "bg-green-50",  border: "border-green-100", highlight: false },
  { key: "commandPack",       label: "Section D", title: "Manus Command Pack",        color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200", highlight: true },
  { key: "qualityGates",      label: "Section E", title: "Quality Gates",             color: "text-red-600",    bg: "bg-red-50",    border: "border-red-100", highlight: false },
  { key: "successMetrics",    label: "Section F", title: "Success Metrics",           color: "text-cyan-600",   bg: "bg-cyan-50",   border: "border-cyan-100", highlight: false },
];

function isBrokenStrategy(s: Strategy | null): boolean {
  if (!s) return false;
  return s.businessName === "Your Business" || s.category === "Your Category";
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [strategyLoading, setStrategyLoading] = useState(true);
  const publishedCount = 0;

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
      setStrategyLoading(false);
    });
  }, [user, authLoading, router]);

  if (authLoading || strategyLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const broken = isBrokenStrategy(strategy);
  const totalPages = strategy?.totalPages ?? 0;
  const tierTargets = TIERS.map((t) => ({ ...t, target: Math.round(totalPages * t.share) }));
  const totalTarget = tierTargets.reduce((s, t) => s + t.target, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">D</span>
          </div>
          <span className="font-bold text-gray-900">DominanceKit</span>
        </div>
        <div className="flex items-center gap-4">
          {strategy && !broken && (
            <>
              <Link href="/strategy" className="text-sm font-medium text-gray-600 hover:text-gray-900">Strategy</Link>
              <Link href="/command-pack" className="text-sm font-medium text-orange-600 hover:text-orange-800">Command Pack</Link>
              <Link href="/connect" className="text-sm font-medium text-gray-600 hover:text-gray-900">Connect</Link>
              <Link href="/publish" className="text-sm font-medium text-blue-600 hover:text-blue-800 font-semibold">Publish</Link>
            </>
          )}
          <button onClick={() => logOut().then(() => router.push("/"))} className="text-sm text-gray-400 hover:text-gray-900">
            Sign Out
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* No strategy yet */}
        {!strategy && (
          <div className="mb-8 bg-blue-50 border border-blue-200 rounded-xl p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="font-bold text-blue-900 text-lg">No Strategy Generated Yet</h2>
              <p className="text-blue-700 text-sm mt-1">Answer 20 questions and Claude builds your complete dominance architecture.</p>
            </div>
            <Link href="/onboarding" className="flex-shrink-0 gradient-bg text-white px-6 py-3 rounded-xl font-semibold text-sm hover:opacity-90">
              Start Diagnostic &rarr;
            </Link>
          </div>
        )}

        {/* Broken strategy warning */}
        {broken && (
          <div className="mb-8 bg-yellow-50 border border-yellow-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="font-bold text-yellow-900 text-sm">Previous generation failed &mdash; strategy unreadable</h2>
              <p className="text-yellow-700 text-xs mt-0.5">Re-run the diagnostic. It takes 60 seconds and the fix is already deployed.</p>
            </div>
            <Link href="/onboarding" className="flex-shrink-0 bg-yellow-500 text-white px-5 py-2 rounded-lg lg font-semibold text-sm hover:bg-yellow-600">
              Regenerate &rarr;
            </Link>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            {strategy && !broken ? `${strategy.businessName} — Dominance Dashboard` : "Dominance Dashboard"}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {strategy && !broken
              ? `${strategy.category}${strategy.dominanceMonth ? ` — Dominance estimate: Month ${strategy.dominanceMonth}` : ""}`
              : "Complete the diagnostic to unlock your full architecture."}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Pages Published",    value: String(publishedCount), sub: totalTarget > 0 ? `of ${totalTarget} total` : "complete onboarding first", color: "text-blue-600" },
            { label: "Overall Progress",   value: totalTarget > 0 ? `${Math.round((publishedCount / totalTarget) * 100)}%` : "0%", sub: "of architecture built", color: "text-green-600" },
            { label: "This Week",          value: "0", sub: "pages published", color: "text-purple-600" },
            { label: "Dominance Month",    value: (strategy && !broken && strategy.dominanceMonth ? `M${strategy.dominanceMonth}` : "-"), sub: "estimated", color: "text-orange-600" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5 card-shadow">
              <div className={`text-3xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-sm font-medium text-gray-700 mt-1">{stat.label}</div>
              <div className="text-xs text-gray-400 mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left */}
          <div className="lg:col-span-2 space-y-6">
            {/* Architecture links */}
            {strategy && !broken && (
              <div className="bg-white rounded-xl border border-gray-200 p-6 card-shadow">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-gray-900">Your Dominance Architecture</h2>
                  <Link href="/strategy" className="text-xs text-blue-600 font-semibold hover:underline">View All &rarr;</Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {STRATEGY_LINKS.map((sec) => {
                    const hasContent = !strategy.sections?.[sec.key as keyof typeof strategy.sections]?.trim();
                    const href = sec.key === "commandPack" ? "/command-pack" : "/strategy";
                    return (
                      <Link
                        key={sec.key}
                        href={href}
                        className={`flex items-center gap-3 p-4 rounded-xl border ${sec.border} ${sec.bg} hover:opacity-80 transition-opacity ${sec.highlight ? "sm:col-span-2" : ""}`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-bold uppercase tracking-wider ${sec.color}`}>{sec.label}</p>
                          <p className="text-sm font-semibold text-gray-900 mt-0.5">{sec.title}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {hasContent
                            ? <span className="text-green-500 text-xs font-bold">?</span>
                            : <span className="text-gray-300 text-xs">-</span>}
                          <span className={`text-sm ${sec.color}`}>?</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tier Progress */}
            {strategy && !broken && totalTarget > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-6 card-shadow">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-bold text-gray-900">Progress by Tier</h2>
                  <span className="text-xs text-gray-400">{publishedCount}/{totalTarget} pages</span>
                </div>
                <div className="space-y-4">
                  {tierTargets.map((tier) => (
                    <div key={tier.tier}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="font-medium text-gray-700">{tier.tier} &mdash; {tier.name}</span>
                        <span className="text-gray-400 text-xs">0/{tier.target}</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${tier.color} rounded-full`} style={{ width: "0%" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right */}
          <div className="space-y-6">
            {/* Primary CTA */}
            {(!strategy || broken ? (
              <div className="gradient-bg rounded-xl p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-wider opacity-70 mb-1">Step 1</p>
                <h3 className="font-bold text-lg mb-2">Run the Diagnostic</h3>
                <p className="text-sm opacity-80 mb-5">20 questions. Claude builds your complete 6-section architecture.</p>
                <Link href="/onboarding" className="block text-center bg-white text-blue-600 font-bold py-3 rounded-xl text-sm hover:opacity-90">
                  {broken ? "Regenerate Strategy" : "Start Now"} &rarr;
                </Link>
              </div>
            ) : (
              <div className="gradient-bg rounded-xl p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-wider opacity-70 mb-1">Step 2</p>
                <h3 className="font-bold text-lg mb-2">Publish Pages</h3>
                <p className="text-sm opacity-80 mb-5">Connect your website. Claude writes each page. DominanceKit publishes it automatically.</p>
                <Link href="/connect" className="block text-center bg-white text-blue-600 font-bold py-3 rounded-xl text-sm hover:bg-blue-50">
                  Connect &amp; Publish &rarr;
                </Link>
              </div>
            ))}

            {/* Daily Summary */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 card-shadow">
              <h2 className="font-bold text-gray-900 mb-1">Today&apos;s Summary</h2>
              <p className="text-xs text-gray-400 mb-4">April 23, 2026</p>
              <div className="space-y-3">
                {[
                  { label: "Published today", value: "0 pages", color: "text-green-600" },
                  { label: "Queued tomorrow", value: "0 pages", color: "text-blue-600" },
                  { label: "Blocked",         value: "0",       color: "text-gray-400" },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between text-sm">
                    <span className="text-gray-600">{row.label}</span>
                    <span className={`font-bold ${row.color}`}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 card-shadow">
              <h2 className="font-bold text-gray-900 mb-4">Recent Activity</h2>
              <div className="text-center py-6">
                <p className="text-sm text-gray-400">No pages published yet.</p>
                <p className="text-xs text-gray-300 mt-1">
                  {strategy && !broken ? "Connect Manus to begin." : "Complete the diagnostic first."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
