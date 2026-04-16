"use client";

import { useState } from "react";

type Level = "5" | "12" | "dog";

const levels: { id: Level; label: string; icon: string; viral?: boolean }[] = [
  { id: "5", label: "Like I'm 5", icon: "🧒" },
  { id: "12", label: "Like I'm 12", icon: "🎮" },
  { id: "dog", label: "Like I'm a Golden Retriever", icon: "🐕", viral: true },
];

export default function Home() {
  const [text, setText] = useState("");
  const [level, setLevel] = useState<Level>("5");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [originalCollapsed, setOriginalCollapsed] = useState(true);

  async function handleSimplify(overrideLevel?: Level) {
    const activeLevel = overrideLevel || level;
    if (!text.trim()) return;

    setLoading(true);
    setError("");
    setResult("");
    setCopied(false);

    try {
      const res = await fetch("/api/simplify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim(), level: activeLevel }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }

      setResult(data.simplified);
      setHasResult(true);
      if (overrideLevel) setLevel(activeLevel);
    } catch {
      setError("Failed to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Failed to copy to clipboard.");
    }
  }

  return (
    <div className="flex flex-col flex-1 min-h-screen">
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-3">
            ELI5 This
          </h1>
          <p className="text-lg text-zinc-400">
            Paste anything confusing. We will fix that.
          </p>
        </div>

        {/* Textarea */}
        <div className="mb-6">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste confusing text here... legal jargon, science papers, terms of service, anything."
            className="w-full h-44 sm:h-52 p-4 rounded-xl bg-surface border border-border text-foreground placeholder-zinc-500 resize-none focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50 transition-all text-base"
          />
        </div>

        {/* Level Selector */}
        <div className="mb-6">
          <p className="text-sm text-zinc-400 mb-3 font-medium">
            Explain it to me...
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            {levels.map((l) => (
              <button
                key={l.id}
                onClick={() => setLevel(l.id)}
                className={`flex items-center justify-center gap-2 px-5 py-3 rounded-xl border font-medium transition-all cursor-pointer ${
                  l.viral ? "sm:flex-[1.3]" : "sm:flex-1"
                } ${
                  level === l.id
                    ? "bg-accent/15 border-accent text-accent shadow-[0_0_20px_rgba(45,212,191,0.1)]"
                    : "bg-surface border-border text-zinc-300 hover:bg-surface-hover hover:border-zinc-600"
                }`}
              >
                <span className={`text-xl ${l.viral ? "text-2xl" : ""}`}>
                  {l.icon}
                </span>
                <span>{l.label}</span>
                {l.viral && (
                  <span className="text-[10px] bg-accent/20 text-accent px-1.5 py-0.5 rounded-full font-semibold uppercase tracking-wider">
                    viral
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Simplify Button */}
        <button
          onClick={() => handleSimplify()}
          disabled={loading || !text.trim()}
          className="w-full py-3.5 rounded-xl bg-accent text-[#0a0a0f] font-bold text-lg transition-all hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg
                className="h-5 w-5 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Simplifying...
            </span>
          ) : (
            "Simplify"
          )}
        </button>

        {/* Error */}
        {error && (
          <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Results */}
        {hasResult && result && (
          <div className="mt-10 animate-fade-in">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Original */}
              <div className="lg:flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">
                    Original
                  </h3>
                  <button
                    onClick={() => setOriginalCollapsed(!originalCollapsed)}
                    className="lg:hidden text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                  >
                    {originalCollapsed ? "Show full" : "Collapse"}
                  </button>
                </div>
                <div
                  className={`p-4 rounded-xl bg-surface border border-border text-sm text-zinc-400 leading-relaxed whitespace-pre-wrap ${
                    originalCollapsed ? "max-h-28 overflow-hidden lg:max-h-none" : ""
                  }`}
                >
                  {text}
                </div>
                {originalCollapsed && (
                  <div className="lg:hidden h-8 -mt-8 relative bg-gradient-to-t from-[#131320] to-transparent rounded-b-xl pointer-events-none" />
                )}
              </div>

              {/* Simplified */}
              <div className="lg:flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-accent uppercase tracking-wider">
                    Simplified
                  </h3>
                  <button
                    onClick={handleCopy}
                    className="text-xs text-zinc-500 hover:text-accent transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        Copied!
                      </>
                    ) : (
                      <>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <div className="p-4 rounded-xl bg-accent/5 border border-accent/20 text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap">
                  {result}
                </div>
              </div>
            </div>

            {/* Try Another Level */}
            <div className="mt-6">
              <p className="text-sm text-zinc-500 mb-3 text-center">
                Try another level with the same text
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {levels
                  .filter((l) => l.id !== level)
                  .map((l) => (
                    <button
                      key={l.id}
                      onClick={() => handleSimplify(l.id)}
                      disabled={loading}
                      className="px-4 py-2 rounded-lg bg-surface border border-border text-zinc-300 text-sm font-medium hover:bg-surface-hover hover:border-zinc-600 transition-all disabled:opacity-40 cursor-pointer"
                    >
                      {l.icon} {l.label}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-zinc-600">
        Built for{" "}
        <a
          href="https://vibe-board-sand.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent/70 hover:text-accent transition-colors"
        >
          VibeBoard
        </a>
      </footer>
    </div>
  );
}
