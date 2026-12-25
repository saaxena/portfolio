"use client";

import { useState } from "react";
import { Reveal } from "@/components/reveal";
import { skillGroups } from "@/lib/site";

export function BentoSkills() {
  const [selected, setSelected] = useState<string>("All");
  const visible = selected === "All" ? skillGroups : skillGroups.filter((g) => g.label === selected);

  return (
    <section id="skills" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-20 md:px-8">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-index">06 / Technical Stack</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground md:text-5xl">
              Skills &amp; capabilities
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["All", ...skillGroups.map((g) => g.label)].map((label) => {
              const active = selected === label;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSelected(label)}
                  className={`min-h-[36px] rounded-full border px-3 py-1 font-mono text-[11px] transition sm:min-h-[30px] ${
                    active
                      ? "border-accent/50 bg-accent-soft text-accent"
                      : "border-line text-mute hover:border-line-strong hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((group, i) => (
          <Reveal
            key={group.label}
            delay={i * 0.04}
            className={group.label === "Generative AI" && selected === "All" ? "lg:col-span-2" : ""}
          >
            <div className="surface-panel flex h-full flex-col justify-between rounded-3xl p-6">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                  <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                    {group.label}
                  </h3>
                  <span className="font-mono text-[10px] text-dim tabular-nums">
                    {group.items.length}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-line bg-background/70 px-2.5 py-1 text-xs text-foreground/90"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
