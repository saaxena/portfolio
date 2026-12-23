"use client";

import { ArrowUpRight, ExternalLink, Github } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { liveWork } from "@/lib/site";

export function LiveLabs() {
  const components = liveWork.filter((item) => item.kind === "component");
  const products = liveWork.filter((item) => item.kind === "product");

  return (
    <section id="labs" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-20 md:px-8">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-index">05 / Shipped Demos</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground md:text-5xl">
              Live GitHub labs
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-mute md:text-base">
              Public UI components and an equation-safe AI proofreading tool deployed directly from GitHub.
            </p>
          </div>
        </div>
      </Reveal>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {components.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.05}>
            <div className="surface-panel overflow-hidden rounded-3xl transition hover:border-line-strong">
              <div className="flex items-center justify-between border-b border-line bg-background/60 px-4 py-2.5 font-mono text-[10px] text-dim">
                <span className="truncate">{item.live.replace("https://", "")}</span>
                <a
                  href={item.live}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 text-mute hover:text-accent"
                  aria-label={`Open ${item.title} in new tab`}
                >
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <iframe
                title={item.title}
                src={item.live}
                className="h-56 w-full border-0 bg-background"
                loading="lazy"
                sandbox="allow-scripts allow-same-origin allow-popups"
              />
              <div className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl font-medium text-foreground">{item.title}</h3>
                  <div className="flex gap-1.5">
                    {item.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-line px-2 py-0.5 font-mono text-[10px] text-dim"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-sm text-mute">{item.blurb}</p>
                <div className="mt-4 flex flex-wrap gap-4 text-xs font-mono">
                  <a
                    href={item.live}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-accent hover:underline"
                  >
                    Open live <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={item.repo}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-mute transition hover:text-foreground"
                  >
                    <Github className="h-3.5 w-3.5" /> Source
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {products.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.05} className="md:col-span-2">
            <article className="surface-panel flex flex-col justify-between gap-6 rounded-3xl p-6 transition hover:border-line-strong sm:flex-row sm:items-center md:p-7">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-ok/30 bg-ok/10 px-2.5 py-0.5 font-mono text-[10px] text-ok">
                    Live AI Tool
                  </span>
                  {item.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-line px-2 py-0.5 font-mono text-[10px] text-dim"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <h3 className="mt-3 font-display text-2xl font-medium text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mute">{item.blurb}</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <a
                  href={item.live}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-medium text-accent-fg transition hover:brightness-105"
                >
                  Launch app <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={item.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong px-4 py-2.5 text-xs text-foreground transition hover:border-accent hover:text-accent"
                >
                  <Github className="h-3.5 w-3.5" /> GitHub
                </a>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
