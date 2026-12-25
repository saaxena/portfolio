"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Database,
  Layers,
  Lock,
  Play,
  Search,
  Server,
  ShieldCheck,
  X,
} from "lucide-react";
import { Reveal } from "@/components/reveal";
import {
  DOC_INTEL_SAMPLE,
  dynamicChunkText,
  FAQ_KNOWLEDGE,
  RADIOLOGY_CASES,
} from "@/lib/lab-data";
import { cosineBetweenTexts } from "@/lib/rag-engine";
import { projects, type Project } from "@/lib/site";

function RadiologySimulator() {
  const [caseIdx, setCaseIdx] = useState(0);
  const [mode, setMode] = useState<"delta" | "naive">("delta");
  const current = RADIOLOGY_CASES[caseIdx];
  const output = mode === "delta" ? current.deltaPatch : current.naiveRewrite;
  const keys = Object.keys(current.template);

  const untouchedCount = keys.filter((k) => output[k] === current.template[k]).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {RADIOLOGY_CASES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCaseIdx(idx)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                caseIdx === idx
                  ? "border-accent/50 bg-accent-soft text-accent"
                  : "border-line text-mute hover:text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex w-full flex-wrap gap-1 rounded-xl border border-line bg-background p-1 font-mono text-[11px] sm:inline-flex sm:w-auto">
          <button
            type="button"
            onClick={() => setMode("naive")}
            className={`min-h-[38px] flex-1 rounded-lg px-2.5 py-1.5 text-center transition sm:min-h-0 sm:flex-none sm:py-1 ${
              mode === "naive" ? "bg-warn/15 text-warn" : "text-mute hover:text-foreground"
            }`}
          >
            Naive (RES {current.naiveRes})
          </button>
          <button
            type="button"
            onClick={() => setMode("delta")}
            className={`min-h-[38px] flex-1 rounded-lg px-2.5 py-1.5 text-center transition sm:min-h-0 sm:flex-none sm:py-1 ${
              mode === "delta" ? "bg-ok/15 text-ok" : "text-mute hover:text-foreground"
            }`}
          >
            Patched (RES {current.patchedRes})
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-background p-3.5">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
          Synthetic Sample Dictation (illustrating pipeline pattern)
        </p>
        <p className="mt-1.5 text-sm text-foreground">&ldquo;{current.dictation}&rdquo;</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
        <span className="inline-flex items-center gap-1.5 text-ok">
          <Lock className="h-3.5 w-3.5" />
          {untouchedCount}/{keys.length} fields byte-for-byte untouched
        </span>
        <span className={mode === "delta" ? "text-ok" : "text-warn"}>
          {mode === "delta" ? "−68% lower edit error pattern" : "Unrequested paraphrasing drift detected"}
        </span>
      </div>

      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-background">
        {keys.map((key) => {
          const changed = output[key] !== current.template[key];
          return (
            <div key={key} className="grid gap-2 px-4 py-3 text-xs sm:grid-cols-12 sm:items-start">
              <div className="flex items-center gap-2 font-mono sm:col-span-3">
                <span className="text-foreground">{key}</span>
                {changed ? (
                  <span className="rounded bg-warn/15 px-1.5 py-0.5 text-[9px] text-warn">
                    {mode === "delta" ? "PATCHED" : "REWRITTEN"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 rounded bg-ok/10 px-1.5 py-0.5 text-[9px] text-ok">
                    <Check className="h-2.5 w-2.5" />
                    EXACT
                  </span>
                )}
              </div>
              <p className={`leading-relaxed sm:col-span-9 ${changed ? "text-foreground" : "text-mute"}`}>
                {output[key]}
              </p>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-mute">{current.note}</p>
    </div>
  );
}

const GOPULSE_PROFILES = [
  {
    id: "static",
    label: "/api/static",
    note: "Pre-serialized []byte baseline",
    nsPerOp: 159.2,
    bytesPerOp: 0,
    allocsPerOp: 0,
    respBytes: 559,
    httpFactor: 0.06,
  },
  {
    id: "dynamic-pooled",
    label: "/api/dynamic (pooled)",
    note: "sync.Pool zero-reflection JSON (5.8× faster)",
    nsPerOp: 245.6,
    bytesPerOp: 0,
    allocsPerOp: 0,
    respBytes: 286,
    httpFactor: 0.08,
  },
  {
    id: "dynamic-naive",
    label: "/api/dynamic (naive)",
    note: "encoding/json.Marshal reflection baseline",
    nsPerOp: 1415.0,
    bytesPerOp: 960,
    allocsPerOp: 13,
    respBytes: 286,
    httpFactor: 0.08,
  },
  {
    id: "lookup-sharded",
    label: "/api/lookup (64-shard)",
    note: "25% writes across 64 RWMutex shards (3.0× faster)",
    nsPerOp: 226.4,
    bytesPerOp: 0,
    allocsPerOp: 0,
    respBytes: 168,
    httpFactor: 0.06,
  },
  {
    id: "lookup-rwmutex",
    label: "/api/lookup (RWMutex)",
    note: "25% writes on single global lock",
    nsPerOp: 688.5,
    bytesPerOp: 0,
    allocsPerOp: 0,
    respBytes: 168,
    httpFactor: 0.06,
  },
] as const;

function GoPulseSimulator() {
  const [profileId, setProfileId] = useState<(typeof GOPULSE_PROFILES)[number]["id"]>("static");
  const [targetRps, setTargetRps] = useState(1_000_000);
  const [keepAlivePct, setKeepAlivePct] = useState(92);
  const [cdnPct, setCdnPct] = useState(0);

  const prof = GOPULSE_PROFILES.find((p) => p.id === profileId) ?? GOPULSE_PROFILES[0];
  const inProcOpsPerSec = 1e9 / prof.nsPerOp; // Go RunParallel ns/op is aggregate wall time across all 4 cores
  const estHostHttpRps = Math.max(100, inProcOpsPerSec * prof.httpFactor);
  const tlsNewFrac = 1 - keepAlivePct / 100;
  const originRps = targetRps * (1 - cdnPct / 100);
  // Scale 4-vCPU host estimate to c7i.2xlarge (8 vCPU, 0.92 efficiency) with TLS handshake penalty
  const ec2NodeCap = estHostHttpRps * (8 / 4) * 0.92 * (1 / (1 + tlsNewFrac * 2.8));
  const wireBytes = prof.respBytes + 260;
  const egressGbps = (targetRps * wireBytes * 8) / 1e9;
  const originGbps = (originRps * wireBytes * 8) / 1e9;
  const estPpsM = (originRps * (2 + tlsNewFrac * 4)) / 1e6;
  const nodes = Math.max(1, Math.ceil(originRps / ec2NodeCap), Math.ceil(originGbps / (12.5 * 0.75)), Math.ceil(estPpsM / (1.25 * 0.8)));
  const egressDayUsd = ((egressGbps * 3600) / 8) * 0.09 * 24;
  const portLimitHit = targetRps * tlsNewFrac > 25_000;
  const ppsLimitHit = (targetRps * (2 + tlsNewFrac * 4)) / 1e6 > 1.25 * 0.8;

  const cards = [
    { icon: Layers, label: "Measured Handler", detail: `${prof.nsPerOp} ns/op · ${prof.allocsPerOp} allocs`, stat: `${Math.round(inProcOpsPerSec / 1000).toLocaleString()}K ops/s` },
    { icon: Server, label: "c7i.2xlarge Fleet", detail: `${Math.round(ec2NodeCap / 1000).toLocaleString()}K est. HTTP/node`, stat: `${nodes} node${nodes > 1 ? "s" : ""}` },
    { icon: ShieldCheck, label: "Origin Egress", detail: `${estPpsM.toFixed(2)}M origin PPS`, stat: `${egressGbps.toFixed(2)} Gbps` },
    { icon: Database, label: "Est. Egress Cost", detail: "AWS internet egress (~$0.09/GB)", stat: `$${Math.round(egressDayUsd).toLocaleString()}/day` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {GOPULSE_PROFILES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setProfileId(p.id)}
            className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
              profileId === p.id
                ? "border-accent/50 bg-accent-soft text-accent"
                : "border-line text-mute hover:text-foreground"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-mute">
        {prof.note} — {prof.bytesPerOp} B/op, {prof.allocsPerOp} allocs/op measured via <code className="text-foreground">go test -benchmem</code> on 4-vCPU Xeon (Go 1.24).
      </p>

      <div className="grid gap-4 rounded-2xl border border-line bg-background p-4 sm:grid-cols-3">
        <div>
          <div className="mb-1.5 flex justify-between font-mono text-[11px]">
            <span className="text-mute">Target RPS</span>
            <span className="text-accent tabular-nums">{targetRps.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={10000}
            max={1_000_000}
            step={10000}
            value={targetRps}
            onChange={(e) => setTargetRps(Number(e.target.value))}
            aria-label="Target RPS"
            className="precision-slider w-full"
          />
        </div>
        <div>
          <div className="mb-1.5 flex justify-between font-mono text-[11px]">
            <span className="text-mute">Keep-Alive Reuse</span>
            <span className="text-foreground tabular-nums">{keepAlivePct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={99}
            step={1}
            value={keepAlivePct}
            onChange={(e) => setKeepAlivePct(Number(e.target.value))}
            aria-label="Keep-Alive reuse percent"
            className="precision-slider w-full"
          />
        </div>
        <div>
          <div className="mb-1.5 flex justify-between font-mono text-[11px]">
            <span className="text-mute">CDN Edge Offload</span>
            <span className="text-foreground tabular-nums">{cdnPct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={95}
            step={5}
            value={cdnPct}
            onChange={(e) => setCdnPct(Number(e.target.value))}
            aria-label="CDN offload percent"
            className="precision-slider w-full"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map((node, i) => {
          const Icon = node.icon;
          const warn = (i === 2 && ppsLimitHit) || (i === 3 && egressDayUsd > 1000);
          return (
            <div
              key={node.label}
              className={`rounded-2xl border p-4 ${
                warn ? "border-warn/40 bg-warn/[0.04]" : "border-line bg-background"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className={`h-4 w-4 ${warn ? "text-warn" : "text-accent"}`} />
                <span className="font-mono text-[10px] text-dim">0{i + 1}</span>
              </div>
              <p className="mt-2.5 text-sm font-medium text-foreground">{node.label}</p>
              <p className="text-[11px] text-mute">{node.detail}</p>
              <p className={`mt-2.5 font-mono text-sm tabular-nums ${warn ? "text-warn" : "text-accent"}`}>
                {node.stat}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-2/40 px-4 py-3 font-mono text-[11px] tabular-nums">
        <span>
          Single-box ports: <strong className={portLimitHit ? "text-warn" : "text-ok"}>{portLimitHit ? "EXCEEDED" : "OK"}</strong>
        </span>
        <span>
          Single-box ENA PPS: <strong className={ppsLimitHit ? "text-warn" : "text-ok"}>{ppsLimitHit ? "EXCEEDED" : "OK"}</strong>
        </span>
        <span className="text-dim">Calibrated model · Go 1.24 stdlib</span>
      </div>
    </div>
  );
}

function ChunkingSimulator() {
  const [chunkSize, setChunkSize] = useState(44);
  const [overlap, setOverlap] = useState(10);

  const chunks = useMemo(
    () => dynamicChunkText(DOC_INTEL_SAMPLE, chunkSize, Math.min(overlap, Math.floor(chunkSize * 0.45))),
    [chunkSize, overlap]
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 rounded-2xl border border-line bg-background p-4 sm:grid-cols-2">
        <div>
          <div className="mb-1.5 flex justify-between font-mono text-[11px]">
            <span className="text-mute">Chunk Window</span>
            <span className="text-accent tabular-nums">{chunkSize} words</span>
          </div>
          <input
            type="range"
            min={24}
            max={72}
            step={4}
            value={chunkSize}
            onChange={(e) => setChunkSize(Number(e.target.value))}
            className="precision-slider w-full"
          />
        </div>
        <div>
          <div className="mb-1.5 flex justify-between font-mono text-[11px]">
            <span className="text-mute">Sliding Overlap</span>
            <span className="text-foreground tabular-nums">{overlap} words</span>
          </div>
          <input
            type="range"
            min={0}
            max={20}
            step={2}
            value={overlap}
            onChange={(e) => setOverlap(Number(e.target.value))}
            className="precision-slider w-full"
          />
        </div>
      </div>

      <p className="font-mono text-[11px] text-dim tabular-nums">
        Live output: {chunks.length} chunks generated from sample SLA contract text
      </p>

      <div className="slim-scroll max-h-72 space-y-2.5 overflow-y-auto pr-1">
        {chunks.map((chunk) => (
          <div key={chunk.id} className="rounded-2xl border border-line bg-background p-3.5">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] tabular-nums">
              <span className="text-accent">chunk_{String(chunk.id).padStart(2, "0")}</span>
              <span className="text-dim">
                ~{chunk.tokens} tokens
                {chunk.overlapWithPrev > 0 ? ` · ${chunk.overlapWithPrev}w overlap` : ""}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-mute">{chunk.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function FaqSemanticSimulator() {
  const [question, setQuestion] = useState("How do I swap an old webhook key safely?");
  const scored = useMemo(() => {
    const qLowerWords = question.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
    return FAQ_KNOWLEDGE.map((faq) => {
      const semantic = cosineBetweenTexts(question, `${faq.q} ${faq.a}`);
      const keywordHits = qLowerWords.filter((w) => faq.q.toLowerCase().includes(w)).length;
      const keywordScore = qLowerWords.length ? keywordHits / qLowerWords.length : 0;
      return { ...faq, semantic, keywordScore };
    }).sort((a, b) => b.semantic - a.semantic);
  }, [question]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dim" />
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Type a paraphrased question..."
          className="w-full rounded-xl border border-line-strong bg-background py-2.5 pl-10 pr-4 text-sm text-foreground focus:border-accent focus:outline-none"
        />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {[
          "How do I swap an old webhook key safely?",
          "Can maintainers review bot drafts before posting?",
          "Does it only do literal string lookup?",
        ].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setQuestion(p)}
            className="rounded-full border border-line px-2.5 py-1 text-[11px] text-mute transition hover:border-accent/40 hover:text-foreground"
          >
            {p}
          </button>
        ))}
      </div>
      <div className="space-y-2.5">
        {scored.map((item, i) => (
          <div
            key={item.q}
            className={`rounded-2xl border p-3.5 ${
              i === 0 ? "border-accent/40 bg-accent-soft/30" : "border-line bg-background"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-sm font-medium text-foreground">{item.q}</p>
              <div className="flex gap-3 font-mono text-[10px] tabular-nums">
                <span className="text-dim">kw {(item.keywordScore * 100).toFixed(0)}%</span>
                <span className="text-accent">vec {item.semantic.toFixed(2)}</span>
              </div>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-mute">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const LAB_META: Record<string, { label: string; subtitle: string }> = {
  "radiology-report-generation": {
    label: "Run Template-Patch Lab",
    subtitle: "Interactive diff · byte-for-byte delta editing vs naive full rewrite",
  },
  "gopulse-go-api": {
    label: "Run GoPulse Benchmark Lab",
    subtitle: "Interactive Go 1.24 benchmark profiles & live-calibrated 1M RPS AWS fleet estimator",
  },
  "document-intelligence": {
    label: "Test Live Chunker",
    subtitle: "Real sliding-window chunker with adjustable size & overlap",
  },
  "faq-detect": {
    label: "Compare Keyword vs Vector",
    subtitle: "Live cosine similarity vs literal keyword scoring",
  },
};

export function ProjectsSection() {
  const [openProject, setOpenProject] = useState<Project | null>(null);

  useEffect(() => {
    if (!openProject) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [openProject]);

  return (
    <section id="projects" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-20 md:px-8">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-index">04 / Selected Systems</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground md:text-5xl">
              AI &amp; backend case studies
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute md:text-base">
              Every card opens an interactive engineering sandbox demonstrating the exact mechanism behind the result.
            </p>
          </div>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {projects.map((project, i) => {
          const lab = LAB_META[project.slug];
          return (
            <Reveal key={project.slug} delay={i * 0.05}>
              <article
                id={project.slug}
                className="surface-panel group flex h-full flex-col justify-between rounded-3xl p-6 transition hover:border-line-strong md:p-7"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="rounded-full border border-accent/30 bg-accent-soft px-3 py-1 font-mono text-[11px] font-medium text-accent tabular-nums">
                      {project.metric}
                    </span>
                    <span className="font-mono text-xs text-dim">{project.year}</span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-medium tracking-[-0.02em] text-foreground">
                    {project.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-mute">{project.summary}</p>

                  <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm text-foreground/85">
                    {project.points.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {project.stack.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-line bg-background/60 px-2 py-0.5 font-mono text-[10px] text-mute"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                  <button
                    type="button"
                    onClick={() => setOpenProject(project)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-foreground px-4 py-2 text-xs font-medium text-background transition hover:bg-accent hover:text-accent-fg sm:min-h-[36px]"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    {lab?.label ?? "Inspect System"}
                  </button>

                  {project.href ? (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1 font-mono text-xs text-accent transition hover:underline"
                    >
                      {project.href.includes("github.com/") ? "View source" : "Open live"} <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="font-mono text-[11px] text-dim">Interactive lab ready</span>
                  )}
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>

      {/* Case Study Interactive Modal with sticky header for mobile */}
      <AnimatePresence>
        {openProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={() => setOpenProject(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-line-strong bg-surface shadow-2xl sm:max-h-[88vh] sm:rounded-3xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="lab-modal-title"
            >
              {/* Sticky header keeps Close button always reachable while scrolling diffs */}
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line bg-surface px-5 py-4 sm:px-7 sm:py-5">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent sm:text-[11px]">
                    Interactive Lab · {openProject.metric}
                  </p>
                  <h3 id="lab-modal-title" className="mt-1 font-display text-lg font-semibold leading-snug text-foreground sm:text-2xl">
                    {openProject.title}
                  </h3>
                  <p className="mt-1 text-xs text-mute">
                    {LAB_META[openProject.slug]?.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenProject(null)}
                  aria-label="Close lab modal"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-background/60 text-foreground transition hover:border-line-strong hover:text-accent"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="slim-scroll flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
                {openProject.slug === "radiology-report-generation" && <RadiologySimulator />}
                {openProject.slug === "gopulse-go-api" && <GoPulseSimulator />}
                {openProject.slug === "document-intelligence" && <ChunkingSimulator />}
                {openProject.slug === "faq-detect" && <FaqSemanticSimulator />}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {openProject.stack.map((item) => (
                      <span key={item} className="rounded border border-line px-2 py-0.5 font-mono text-[10px] text-dim">
                        {item}
                      </span>
                    ))}
                  </div>
                  {openProject.href && (
                    <a
                      href={openProject.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1 text-xs font-medium text-accent hover:underline"
                    >
                      {openProject.href.includes("github.com/") ? "View source on GitHub" : "Open live app"} <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
