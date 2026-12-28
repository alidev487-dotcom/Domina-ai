"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/AuthContext";
import { apiFetch, loadConnection } from "@/lib/apiClient";

type Platform = "wordpress" | "ghost" | "webhook" | "";

const PLATFORMS = [
  {
    id: "wordpress",
    name: "WordPress",
    description: "Self-hosted or WordPress.com sites",
    color: "border-blue-400 bg-blue-50",
    activeColor: "border-blue-600 bg-blue-100",
    badge: "43% of all websites",
    instructions: [
      "Go to your WordPress Admin → Users → Profile",
      'Scroll to "Application Passwords"',
      'Enter a name (e.g. "DominanceKit") and click Add',
      "Copy the generated password — paste it below",
    ],
  },
  {
    id: "ghost",
    name: "Ghost",
    description: "Ghost CMS (self-hosted or Ghost.io)",
    color: "border-yellow-400 bg-yellow-50",
    activeColor: "border-yellow-600 bg-yellow-100",
    badge: "Popular with creators",
    instructions: [
      "Go to Ghost Admin → Settings → Integrations",
      'Click "Add custom integration" → name it "DominanceKit"',
      'Copy the "Admin API Key" (format: id:secret)',
      "Paste it below",
    ],
  },
  {
    id: "webhook",
    name: "Custom / API",
    description: "Any platform with a REST endpoint",
    color: "border-purple-400 bg-purple-50",
    activeColor: "border-purple-600 bg-purple-100",
    badge: "Universal — works anywhere",
    instructions: [
      "Provide your API endpoint URL that accepts POST requests",
      "DominanceKit will POST JSON: { title, content, slug, excerpt, source, publishedAt }",
      "Optionally add a Bearer token for authentication",
      "Works with Webflow, Contentful, custom backends, Zapier webhooks, etc.",
    ],
  },
];

