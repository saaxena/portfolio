"use client";

import { useEffect, useState } from "react";
import {
  ArrowDownRight,
  Check,
  Copy,
  FileText,
  Github,
  Mail,
  MapPin,
  Phone,
  Search,
  Sparkles,
} from "lucide-react";
import { BentoSkills } from "@/components/bento-skills";
import { CommandPalette } from "@/components/command-palette";
import { HeroRagPreview } from "@/components/hero-rag-preview";
import { JdMatcher } from "@/components/jd-matcher";
import { LiveLabs } from "@/components/live-labs";
import { Nav } from "@/components/nav";
import { NeuralFlow } from "@/components/neural-flow";
import { ProjectsSection } from "@/components/projects-section";
import { RagStudio } from "@/components/rag-studio";
import { Reveal } from "@/components/reveal";
import { about, certifications, education, experience, faqs, site } from "@/lib/site";

const IMPACT_METRICS = [
  { value: "Rank 13", label: "Natoe.ai Kaggle Challenge", sub: "−68% RES · 41 unit tests" },
  { value: "0 allocs", label: "GoPulse Go API & Load Lab", sub: "Go 1.24 · 1M RPS/user simulator" },
  { value: "1.5+ yrs", label: "Production Engineering", sub: "FastAPI · Node.js · RAG" },
  { value: "Hybrid RAG", label: "Live In-Browser Engine", sub: "BM25 + Cosine + RRF + PCA" },
];

