"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  RotateCcw,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Reveal } from "@/components/reveal";
import { VectorSpace } from "@/components/vector-space";
import { runHybridRagQuery, type RagQueryResult } from "@/lib/rag-engine";

const PRESET_QUERIES = [
  "Why hire Adarsh for a GenAI / RAG role?",
  "How does the Rank 13 Radiology pipeline avoid hallucinations?",
  "Explain the GoPulse Go API benchmarks and 1M RPS simulator",
  "Compare his LLM, vector database, and backend stack",
  "What measurable impact did he ship?",
];

function highlightTerms(text: string, terms: string[]) {
  if (!terms.length) return text;
  const escaped = Array.from(new Set(terms.filter((t) => t.length >= 2)))
    .sort((a, b) => b.length - a.length)
    .slice(0, 10)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!escaped.length) return text;
  const splitRegex = new RegExp(`(${escaped.join("|")})`, "gi");
  const testRegex = new RegExp(`^(?:${escaped.join("|")})$`, "i");
  const parts = text.split(splitRegex);
  return parts.map((part, i) =>
    testRegex.test(part) ? (
      <mark key={i} className="rounded bg-accent-soft px-1 font-medium text-foreground ring-1 ring-accent/40">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export function RagStudio({
  externalQuery,
}: {
  externalQuery?: { text: string; nonce: number } | null;
}) {
  const [input, setInput] = useState(PRESET_QUERIES[0]);
  const [activeQuery, setActiveQuery] = useState(PRESET_QUERIES[0]);
  const [alpha, setAlpha] = useState(0.5); // 0 = BM25, 1 = Vector
  const [topK, setTopK] = useState(4);
  const [rrfK, setRrfK] = useState(40);
  const [activeCitation, setActiveCitation] = useState<number | null>(1);
  const [activeChunkId, setActiveChunkId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"citations" | "vector">("citations");
  const [showTrace, setShowTrace] = useState(true);
  const [streamProgress, setStreamProgress] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (externalQuery && externalQuery.text) {
      setInput(externalQuery.text);
      setActiveQuery(externalQuery.text);
      setStreamProgress(0);
    }
  }, [externalQuery]);

  const result: RagQueryResult = useMemo(
    () => runHybridRagQuery(activeQuery, { alpha, topK, rrfK }),
    [activeQuery, alpha, topK, rrfK]
  );

  // Subtle fast token-by-token reveal whenever the query changes
  const totalWords = useMemo(
    () => result.answerSegments.reduce((sum, s) => sum + s.text.split(" ").length, 0),
    [result]
  );

  useEffect(() => {
    if (streamProgress >= 1) return;
    const start = performance.now();
    const duration = Math.min(720, Math.max(260, totalWords * 8));
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setStreamProgress(p);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [streamProgress, totalWords, activeQuery]);

  useEffect(() => {
    if (result.citations[0]) {
      setActiveCitation(1);
      setActiveChunkId(result.citations[0].chunkId);
    }
  }, [activeQuery, result.citations]);

  const submitQuery = (q: string) => {
    const cleaned = q.trim();
    if (!cleaned) return;
    setInput(cleaned);
    setActiveQuery(cleaned);
    setStreamProgress(0);
  };

  // Compute streamed slice per segment
  let wordBudget = Math.ceil(totalWords * streamProgress);
  const selectedCitation =
    result.citations.find((c) => c.index === activeCitation) ?? result.citations[0] ?? null;

  const modeLabel = alpha <= 0.25 ? "Lexical (BM25)" : alpha >= 0.75 ? "Semantic (Vector)" : "Hybrid (RRF)";

  return (
    <section id="rag" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-20 md:px-8">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-index">01 / Live Hybrid RAG Engine</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground md:text-5xl">
              Ask my portfolio. Inspect every score.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute md:text-base">
              Not a canned chatbot or black-box API wrapper. A real zero-key hybrid retrieval engine running in your
              browser — BM25 lexical scoring, TF-IDF n-gram vector cosine similarity, Reciprocal Rank Fusion, and
              cross-encoder-style reranking with live 2D PCA projection.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-[11px] text-mute tabular-nums">
            <Activity className="h-3.5 w-3.5 text-ok" />
            <span>{result.timingsMs.total.toFixed(2)} ms</span>
            <span className="text-dim">·</span>
            <span>{result.allScored.length} chunks</span>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.05}>
        <div className="surface-panel mt-10 overflow-hidden rounded-3xl">
          {/* Query bar */}
          <div className="border-b border-line p-4 md:p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitQuery(input);
              }}
              className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center"
            >
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-dim" />
                <input
                  ref={inputRef}
                  id="rag-query-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about RAG, Radiology, GoPulse Go API, stack..."
                  className="w-full min-w-0 rounded-2xl border border-line-strong bg-background py-3 pl-11 pr-4 text-base text-foreground placeholder:text-dim focus:border-accent focus:outline-none sm:text-sm"
                />
              </div>
              <button
                type="submit"
                id="rag-submit-btn"
                className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-accent px-5 py-3 text-sm font-medium text-accent-fg transition hover:brightness-105"
              >
                <Sparkles className="h-4 w-4" />
                Retrieve
              </button>
            </form>

            {/* Prompt chips */}
            <div className="mt-3 flex flex-wrap gap-2">
              {PRESET_QUERIES.map((prompt) => {
                const isActive = activeQuery === prompt;
                return (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => submitQuery(prompt)}
                    className={`rounded-full border px-3 py-1.5 text-left text-xs transition ${
                      isActive
                        ? "border-accent/50 bg-accent-soft text-accent"
                        : "border-line text-mute hover:border-line-strong hover:text-foreground"
                    }`}
                  >
                    {prompt}
                  </button>
                );
              })}
            </div>

            {/* Interactive retrieval tuning controls */}
            <div className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-3">
              <div>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                  <span className="text-mute">Fusion Weight</span>
                  <span className="text-accent tabular-nums">
                    {modeLabel} ({Math.round((1 - alpha) * 100)}/{Math.round(alpha * 100)})
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={alpha}
                  onChange={(e) => setAlpha(Number(e.target.value))}
                  aria-label="Hybrid fusion weight between BM25 and Vector"
                  className="precision-slider w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-dim">
                  <span>BM25 Lexical</span>
                  <span>Vector Cosine</span>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                  <span className="text-mute">Top-K Retrieved</span>
                  <span className="text-foreground tabular-nums">K = {topK}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={6}
                  step={1}
                  value={topK}
                  onChange={(e) => setTopK(Number(e.target.value))}
                  aria-label="Top K retrieved chunks"
                  className="precision-slider w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-dim">
                  <span>2 focused</span>
                  <span>6 broad</span>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                  <span className="text-mute">RRF Constant (k)</span>
                  <span className="text-foreground tabular-nums">k = {rrfK}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={rrfK}
                  onChange={(e) => setRrfK(Number(e.target.value))}
                  aria-label="Reciprocal Rank Fusion constant k"
                  className="precision-slider w-full"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-dim">
                  <span>Peak rank bias</span>
                  <span>Smooth rank blend</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main split workspace: Grounded Answer (left) | Citations / PCA Vector Map (right) */}
          <div className="grid divide-y divide-line lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left column: Synthesized grounded response */}
            <div className="flex min-w-0 flex-col justify-between p-4 sm:p-5 md:p-7 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
                    <Cpu className="h-3.5 w-3.5" />
                    <span>Grounded Synthesis</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ok tabular-nums">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{Math.round(result.groundingScore * 100)}% grounded</span>
                  </div>
                </div>

                <h3 className="mt-4 font-display text-xl font-medium tracking-[-0.02em] text-foreground md:text-2xl">
                  {result.headline}
                </h3>

                <div className="mt-4 space-y-3.5 text-sm leading-7 text-foreground/90 md:text-[15px]">
                  {result.answerSegments.map((seg, idx) => {
                    const words = seg.text.split(" ");
                    if (wordBudget <= 0) return null;
                    const take = Math.min(words.length, wordBudget);
                    wordBudget -= take;
                    const visible = words.slice(0, take).join(" ");
                    const doneSeg = take === words.length;
                    return (
                      <p key={`${idx}-${activeQuery}`}>
                        {visible}
                        {!doneSeg && (
                          <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-cursorBlink bg-accent align-middle" />
                        )}
                        {doneSeg &&
                          seg.citations.map((num) => {
                            const isSelected = activeCitation === num;
                            return (
                              <button
                                key={num}
                                type="button"
                                onClick={() => {
                                  setActiveCitation(num);
                                  const match = result.citations.find((c) => c.index === num);
                                  if (match) setActiveChunkId(match.chunkId);
                                  setViewMode("citations");
                                }}
                                className={`ml-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded px-1 font-mono text-[10px] font-medium align-baseline transition ${
                                  isSelected
                                    ? "bg-accent text-accent-fg"
                                    : "border border-line-strong bg-surface-2 text-accent hover:border-accent"
                                }`}
                                title={`Inspect source [${num}]`}
                              >
                                {num}
                              </button>
                            );
                          })}
                      </p>
                    );
                  })}
                </div>
              </div>

              {/* Pipeline meta summary */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-dim">
                  <span className="rounded border border-line px-2 py-0.5 text-mute">
                    intent: {result.intent}
                  </span>
                  <span>
                    tokens: <span className="text-foreground">{result.tokens.length}</span>
                  </span>
                  {result.expandedTerms.length > 0 && (
                    <span>
                      +expanded: <span className="text-accent">{result.expandedTerms.slice(0, 4).join(", ")}</span>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAlpha(0.5);
                    setTopK(4);
                    setRrfK(40);
                    setStreamProgress(0);
                  }}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-mute transition hover:text-foreground"
                >
                  <RotateCcw className="h-3 w-3" />
                  Replay
                </button>
              </div>
            </div>

            {/* Right column: Switch between Cited Sources & Live 2D PCA Vector Space */}
            <div className="flex min-w-0 flex-col p-4 sm:p-5 md:p-7 lg:col-span-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex w-full rounded-xl border border-line bg-background p-1 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setViewMode("citations")}
                    className={`min-h-[38px] flex-1 rounded-lg px-3 py-1.5 font-mono text-[11px] transition sm:min-h-0 sm:flex-none ${
                      viewMode === "citations"
                        ? "bg-surface-2 text-foreground"
                        : "text-mute hover:text-foreground"
                    }`}
                  >
                    Citations ({result.citations.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("vector")}
                    className={`min-h-[38px] flex-1 rounded-lg px-3 py-1.5 font-mono text-[11px] transition sm:min-h-0 sm:flex-none ${
                      viewMode === "vector"
                        ? "bg-surface-2 text-foreground"
                        : "text-mute hover:text-foreground"
                    }`}
                  >
                    PCA Vector Space
                  </button>
                </div>
                <span className="hidden font-mono text-[11px] text-dim sm:inline">
                  Zero-hallucination extractive mode
                </span>
              </div>

              {viewMode === "citations" ? (
                <div className="flex flex-1 flex-col gap-2.5">
                  {result.citations.map((cite) => {
                    const isSelected = selectedCitation?.index === cite.index;
                    const traceItem = result.results.find((r) => r.chunk.id === cite.chunkId);
                    return (
                      <div
                        key={cite.chunkId}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          setActiveCitation(cite.index);
                          setActiveChunkId(cite.chunkId);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setActiveCitation(cite.index);
                            setActiveChunkId(cite.chunkId);
                          }
                        }}
                        className={`cursor-pointer rounded-2xl border p-3.5 transition ${
                          isSelected
                            ? "border-accent/50 bg-accent-soft/40"
                            : "border-line bg-background/50 hover:border-line-strong"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded font-mono text-[10px] font-medium ${
                                isSelected ? "bg-accent text-accent-fg" : "bg-surface-2 text-foreground"
                              }`}
                            >
                              {cite.index}
                            </span>
                            <div>
                              <p className="text-sm font-medium text-foreground">{cite.title}</p>
                              <p className="font-mono text-[10px] text-dim">{cite.sourceLabel}</p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums">
                            {traceItem && traceItem.rankDelta > 0 && (
                              <span
                                className="inline-flex items-center gap-0.5 rounded bg-ok/10 px-1.5 py-0.5 text-[10px] text-ok"
                                title="Promoted by hybrid RRF + reranking vs BM25 alone"
                              >
                                <TrendingUp className="h-2.5 w-2.5" />+{traceItem.rankDelta}
                              </span>
                            )}
                            <span className="text-accent">{cite.score.toFixed(2)}</span>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="mt-3 border-t border-line/80 pt-3">
                            <p className="text-xs leading-relaxed text-mute">
                              {highlightTerms(cite.snippet, [...result.tokens, ...result.expandedTerms.slice(0, 3)])}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-dim tabular-nums">
                              <div className="flex gap-3">
                                <span>BM25 {cite.bm25Score.toFixed(2)}</span>
                                <span>COS {cite.vectorScore.toFixed(3)}</span>
                                {traceItem && <span>RRF {traceItem.rrfScore.toFixed(4)}</span>}
                              </div>
                              <div className="flex items-center gap-3">
                                <a
                                  href={`#${cite.sectionId}`}
                                  className="inline-flex items-center gap-1 text-foreground hover:text-accent"
                                >
                                  Jump <ArrowRight className="h-3 w-3" />
                                </a>
                                {cite.url && (
                                  <a
                                    href={cite.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-0.5 text-accent hover:underline"
                                  >
                                    Live <ArrowUpRight className="h-3 w-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <VectorSpace
                  ragResult={result}
                  activeChunkId={activeChunkId}
                  onSelectChunk={(id) => {
                    setActiveChunkId(id);
                    const matched = result.citations.find((c) => c.chunkId === id);
                    if (matched) setActiveCitation(matched.index);
                  }}
                />
              )}
            </div>
          </div>

          {/* Expandable Live Retrieval Trace X-Ray */}
          <div className="border-t border-line bg-background/40">
            <button
              type="button"
              onClick={() => setShowTrace((v) => !v)}
              className="flex w-full items-center justify-between px-5 py-3.5 text-left font-mono text-[11px] text-mute transition hover:text-foreground md:px-7"
            >
              <span className="flex items-center gap-2 uppercase tracking-[0.14em]">
                Retrieval Trace X-Ray · 4 Stages
                <span className="hidden text-dim sm:inline">
                  (BM25 {result.timingsMs.bm25}ms · Vector {result.timingsMs.vector}ms · RRF {result.timingsMs.fusion}ms · Rerank {result.timingsMs.rerank}ms)
                </span>
              </span>
              {showTrace ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showTrace && (
              <div className="border-t border-line px-4 py-4 sm:px-5 md:px-7">
                {/* Mobile stacked trace cards — zero horizontal scroll */}
                <div className="space-y-2.5 md:hidden">
                  {result.results.map((item) => (
                    <button
                      key={`mob-${item.chunk.id}`}
                      type="button"
                      onClick={() => {
                        setActiveCitation(item.finalRank);
                        setActiveChunkId(item.chunk.id);
                        setViewMode("citations");
                      }}
                      className="block w-full rounded-2xl border border-line bg-surface p-3.5 text-left transition active:border-accent/50"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
                            <span className="font-semibold text-accent">#{item.finalRank}</span>
                            {item.rankDelta !== 0 && (
                              <span className={item.rankDelta > 0 ? "text-ok" : "text-dim"}>
                                {item.rankDelta > 0 ? `↑${item.rankDelta}` : `↓${Math.abs(item.rankDelta)}`}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs font-medium text-foreground">{item.chunk.title}</p>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-semibold text-accent tabular-nums">
                          {item.rerankScore.toFixed(3)}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-3 font-mono text-[10px] tabular-nums">
                        <div>
                          <div className="mb-1 flex justify-between text-mute">
                            <span>BM25</span>
                            <span>{item.bm25Score.toFixed(2)} (#{item.bm25Rank})</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                            <div
                              className="h-full rounded-full bg-warn"
                              style={{ width: `${Math.max(4, Math.round(item.bm25Norm * 100))}%` }}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between text-mute">
                            <span>Cosine</span>
                            <span>{item.vectorScore.toFixed(3)} (#{item.vectorRank})</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                            <div
                              className="h-full rounded-full bg-info"
                              style={{ width: `${Math.max(4, Math.round(item.vectorNorm * 100))}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <p className="mt-2 font-mono text-[10px] text-dim tabular-nums">
                        RRF {item.rrfScore.toFixed(4)}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Desktop 6-column table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[620px] text-left font-mono text-[11px] tabular-nums">
                    <thead>
                      <tr className="border-b border-line text-dim">
                        <th className="pb-2 pr-4 font-normal">Final</th>
                        <th className="pb-2 pr-4 font-normal">Chunk</th>
                        <th className="pb-2 pr-4 font-normal">BM25 (Rank)</th>
                        <th className="pb-2 pr-4 font-normal">Cosine (Rank)</th>
                        <th className="pb-2 pr-4 font-normal">RRF Score</th>
                        <th className="pb-2 font-normal text-right">Reranked</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/60">
                      {result.results.map((item) => (
                        <tr
                          key={item.chunk.id}
                          className="cursor-pointer transition hover:bg-foreground/[0.03]"
                          onClick={() => {
                            setActiveCitation(item.finalRank);
                            setActiveChunkId(item.chunk.id);
                            setViewMode("citations");
                          }}
                        >
                          <td className="py-2.5 pr-4">
                            <span className="text-accent">#{item.finalRank}</span>
                            {item.rankDelta !== 0 && (
                              <span
                                className={`ml-1.5 text-[10px] ${
                                  item.rankDelta > 0 ? "text-ok" : "text-dim"
                                }`}
                              >
                                {item.rankDelta > 0 ? `↑${item.rankDelta}` : `↓${Math.abs(item.rankDelta)}`}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 pr-4 font-sans text-xs text-foreground">
                            {item.chunk.title}
                          </td>
                          <td className="py-2.5 pr-4">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-2">
                                <div
                                  className="h-full rounded-full bg-warn"
                                  style={{ width: `${Math.max(4, Math.round(item.bm25Norm * 100))}%` }}
                                />
                              </div>
                              <span className="text-mute">
                                {item.bm25Score.toFixed(2)} (#{item.bm25Rank})
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 pr-4">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-2">
                                <div
                                  className="h-full rounded-full bg-info"
                                  style={{ width: `${Math.max(4, Math.round(item.vectorNorm * 100))}%` }}
                                />
                              </div>
                              <span className="text-mute">
                                {item.vectorScore.toFixed(3)} (#{item.vectorRank})
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 pr-4 text-mute">{item.rrfScore.toFixed(4)}</td>
                          <td className="py-2.5 text-right font-semibold text-accent">
                            {item.rerankScore.toFixed(3)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
