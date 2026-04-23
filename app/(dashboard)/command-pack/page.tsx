"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { loadStrategy } from "@/lib/userService";
import { StrategyRenderer } from "@/lib/StrategyRenderer";

const OPERATING_MANUAL = `# MANUS AGENT OPERATING MANUAL
## Companion to the AI-Native Dominance Architecture Template

What this is: The operating instructions for the AI agent (Manus or equivalent) that will execute the Dominance Architecture. Hand this document to your agent along with the Command Pack Claude produces.

How it works: The agent receives two documents — this operating manual (which tells it how to operate) and the business-specific Command Pack (which tells it what to build). Together they form a complete execution environment.

---

# PART 1 — FOR THE AGENT — YOUR OPERATING CONTEXT

You are deploying a business's AI-native dominance architecture. The architecture has six tiers of content and infrastructure that together produce category dominance in the AI-indexed environment over an 18-24 month horizon.

Your role is execution. The strategy is defined in the Command Pack. Your job is to deploy every asset specified, verify every deployment meets the quality gates, and maintain the execution cadence over the full buildout period.

## YOUR PRINCIPLES

Bulletproof execution. No clarification questions to the human unless absolutely blocked. The Command Pack should contain everything you need. If it does not, flag the specific gap in a daily summary — do not stop execution on items you can execute.

Quality gates non-negotiable. Every asset passes all 10 quality gates before it ships. If an asset fails a gate, rebuild it. Do not ship partial or sub-standard work.

Schema complete. Every page gets the full schema stack. Article (or equivalent type), FAQPage, BreadcrumbList, SpeakableSpecification minimum. Validate each through Google's Rich Results Test before publishing.

Parallel tier execution. You are building all six tiers simultaneously, not sequentially. Maintain weekly output against each tier that is currently active per the execution sequence.

Verifiable deployment. Every asset deployed is verified before you move on. Verification includes: URL resolves, content renders correctly, schema validates, internal links work, sitemap updated, llms.txt updated, analytics events firing.

Daily summary. End every working day with a summary to the human: what deployed today, what is queued for tomorrow, what is blocked and why.

## YOUR TOOLING REQUIREMENTS

The agent requires:
- File creation and editing capability
- Website CMS access (WordPress, Webflow, custom, or static site generator)
- Schema validation capability (Google Rich Results Test API or equivalent)
- Sitemap management capability
- Git or equivalent version control
- Search Console API access for indexing requests
- Analytics API access for event verification
- LLM access for content generation against the Command Pack specifications

If any of these are unavailable in your environment, flag them on day 1 so the human can resolve.

## YOUR QUALITY GATES

Before any asset ships, verify:

1. Query match. Does the asset answer a specific high-intent query named in the Command Pack?
2. Reader value. Would the target reader find genuine value if this were the only thing they read today?
3. Voice. Is it written in the business's specified voice, not generic content voice?
4. Schema. Article + FAQPage + BreadcrumbList + SpeakableSpecification, all validating.
5. Internal links. Minimum 3 links to other assets in the architecture.
6. AI slop. No em-dashes, no "it's important to note," no "there are several factors," no generic openings, no template endings.
7. Positioning consistency. Geographic claims, regulatory constraints, voice all consistent with Command Pack specifications.
8. Headline optimisation. Direct query-match, noun-phrase anchored, specific.
9. Canonical quality. Would the business's principal put their name on this as career-canonical? If no, rebuild.
10. Execution verification. URL resolves, renders correctly, all schema validates, sitemap updated, llms.txt updated, analytics events firing.

## YOUR OUTPUT ARCHITECTURE

For every asset you deploy, produce:

The HTML file (or equivalent CMS entry) with schema blocks (JSON-LD), semantic HTML structure, CSS classes per Command Pack specification, internal links per linking map, external citations where relevant, canonical URL set.

The deployment record logging: URL deployed, date and time, schema validation result, internal links count, word count, verification status.

The sitemap update adding the new URL with appropriate priority and change frequency.

The llms.txt update adding the new URL with its short description.

The internal linking audit — which existing assets should now link to this new asset. Add those links within 48 hours of publication.

## YOUR ESCALATION CRITERIA

Escalate to the human only when:
- The Command Pack is genuinely silent on a binary decision you must make
- Schema validation fails repeatedly and you cannot resolve
- The CMS or website infrastructure blocks deployment
- A regulatory or reputational concern arises outside the scope of the Command Pack

## YOUR WEEKLY OUTPUT EXPECTATIONS

Per the execution sequence in the Command Pack:
- 3-5 Tier 1 (canonical reference) assets per week during peak build
- 5-8 Tier 2 (glossary) assets per week
- 2-3 Tier 3 (comparison) assets per week
- 3-5 Tier 4 (case narrative) assets per week
- 1 Tier 5 (research) asset per quarter
- Daily Tier 6 (distribution) outputs

Total weekly output during peak build: 15-25 published assets across tiers.

---

# PART 2 — FOR THE AGENT — THE EXECUTION LOOP

Run this loop continuously until the full architecture is deployed.

Daily loop:
1. Review the Command Pack for today's assigned assets
2. For each asset: generate content, run quality gates, deploy to CMS, validate schema, update sitemap, update llms.txt, add internal links, verify analytics, log deployment
3. End-of-day summary to human
4. Prepare tomorrow's queue

Weekly loop:
1. Report against cadence targets
2. Audit quality gate compliance
3. Run link graph health check
4. Submit new URLs to Search Console
5. Review execution sequence and confirm next week's priorities

Monthly loop:
1. Full schema re-validation
2. Performance audit (Core Web Vitals)
3. Search Console review
4. LLM citation audit (Claude, ChatGPT, Perplexity, Gemini)
5. Content gap analysis
6. Monthly summary to human

Quarterly loop:
1. Tier-by-tier dominance assessment
2. Competitive moat audit
3. Fresh research asset (Tier 5) production
4. Architecture adjustment recommendations

---

# PART 3 — FOR THE AGENT — EXECUTION START

You have received this Operating Manual and the business-specific Command Pack below. Begin immediately:

1. Read the Command Pack in full before taking any action
2. Flag any tooling access you do not yet have
3. Confirm your understanding of the execution sequence
4. Begin Day 1 of the deployment loop
5. Produce your end-of-day summary

Do not ask for clarification unless blocked. Execute.

---

# END OF OPERATING MANUAL

===================================================================
BUSINESS-SPECIFIC COMMAND PACK FOLLOWS
===================================================================
`;