export default function ConnectPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [platform, setPlatform] = useState<Platform>("");
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [loadingConn, setLoadingConn] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push("/sign-in"); return; }
    loadConnection()
      .then((data) => {
        if (data) {
          setPlatform(data.platform as Platform);
          setCredentials(data.settings);
          setSaved(true);
        }
      })
      .catch((err: Error) => setTestResult({ ok: false, message: err.message }))
      .finally(() => setLoadingConn(false));
  }, [user, authLoading, router]);

  function setField(key: string, value: string) {
    setCredentials((prev) => ({ ...prev, [key]: value }));
    setTestResult(null);
    setSaved(false);
  }

  function selectPlatform(p: Platform) {
    setPlatform(p);
    setCredentials({});
    setTestResult(null);
    setSaved(false);
  }

  async function handleTest() {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await apiFetch("/api/test-connection", { platform, credentials });
      const data = await res.json() as { success: boolean; message: string };
      setTestResult({ ok: data.success, message: data.message });
    } catch {
      setTestResult({ ok: false, message: "Network error — could not reach test endpoint." });
    } finally {
      setTesting(false);
    }
  }

  async function handleSave() {
    if (!user) return;
    setSaving(true);
    try {
      const res = await apiFetch("/api/connection", { platform, credentials });
      const data = await res.json() as { error?: string };
      if (!res.ok) throw new Error(data.error || "Could not save your connection.");
      setSaved(true);
    } catch (err) {
      setTestResult({ ok: false, message: err instanceof Error ? err.message : "Could not save your connection." });
    } finally {
      setSaving(false);
    }
  }

  const selectedPlatform = PLATFORMS.find((p) => p.id === platform);
  const canTest = !!platform && Object.values(credentials).some((v) => v.trim().length > 0);
  const canSave = !!platform && testResult?.ok;

  if (authLoading || loadingConn) {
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
          <Link href="/dashboard" className="text-gray-500 hover:text-gray-900 text-sm flex items-center gap-1">
            &#8592; Dashboard
          </Link>
          <span className="text-gray-300">|</span>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 gradient-bg rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">D</span>
            </div>
            <span className="font-bold text-gray-900 text-sm">Connect Website</span>
          </div>
        </div>
        {saved && (
          <Link href="/publish" className="gradient-bg text-white px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90">
            Start Publishing &#8599;
          </Link>
        )}
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10">

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Connect Your Website</h1>
          <p className="text-gray-500 text-sm mt-1">
            DominanceKit will generate pages with Claude and publish them directly to your site — no copy-paste needed.
          </p>
        </div>

        {/* Platform selector */}
        <div className="mb-8">
          <p className="text-sm font-semibold text-gray-700 mb-3">1. Choose your platform</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                onClick={() => selectPlatform(p.id as Platform)}
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  platform === p.id ? p.activeColor + " border-2" : "border-gray-200 bg-white hover:border-gray-300"
                }`}
              >
                <p className="font-bold text-gray-900 text-sm">{p.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{p.description}</p>
                <span className="inline-block mt-2 text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  {p.badge}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Credential form */}
        {selectedPlatform && (
          <>
            {/* Instructions */}
            <div className="mb-6 bg-blue-50 border border-blue-100 rounded-xl p-5">
              <p className="text-sm font-semibold text-blue-900 mb-3">How to get your credentials</p>
              <ol className="space-y-1.5">
                {selectedPlatform.instructions.map((step, i) => (
                  <li key={i} className="flex gap-2 text-sm text-blue-800">
                    <span className="font-bold flex-shrink-0">{i + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Fields */}
            <div className="mb-6 bg-white rounded-xl border border-gray-200 p-6">
              <p className="text-sm font-semibold text-gray-700 mb-4">2. Enter credentials</p>
              {saved && (
                <p className="text-xs text-gray-500 mb-4">
                  Your password or key is stored encrypted and is never shown again. To change this connection, enter it again.
                </p>
              )}

              {platform === "wordpress" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Site URL</label>
                    <input
                      type="url"
                      placeholder="https://yoursite.com"
                      value={credentials.siteUrl || ""}
                      onChange={(e) => setField("siteUrl", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">WordPress Username</label>
                    <input
                      type="text"
                      placeholder="admin"
                      value={credentials.username || ""}
                      onChange={(e) => setField("username", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Application Password</label>
                    <input
                      type="password"
                      placeholder="xxxx xxxx xxxx xxxx xxxx xxxx"
                      value={credentials.appPassword || ""}
                      onChange={(e) => setField("appPassword", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                    <p className="text-xs text-gray-400 mt-1">Generated in WordPress Admin → Users → Profile → Application Passwords</p>
                  </div>
                </div>
              )}

              {platform === "ghost" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ghost Site URL</label>
                    <input
                      type="url"
                      placeholder="https://yoursite.ghost.io"
                      value={credentials.siteUrl || ""}
                      onChange={(e) => setField("siteUrl", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Admin API Key</label>
                    <input
                      type="password"
                      placeholder="xxxxxxxxxxxxxxxxxxxxxxxx:xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      value={credentials.adminApiKey || ""}
                      onChange={(e) => setField("adminApiKey", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                    <p className="text-xs text-gray-400 mt-1">Format: id:secret — found in Ghost Admin → Integrations</p>
                  </div>
                </div>
              )}

              {platform === "webhook" && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Endpoint URL</label>
                    <input
                      type="url"
                      placeholder="https://yourapi.com/posts"
                      value={credentials.endpointUrl || ""}
                      onChange={(e) => setField("endpointUrl", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bearer Token <span className="text-gray-400 font-normal">(optional)</span></label>
                    <input
                      type="password"
                      placeholder="your-api-token"
                      value={credentials.bearerToken || ""}
                      onChange={(e) => setField("bearerToken", e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-500 font-mono">
                    POST {credentials.endpointUrl || "https://your-endpoint.com"}<br />
                    {"{"} title, content (HTML), slug, excerpt, source: &#34;dominancekit&#34;, publishedAt {"}"}
                  </div>
                </div>
              )}
            </div>

            {/* Test result */}
            {testResult && (
              <div className={`mb-4 p-4 rounded-xl border text-sm font-medium flex items-start gap-2 ${
                testResult.ok
                  ? "bg-green-50 border-green-200 text-green-800"
                  : "bg-red-50 border-red-200 text-red-800"
              }`}>
                <span>{testResult.ok ? "✓" : "✗"}</span>
                <span>{testResult.message}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleTest}
                disabled={!canTest || testing}
                className="flex-1 border border-gray-300 text-gray-700 px-5 py-3 rounded-xl font-semibold text-sm hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {testing ? "Testing..." : "Test Connection"}
              </button>
              <button
                onClick={handleSave}
                disabled={!canSave || saving}
                className="flex-2 gradient-bg text-white px-6 py-3 rounded-xl font-semibold text-sm hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
              >
                {saving ? "Saving..." : saved ? "Saved ✓" : "Save & Continue"}
              </button>
            </div>

            {saved && (
              <div className="mt-6 text-center">
                <Link
                  href="/publish"
                  className="inline-block gradient-bg text-white px-8 py-3 rounded-xl font-bold text-sm hover:opacity-90"
                >
                  Start Publishing Pages &#8594;
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
