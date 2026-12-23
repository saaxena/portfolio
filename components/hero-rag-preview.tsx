"use client";

import { useMemo, useState } from "react";
import { ArrowDownRight, CornerDownLeft, Sparkles } from "lucide-react";
import { runHybridRagQuery } from "@/lib/rag-engine";

const QUICK_PROMPTS = [
  "Rank 13 Radiology?",
  "1M RPS architecture?",
  "Why hire for RAG?",
];

export function HeroRagPreview({
  onOpenFullRag,
}: {
  onOpenFullRag: (query: string) => void;
}) {
  const [query, setQuery] = useState("Rank 13 Radiology?");
  const [draft, setDraft] = useState("");

  const res = useMemo(() => runHybridRagQuery(query, { alpha: 0.5, topK: 3, rrfK: 40 }), [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setQuery(draft.trim());
    setDraft("");
  };

  return (
    <div className="surface-panel relative overflow-hidden rounded-3xl p-5 md:p-6">
      <div className="flex items-center justify-between gap-2 border-b border-line pb-3.5">
        <div className="flex items-center gap-2 font-mono text-[11px] text-foreground">
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          <span>hybrid-rag.engine</span>
        </div>
        <span className="font-mono text-[10px] text-ok tabular-nums">
          {res.timingsMs.total.toFixed(2)} ms · local
        </span>
      </div>

      {/* Quick prompt selector */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((p) => {
          const active = query === p;
          return (
            <button
              key={p}
              type="button"
              onClick={() => setQuery(p)}
              className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition ${
                active
                  ? "border-accent/50 bg-accent-soft text-accent"
                  : "border-line text-mute hover:border-line-strong hover:text-foreground"
              }`}
            >
              {p}
            </button>
          );
        })}
      </div>

      {/* Compact inline answer */}
      <div className="mt-4 rounded-2xl border border-line bg-background/60 p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
          Query · <span className="text-foreground">{query}</span>
        </p>
        <p className="mt-2.5 text-sm leading-relaxed text-foreground/90">
          {res.answerSegments[0]?.text}
          <span className="ml-1.5 rounded bg-accent px-1 py-0.5 font-mono text-[9px] font-semibold text-accent-fg">
            1
          </span>
        </p>
      </div>

      {/* Mini live dual-retriever bars */}
      <div className="mt-4 space-y-2.5">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
          Top-3 RRF Fused Chunks
        </p>
        {res.results.map((item) => (
          <div
            key={item.chunk.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-line/80 bg-surface-2/40 px-3 py-2"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-foreground">
                <span className="mr-1.5 font-mono text-[10px] text-accent">#{item.finalRank}</span>
                {item.chunk.title}
              </p>
              <div className="mt-1.5 flex items-center gap-1.5">
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-300"
                    style={{ width: `${Math.max(12, Math.round(item.rerankScore * 100))}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="shrink-0 text-right font-mono text-[10px] tabular-nums">
              <p className="text-accent">{item.rerankScore.toFixed(2)}</p>
              <p className="text-dim">cos {item.vectorScore.toFixed(2)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick ask input */}
      <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Try asking anything..."
          aria-label="Ask the portfolio RAG preview"
          className="w-full rounded-xl border border-line-strong bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-dim focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Run quick RAG query"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-fg transition hover:brightness-105"
        >
          <CornerDownLeft className="h-3.5 w-3.5" />
        </button>
      </form>

      <button
        type="button"
        onClick={() => onOpenFullRag(query)}
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-line py-2 font-mono text-[11px] text-mute transition hover:border-accent/40 hover:text-accent"
      >
        Open full Retrieval Trace &amp; PCA Vector Map
        <ArrowDownRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