export function PortfolioShell() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [externalQuery, setExternalQuery] = useState<{ text: string; nonce: number } | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openRagWithQuery = (text: string) => {
    setExternalQuery({ text, nonce: Date.now() });
    const el = document.getElementById("rag");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 1800);
    } catch {
      setEmailCopied(false);
    }
  };

  return (
    <div id="top" className="relative min-h-screen overflow-x-clip bg-background">
      <div className="ambient-wash pointer-events-none absolute inset-x-0 top-0 h-[760px] md:h-[900px]" aria-hidden />
      <Nav onOpenPalette={() => setPaletteOpen(true)} />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onAskRag={openRagWithQuery}
      />

      {/* HERO */}
      <section className="relative mx-auto max-w-6xl px-4 pb-14 pt-24 sm:px-6 md:px-8 md:pb-24 md:pt-36">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-mute sm:text-[11px] sm:tracking-[0.18em]">
              {site.location} · Backend &amp; Generative AI Engineer
            </p>
            <h1 className="mt-4 break-words font-display text-[2.65rem] font-semibold leading-[0.98] tracking-[-0.04em] text-foreground sm:mt-5 sm:text-6xl lg:text-[4.6rem]">
              {site.name}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-foreground/90 sm:mt-5 sm:text-xl">
              I engineer scalable backends, hybrid RAG pipelines, and deterministic LLM systems built for real
              production load.
            </p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-mute sm:mt-4">
              Skip the static resume. Query my career through a live BM25 + vector RAG engine below, paste your job
              description for an honest role-fit audit, or launch interactive labs for each system I shipped.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
              <a
                href="#rag"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-fg transition hover:brightness-105"
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                Try Live RAG Engine
              </a>
              <a
                href="#jd-matcher"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm text-foreground transition hover:border-accent hover:text-accent"
              >
                Match a JD
                <ArrowDownRight className="h-4 w-4 shrink-0" />
              </a>
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 font-mono text-xs text-mute transition hover:border-line-strong hover:text-foreground"
              >
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span>⌘K</span>
              </button>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <HeroRagPreview onOpenFullRag={openRagWithQuery} />
          </div>
        </div>

        {/* High-signal recruiter metric strip */}
        <div className="mt-16 grid gap-3 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {IMPACT_METRICS.map((m) => (
            <div key={m.label} className="rounded-2xl border border-line bg-surface/60 px-4 py-4">
              <p className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">
                {m.value}
              </p>
              <p className="mt-1 text-xs font-medium text-foreground/85">{m.label}</p>
              <p className="mt-0.5 font-mono text-[10px] text-dim">{m.sub}</p>
            </div>
          ))}
        </div>
      </section>

      <main>
        {/* 01 / Flagship Hybrid RAG Studio + PCA Vector Space */}
        <RagStudio externalQuery={externalQuery} />

        {/* 02 / Recruiter JD Fit Analyzer */}
        <JdMatcher />

        {/* 03 / About & Interactive Architecture Layers */}
        <section id="about" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-20 md:px-8">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="section-index">03 / Engineering Philosophy</p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground md:text-4xl">
                  Built for correctness under load.
                </h2>
              </div>
              <div className="space-y-4 text-sm leading-7 text-mute md:text-base lg:col-span-7">
                {about.split("\n\n").map((para) => (
                  <p key={para.slice(0, 24)}>{para}</p>
                ))}
              </div>
            </div>
          </Reveal>
          <div className="mt-12">
            <NeuralFlow />
          </div>
        </section>

        {/* Experience */}
        <section id="work" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-12 md:px-8">
          <Reveal>
            <div className="surface-panel rounded-3xl p-6 md:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line pb-5">
                <div>
                  <p className="section-index">Experience</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-foreground md:text-3xl">
                    {experience.role} · <span className="text-accent">{experience.company}</span>
                  </h2>
                </div>
                <p className="font-mono text-xs text-mute">
                  {experience.dates} · {experience.location}
                </p>
              </div>
              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {experience.points.map((point, idx) => (
                  <li
                    key={point}
                    className="rounded-2xl border border-line bg-background/50 p-4 text-sm leading-relaxed text-foreground/85"
                  >
                    <span className="mb-2 block font-mono text-[10px] text-accent">
                      0{idx + 1}
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </section>

        {/* 04 / Projects with Interactive Engineering Labs */}
        <ProjectsSection />

        {/* 05 / Live Shipped GitHub Apps */}
        <LiveLabs />

        {/* 06 / Filterable Skills Matrix */}
        <BentoSkills />

        {/* Education & Certifications */}
        <section id="education" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-14 md:px-8">
          <div className="grid gap-5 md:grid-cols-2">
            <Reveal>
              <div className="surface-panel h-full rounded-3xl p-6 md:p-7">
                <p className="section-index">Education</p>
                <h2 className="mt-3 font-display text-2xl font-medium text-foreground">
                  {education.degree}
                </h2>
                <p className="mt-2 text-sm text-mute">{education.school}</p>
                <p className="mt-4 font-mono text-xs text-accent tabular-nums">
                  {education.dates} · {education.score}
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="surface-panel h-full rounded-3xl p-6 md:p-7">
                <p className="section-index">Certifications</p>
                <ul className="mt-4 space-y-3.5 text-sm text-foreground/90">
                  {certifications.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-14 md:px-8">
          <Reveal>
            <p className="section-index">Quick Briefing</p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-foreground md:text-3xl">
              Questions recruiters ask
            </h2>
            <dl className="mt-8 grid gap-4 md:grid-cols-3">
              {faqs.map((item) => (
                <div key={item.q} className="surface-panel rounded-2xl p-5">
                  <dt className="text-sm font-medium text-foreground">{item.q}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-mute">{item.a}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </section>

        {/* Contact */}
        <section id="contact" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-20 md:px-8">
          <Reveal>
            <div className="surface-panel overflow-hidden rounded-3xl p-7 md:p-12">
              <p className="section-index">07 / Contact</p>
              <h2 className="mt-3 max-w-2xl font-display text-4xl font-semibold tracking-[-0.03em] text-foreground md:text-5xl">
                Let&apos;s ship production AI that actually holds up.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-mute md:text-base">
                Open to Backend, Generative AI, RAG / LLM Engineer, and Forward Deployed Engineer opportunities.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-full bg-accent px-5 py-3 text-xs font-medium text-accent-fg transition hover:brightness-105 sm:text-sm"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span className="truncate">{site.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line-strong bg-background px-5 py-3 text-sm text-foreground transition hover:border-accent hover:text-accent"
                >
                  {emailCopied ? <Check className="h-4 w-4 text-ok" /> : <Copy className="h-4 w-4" />}
                  {emailCopied ? "Email Copied" : "Copy Email"}
                </button>
                <a
                  href="/llms.txt"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line bg-background px-5 py-3 font-mono text-xs text-mute transition hover:border-line-strong hover:text-foreground"
                >
                  <FileText className="h-4 w-4" />
                  /llms.txt
                </a>
              </div>

              <div className="mt-8 flex flex-wrap gap-6 border-t border-line pt-6 text-sm text-mute">
                <a href={site.phoneHref} className="inline-flex items-center gap-2 hover:text-foreground">
                  <Phone className="h-4 w-4 text-accent" /> {site.phone}
                </a>
                <a
                  href={site.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-foreground"
                >
                  <Github className="h-4 w-4 text-accent" /> github.com/{site.githubHandle}
                </a>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-accent" /> {site.location}
                </span>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="relative border-t border-line px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 font-mono text-[11px] text-dim">
          <span>
            © {new Date().getFullYear()} {site.name} · Backend &amp; Generative AI Engineer
          </span>
          <span>Zero-key Hybrid RAG · BM25 + TF-IDF Cosine + RRF + PCA-2D</span>
        </div>
      </footer>
    </div>
  );
}
