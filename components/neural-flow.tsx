"use client";

import { useState } from "react";
import { Brain, Layers, Search, Sparkles } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { ARCHITECTURE_STAGES } from "@/lib/lab-data";

const STAGE_ICONS = [Layers, Search, Brain, Sparkles];

export function NeuralFlow() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = ARCHITECTURE_STAGES[activeIdx];

  return (
    <Reveal>
      <div id="architecture" className="surface-panel scroll-mt-24 overflow-hidden rounded-3xl p-6 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-index">Execution Pattern</p>
            <h3 className="mt-2 font-display text-2xl font-medium tracking-[-0.02em] text-foreground md:text-3xl">
              Production AI as deterministic layers
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mute">
              I don&apos;t ship brittle single-prompt demos. Every system is decomposed into observable stages with
              explicit retrieval, scoring, and code-verified output invariants.
            </p>
          </div>
          <span className="font-mono text-[11px] text-dim">Click any stage to inspect</span>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ARCHITECTURE_STAGES.map((stage, i) => {
            const Icon = STAGE_ICONS[i];
            const active = activeIdx === i;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveIdx(i)}
                className={`group rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-accent/50 bg-accent-soft/40"
                    : "border-line bg-background/50 hover:border-line-strong"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-mono text-[10px] ${active ? "text-accent" : "text-dim"}`}>
                    {stage.index}
                  </span>
                  <Icon className={`h-4 w-4 ${active ? "text-accent" : "text-mute"}`} />
                </div>
                <p className="mt-3 font-display text-lg font-medium text-foreground">{stage.label}</p>
                <p className="mt-0.5 text-xs text-mute">{stage.hint}</p>
                <p className={`mt-3 font-mono text-[10px] ${active ? "text-accent" : "text-dim"}`}>
                  {stage.metric}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-5 rounded-2xl border border-line bg-background/70 p-4 sm:p-5 md:grid-cols-12 md:items-center">
          <div className="min-w-0 md:col-span-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              Stage {current.index} · {current.label}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">{current.description}</p>
          </div>
          <div className="min-w-0 md:col-span-6">
            <pre className="slim-scroll overflow-x-auto rounded-xl border border-line bg-surface p-3.5 font-mono text-[11px] leading-6 text-foreground/90 sm:p-4 sm:text-xs">
              <code>{current.snippet}</code>
            </pre>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