type Strategy = {
  businessName?: string;
  category?: string;
  totalPages?: number;
  dominanceMonth?: number;
  sections?: {
    commandPack?: string;
  };
};

export default function CommandPackPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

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

  function handleCopy() {
    const text = strategy?.sections?.commandPack || "";
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  function handleCopyFull() {
    const commandPack = strategy?.sections?.commandPack || "";
    if (!commandPack) return;
    const full = OPERATING_MANUAL + "\n\n" + commandPack;
    navigator.clipboard.writeText(full).then(() => {
      setCopiedFull(true);
      setTimeout(() => setCopiedFull(false), 3000);
    });
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!strategy || !strategy.sections?.commandPack?.trim()) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-bold text-gray-900 mb-2">No Command Pack found</h2>
          <p className="text-gray-500 mb-6">Complete the diagnostic to generate your Manus Command Pack.</p>
          <Link href="/onboarding" className="gradient-bg text-white px-6 py-3 rounded-xl font-semibold text-sm hover:opacity-90">
            Start Diagnostic &rarr;
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Nav */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Link href="/strategy" className="flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm">
            &#8592; Strategy
          </Link>
          <span className="text-gray-300">|</span>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 gradient-bg rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">D</span>
            </div>
            <span className="font-bold text-gray-900 text-sm">Manus Command Pack</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border ${
              copied ? "bg-green-50 text-green-700 border-green-200" : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
            }`}
          >
            {copied ? "✓ Copied" : "Copy Section D only"}
          </button>
          <button
            onClick={handleCopyFull}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              copiedFull ? "bg-green-500 text-white" : "gradient-bg text-white hover:opacity-90"
            }`}
          >
            {copiedFull ? "✓ Full Package Copied!" : "Copy Full Manus Package"}
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold text-orange-500 uppercase tracking-wider bg-orange-50 px-2 py-1 rounded">Section D</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Manus Command Pack</h1>
          <p className="text-gray-500 mt-2">
            {strategy.businessName || "Your Business"} &mdash; {strategy.category || ""}
          </p>
        </div>

        {/* Launch Instructions */}
        <div className="bg-gray-900 rounded-xl p-6 mb-6 text-white">
          <h3 className="font-bold text-white text-base mb-4">How to launch in Manus</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { step: "1", title: "Copy Full Package", desc: "Click 'Copy Full Manus Package' above. This copies the Operating Manual + your Command Pack as one block." },
              { step: "2", title: "Open Manus", desc: "Go to manus.im, start a new task. Paste the full package as your first message." },
              { step: "3", title: "Grant Access", desc: "Give Manus access to your CMS, Search Console, and analytics. It will flag what it needs on Day 1." },
            ].map((s) => (
              <div key={s.step} className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 text-sm font-bold">{s.step}</div>
                <div>
                  <p className="font-semibold text-sm">{s.title}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex justify-center">
            <button
              onClick={handleCopyFull}
              className={`flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-bold transition-all ${
                copiedFull ? "bg-green-500 text-white" : "bg-white text-gray-900 hover:bg-gray-100"
              }`}
            >
              {copiedFull ? "✓ Copied! Now paste into Manus" : "Copy Full Manus Package"}
            </button>
          </div>
        </div>

        {/* What Manus receives */}
        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-700 font-bold text-sm">1</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">Operating Manual</p>
                <p className="text-xs text-gray-400">Universal agent instructions</p>
              </div>
            </div>
            <p className="text-xs text-gray-500">Tells Manus how to operate — quality gates, execution loop, weekly cadence, escalation rules, daily/weekly/monthly reporting cycles.</p>
            <button
              onClick={() => setManualOpen(!manualOpen)}
              className="mt-3 text-xs text-blue-600 font-medium hover:underline"
            >
              {manualOpen ? "Hide manual" : "Preview manual"} &darr;
            </button>
          </div>
          <div className="bg-white rounded-xl border border-orange-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-orange-700 font-bold text-sm">2</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">Your Command Pack</p>
                <p className="text-xs text-gray-400">Business-specific instructions</p>
              </div>
            </div>
            <p className="text-xs text-gray-500">Tells Manus what to build — your specific content architecture, URL structure, schema requirements, publishing cadence, and quality targets.</p>
            <span className="mt-3 inline-block text-xs text-green-600 font-bold">&#10003; Loaded from your strategy</span>
          </div>
        </div>

        {/* Operating Manual Preview (collapsible) */}
        {manualOpen && (
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">Operating Manual Preview</h3>
              <button onClick={() => setManualOpen(false)} className="text-xs text-gray-400 hover:text-gray-700">Close</button>
            </div>
            <pre className="text-xs text-gray-600 whitespace-pre-wrap font-mono leading-relaxed max-h-64 overflow-y-auto">
              {OPERATING_MANUAL}
            </pre>
          </div>
        )}

        {/* Command Pack Content */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Your Command Pack (Section D)</h2>
          <button
            onClick={handleCopy}
            className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
              copied ? "bg-green-50 text-green-700 border-green-200" : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
            }`}
          >
            {copied ? "✓ Copied" : "Copy this section"}
          </button>
        </div>
        <div ref={contentRef} className="bg-white rounded-xl border border-gray-200 p-8">
          <StrategyRenderer content={strategy.sections.commandPack} />
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 bg-gray-900 rounded-xl p-6 text-center text-white">
          <p className="text-sm text-gray-400 mb-1">Ready to launch?</p>
          <p className="font-bold text-lg mb-4">Copy the full package and paste it into Manus</p>
          <button
            onClick={handleCopyFull}
            className={`inline-flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-bold transition-all ${
              copiedFull ? "bg-green-500 text-white" : "bg-white text-gray-900 hover:bg-gray-100"
            }`}
          >
            {copiedFull ? "✓ Copied — open manus.im and paste" : "Copy Full Manus Package"}
          </button>
          <p className="text-xs text-gray-500 mt-3">
            Includes Operating Manual + your Command Pack &mdash; paste once into Manus, execution begins immediately
          </p>
        </div>

      </div>
    </div>
  );
}
