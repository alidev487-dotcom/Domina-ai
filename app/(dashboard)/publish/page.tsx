"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { loadStrategy, loadConnection, savePublishedPage, getUserPlan } from "@/lib/userService";

type Strategy = {
  businessName?: string;
  category?: string;
  totalPages?: number;
  sections?: {
    architecture?: string;
    executionSequence?: string;
  };
};

type Connection = {
  platform: string;
  credentials: Record<string, string>;
};

type TierJob = {
  tier: string;
  name: string;
  pageType: string;
  description: string;
  color: string;
  suggestedTitle: string;
};

type PublishStatus = "idle" | "generating" | "publishing" | "done" | "error";

type TierState = {
  title: string;
  status: PublishStatus;
  resultUrl?: string;
  error?: string;
};

function titleToSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export default function PublishPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [connection, setConnection] = useState<Connection | null>(null);
  const [loading, setLoading] = useState(true);
  const [tierStates, setTierStates] = useState<Record<string, TierState>>({});
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/sign-in"); return; }

    Promise.all([
      loadStrategy(user.uid),
      loadConnection(user.uid),
      getUserPlan(user.uid),
    ]).then(([stratData, connData, plan]) => {
      if (stratData?.strategy) setStrategy(stratData.strategy as Strategy);
      if (connData) setConnection(connData);
      setIsPro(plan === "pro");
      setLoading(false);
    });
  }, [user, authLoading, router]);

  function getTiers(strat: Strategy): TierJob[] {
    const biz = strat.businessName || "your business";
    const cat = strat.category || "your industry";
    const year = new Date().getFullYear();
    return [
      {
        tier: "tier1",
        name: "Tier 1 — Pillar Articles",
        pageType: "Pillar / Cornerstone Article",
        description: "Long-form, authoritative guide that becomes your main ranking page",
        color: "bg-blue-500",
        suggestedTitle: `The Complete Guide to ${cat}`,
      },
      {
        tier: "tier2",
        name: "Tier 2 — Glossary Pages",
        pageType: "Glossary / Definition Page",
        description: "Term-by-term reference page that captures definition searches",
        color: "bg-purple-500",
        suggestedTitle: `${cat} Terms & Definitions: Complete Glossary`,
      },
      {
        tier: "tier3",
        name: "Tier 3 — Comparison Pages",
        pageType: "Comparison / Buyers Guide",
        description: "Compare options, tools, or approaches in the category",
        color: "bg-green-500",
        suggestedTitle: `Best ${cat} Solutions: Expert Comparison Guide`,
      },
      {
        tier: "tier4",
        name: "Tier 4 — Case Narratives",
        pageType: "Case Study / Success Narrative",
        description: "Story-format content showing real-world results",
        color: "bg-orange-500",
        suggestedTitle: `How ${biz} Achieved Results with ${cat}`,
      },
      {
        tier: "tier5",
        name: "Tier 5 — Research Reports",
        pageType: "Research Report / Industry Analysis",
        description: "Data-backed analysis that earns backlinks and authority",
        color: "bg-red-500",
        suggestedTitle: `State of ${cat} in ${year}: Industry Research Report`,
      },
      {
        tier: "tier6",
        name: "Tier 6 — Distribution Posts",
        pageType: "Distribution / Trend Article",
        description: "High-volume posting content optimised for reach and sharing",
        color: "bg-cyan-500",
        suggestedTitle: `Top ${cat} Trends for ${year}`,
      },
    ];
  }

  function setTierField(tier: string, field: Partial<TierState>) {
    setTierStates((prev) => ({
      ...prev,
      [tier]: { ...(prev[tier] || { title: "", status: "idle" }), ...field },
    }));
  }

  async function handleGenerateAndPublish(job: TierJob) {
    if (!strategy || !connection || !user) return;
    const title = tierStates[job.tier]?.title?.trim() || job.suggestedTitle;
    const slug = titleToSlug(title);

    setTierField(job.tier, { status: "generating", error: undefined, resultUrl: undefined, title });

    // Step 1: Generate content
    let content = "";
    try {
      const genRes = await fetch("/api/generate-page-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName: strategy.businessName || "Business",
          category: strategy.category || "industry",
          pageType: job.pageType,
          pageTitle: title,
          architectureContext: strategy.sections?.architecture?.slice(0, 500),
        }),
      });
      const genData = await genRes.json() as { content?: string; error?: string };
      if (!genRes.ok || genData.error) {
        setTierField(job.tier, { status: "error", error: genData.error || "Content generation failed" });
        return;
      }
      content = genData.content || "";
    } catch (err) {
      setTierField(job.tier, { status: "error", error: String(err) });
      return;
    }

    // Step 2: Publish
    setTierField(job.tier, { status: "publishing" });
    try {
      const pubRes = await fetch("/api/publish-page", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: connection.platform,
          credentials: connection.credentials,
          title,
          content,
          slug,
          excerpt: `${strategy.category || ""} — published by DominanceKit`,
        }),
      });
      const pubData = await pubRes.json() as { success: boolean; url?: string; error?: string };

      if (!pubData.success) {
        setTierField(job.tier, { status: "error", error: pubData.error || "Publish failed" });
        return;
      }

      // Step 3: Log to Firestore
      await savePublishedPage(user.uid, {
        tier: job.name,
        title,
        url: pubData.url || "",
        slug,
        publishedAt: new Date().toISOString(),
      });

      setTierField(job.tier, { status: "done", resultUrl: pubData.url });
    } catch (err) {
      setTierField(job.tier, { status: "error", error: String(err) });
    }
  }

  const platformLabel: Record<string, string> = {
    wordpress: "WordPress",
    ghost: "Ghost",
    webhook: "Custom API",
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-gray-500 hover:text-gray-900 text-sm">
            &#8592; Dashboard
          </Link>
          <span className="text-gray-300">|</span>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 gradient-bg rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">D</span>
            </div>
            <span className="font-bold text-gray-900 text-sm">Publish Pages</span>
          </div>
        </div>
        {connection && (
          <div className="flex items-center gap-2 text-xs text-gray-500 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 bg-green-500 rounded-full" />
            Connected to {platformLabel[connection.platform] || connection.platform}
            <Link href="/connect" className="text-blue-600 hover:underline ml-1">Change</Link>
          </div>
        )}
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">

        {/* No connection */}
        {!connection && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-8 text-center mb-8">
            <h2 className="font-bold text-blue-900 text-lg mb-2">Connect your website first</h2>
            <p className="text-blue-700 text-sm mb-5">DominanceKit needs to know where to publish your pages.</p>
            <Link href="/connect" className="gradient-bg text-white px-6 py-3 rounded-xl font-bold text-sm hover:opacity-90">
              Connect Website &#8594;
            </Link>
          </div>
        )}

        {/* No strategy */}
        {!strategy && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 text-center mb-8">
            <h2 className="font-bold text-yellow-900 text-lg mb-2">Generate your strategy first</h2>
            <p className="text-yellow-700 text-sm mb-5">Complete the 20-question diagnostic so we know what pages to create.</p>
            <Link href="/onboarding" className="gradient-bg text-white px-6 py-3 rounded-xl font-bold text-sm hover:opacity-90">
              Run Diagnostic &#8594;
            </Link>
          </div>
        )}

        {strategy && connection && (
          <>
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Generate &amp; Publish</h1>
              <p className="text-gray-500 text-sm mt-1">
                Claude writes each page. DominanceKit publishes it to{" "}
                <strong>{connection.credentials.siteUrl || connection.credentials.endpointUrl || "your site"}</strong>{" "}
                automatically.
              </p>
            </div>

            {!isPro && (
              <div className="mb-6 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-orange-900 text-sm">Free plan — Tier 1 only</p>
                  <p className="text-orange-700 text-xs mt-1">Upgrade to Pro to unlock all 6 tiers and publish your full architecture automatically.</p>
                </div>
                <a
                  href="mailto:upgrade@dominancekit.com?subject=Upgrade to Pro"
                  className="flex-shrink-0 bg-orange-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-orange-600 whitespace-nowrap"
                >
                  Upgrade to Pro →
                </a>
              </div>
            )}

            <div className="space-y-4">
              {getTiers(strategy).map((job, index) => {
                const state = tierStates[job.tier] || { title: "", status: "idle" };
                const isWorking = state.status === "generating" || state.status === "publishing";
                const isLocked = !isPro && index > 0; // Free: only Tier 1 unlocked

                if (isLocked) {
                  return (
                    <div key={job.tier} className="bg-gray-50 rounded-xl border border-dashed border-gray-300 p-6 flex items-center justify-between gap-4 opacity-70">
                      <div className="flex items-center gap-3">
                        <span className={`w-3 h-3 rounded-full flex-shrink-0 ${job.color} opacity-40`} />
                        <div>
                          <p className="font-bold text-gray-500 text-sm">{job.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{job.description}</p>
                        </div>
                      </div>
                      <div className="flex-shrink-0 text-center">
                        <span className="text-gray-400 text-lg mb-1 block">🔒</span>
                        <span className="text-xs text-gray-400 font-medium">Pro only</span>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={job.tier} className="bg-white rounded-xl border border-gray-200 p-6">
                    <div className="flex items-start gap-4">
                      <span className={`mt-1 w-3 h-3 rounded-full flex-shrink-0 ${job.color}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div>
                            <p className="font-bold text-gray-900 text-sm">{job.name}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{job.description}</p>
                          </div>
                          {state.status === "done" && state.resultUrl && (
                            <a
                              href={state.resultUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-shrink-0 text-xs font-semibold text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-lg hover:bg-green-100"
                            >
                              ✓ View Live Page &#8599;
                            </a>
                          )}
                        </div>

                        {/* Title input */}
                        <div className="mt-3 flex gap-2">
                          <input
                            type="text"
                            placeholder={job.suggestedTitle}
                            value={state.title || ""}
                            onChange={(e) => setTierField(job.tier, { title: e.target.value })}
                            disabled={isWorking || state.status === "done"}
                            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:bg-gray-50 disabled:text-gray-400"
                          />
                          <button
                            onClick={() => handleGenerateAndPublish(job)}
                            disabled={isWorking || state.status === "done"}
                            className="flex-shrink-0 gradient-bg text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                          >
                            {state.status === "idle" && "Generate & Publish"}
                            {state.status === "generating" && "Writing with Claude..."}
                            {state.status === "publishing" && "Publishing..."}
                            {state.status === "done" && "Published ✓"}
                            {state.status === "error" && "Retry"}
                          </button>
                        </div>

                        {/* Status messages */}
                        {state.status === "generating" && (
                          <p className="text-xs text-blue-600 mt-2 flex items-center gap-1">
                            <span className="inline-block w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                            Claude is writing a {job.pageType.toLowerCase()}...
                          </p>
                        )}
                        {state.status === "publishing" && (
                          <p className="text-xs text-purple-600 mt-2 flex items-center gap-1">
                            <span className="inline-block w-3 h-3 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                            Publishing to {platformLabel[connection.platform]}...
                          </p>
                        )}
                        {state.status === "error" && state.error && (
                          <p className="text-xs text-red-600 mt-2 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                            ✗ {state.error}
                          </p>
                        )}
                        {state.status === "done" && state.resultUrl && (
                          <p className="text-xs text-green-700 mt-2">
                            Published at: <a href={state.resultUrl} target="_blank" rel="noopener noreferrer" className="underline break-all">{state.resultUrl}</a>
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 text-center text-xs text-gray-400">
              Each page takes ~30–60 seconds to generate and publish. Leave this tab open while publishing.
            </div>
          </>
        )}
      </div>
    </div>
  );
}
