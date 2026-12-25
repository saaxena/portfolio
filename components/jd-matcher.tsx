"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Check, CheckCircle2, Copy, Download, FileText, Sparkles } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { analyzeJobDescription, SAMPLE_JDS } from "@/lib/jd-matcher";

export function JdMatcher() {
  const [jdText, setJdText] = useState(SAMPLE_JDS[0].text);
  const [activeSampleId, setActiveSampleId] = useState<string | null>(SAMPLE_JDS[0].id);
  const [copied, setCopied] = useState(false);

  const analysis = useMemo(() => analyzeJobDescription(jdText), [jdText]);

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(analysis.recruiterBrief);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadBrief = () => {
    const blob = new Blob([analysis.recruiterBrief], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "adarsh-mohan-role-fit-brief.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Ring math for clean score gauge
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (analysis.overallScore / 100) * circumference;

  const verdictTone =
    analysis.verdict === "Strong Match"
      ? "text-ok border-ok/30 bg-ok/10"
      : analysis.verdict === "High Potential"
        ? "text-accent border-accent/30 bg-accent-soft"
        : "text-warn border-warn/30 bg-warn/10";

  return (
    <section id="jd-matcher" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-20 md:px-8">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-index">02 / Recruiter Role-Fit Analyzer</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground md:text-5xl">
              Paste your job description.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute md:text-base">
              Deterministic skill extraction + TF-IDF semantic similarity against my actual shipped work. It surfaces
              linked proof points <em className="not-italic text-foreground">and</em> honest gaps — built so hiring
              managers can screen in 15 seconds.
            </p>
          </div>
          <span className="font-mono text-[11px] text-dim">Runs 100% locally · JD never leaves your browser</span>
        </div>
      </Reveal>

      <Reveal delay={0.05}>
        <div className="surface-panel mt-10 grid overflow-hidden rounded-3xl divide-y divide-line lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left: JD Input */}
          <div className="flex min-w-0 flex-col p-4 sm:p-5 md:p-7 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
                <FileText className="h-3.5 w-3.5 text-accent" />
                Job Description
              </span>
              <button
                type="button"
                onClick={() => {
                  setJdText("");
                  setActiveSampleId(null);
                }}
                className="min-h-[34px] px-2 font-mono text-[11px] text-dim transition hover:text-foreground"
              >
                Clear
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {SAMPLE_JDS.map((sample) => {
                const active = activeSampleId === sample.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setJdText(sample.text);
                      setActiveSampleId(sample.id);
                    }}
                    className={`min-h-[36px] rounded-full border px-3 py-1 text-[11px] transition sm:min-h-[28px] sm:px-2.5 ${
                      active
                        ? "border-accent/50 bg-accent-soft text-accent"
                        : "border-line text-mute hover:border-line-strong hover:text-foreground"
                    }`}
                  >
                    {sample.label}
                  </button>
                );
              })}
            </div>

            <textarea
              id="jd-input"
              value={jdText}
              onChange={(e) => {
                setJdText(e.target.value);
                setActiveSampleId(null);
              }}
              rows={9}
              placeholder="Paste any AI, ML, RAG, Backend, or Forward Deployed Engineer JD here..."
              className="slim-scroll mt-4 flex-1 resize-none rounded-2xl border border-line-strong bg-background p-3.5 font-mono text-base leading-6 text-foreground placeholder:text-dim focus:border-accent focus:outline-none sm:p-4 sm:text-xs"
            />

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyBrief}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-medium text-accent-fg transition hover:brightness-105"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Brief Copied" : "Copy 30s Brief"}
              </button>
              <button
                type="button"
                onClick={handleDownloadBrief}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-line-strong px-4 py-2.5 text-xs text-foreground transition hover:border-accent hover:text-accent"
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </button>
            </div>
          </div>

          {/* Right: Structured Fit Output */}
          <div className="flex min-w-0 flex-col gap-6 p-4 sm:p-5 md:p-7 lg:col-span-7">
            {/* Top score strip */}
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div className="flex items-center gap-5">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                  <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      fill="none"
                      stroke="var(--line-strong)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
                    <span className="font-display text-2xl font-semibold text-foreground">
                      {analysis.overallScore}
                    </span>
                    <span className="font-mono text-[9px] uppercase text-dim">fit %</span>
                  </div>
                </div>

                <div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${verdictTone}`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {analysis.verdict}
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-4 font-mono text-xs tabular-nums">
                    <div>
                      <span className="text-dim">Coverage </span>
                      <span className="text-foreground">{analysis.coverageScore}%</span>
                    </div>
                    <div>
                      <span className="text-dim">Semantic </span>
                      <span className="text-foreground">{analysis.semanticScore}%</span>
                    </div>
                    <div>
                      <span className="text-dim">Signals </span>
                      <span className="text-foreground">{analysis.detectedKeywordsCount}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Category breakdown */}
            <div className="grid gap-3 border-t border-line pt-5 sm:grid-cols-2">
              {analysis.categories.map((cat) => (
                <div key={cat.category} className="space-y-1.5">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-mute">{cat.category}</span>
                    <span className="text-foreground tabular-nums">
                      {cat.requested > 0 ? `${cat.matched}/${cat.requested}` : "—"}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                    <div
                      className="h-full rounded-full bg-accent transition-all duration-500"
                      style={{ width: `${cat.requested > 0 ? cat.pct : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Matched evidence pills */}
            <div className="border-t border-line pt-5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ok">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Matched Skills &amp; Evidence ({analysis.matchedSkills.length})
              </p>
              {analysis.matchedSkills.length > 0 ? (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {analysis.matchedSkills.slice(0, 8).map((skill) => (
                    <a
                      key={skill.label}
                      href={`#${skill.sectionId}`}
                      className="group rounded-xl border border-line bg-background/50 p-2.5 transition hover:border-accent/40"
                    >
                      <p className="flex items-center justify-between text-xs font-medium text-foreground">
                        <span>{skill.label}</span>
                        <span className="font-mono text-[9px] text-dim group-hover:text-accent">
                          #{skill.sectionId.split("-")[0]}
                        </span>
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[11px] text-mute">{skill.evidence}</p>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-dim">
                  Paste a technical job description to extract matching skills and verified project evidence.
                </p>
              )}
            </div>

            {/* Honest Gaps */}
            <div className="border-t border-line pt-4">
              <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-warn">
                <AlertCircle className="h-3.5 w-3.5" />
                Honest Gaps / Probe in Interview ({analysis.gaps.length})
              </p>
              {analysis.gaps.length > 0 ? (
                <div className="mt-2.5 space-y-2">
                  {analysis.gaps.map((gap) => (
                    <div
                      key={gap.label}
                      className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl border border-warn/20 bg-warn/[0.04] px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-foreground">{gap.label}</span>
                      <span className="text-[11px] text-mute">{gap.note}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-xs text-mute">
                  No major unaddressed stack gaps detected for the pasted text.
                </p>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
