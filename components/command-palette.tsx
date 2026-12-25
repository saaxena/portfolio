"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Copy,
  FileDown,
  Github,
  Moon,
  Search,
  Sparkles,
  Sun,
  Terminal,
} from "lucide-react";
import { runHybridRagQuery } from "@/lib/rag-engine";
import { site } from "@/lib/site";
import { useTheme } from "@/lib/theme";

type ActionItem = {
  id: string;
  label: string;
  group: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
};

export function CommandPalette({
  open,
  onClose,
  onAskRag,
}: {
  open: boolean;
  onClose: () => void;
  onAskRag: (query: string) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const jump = (id: string) => {
    onClose();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const actions: ActionItem[] = useMemo(
    () => [
      { id: "go-rag", label: "Hybrid RAG Copilot & PCA Map", group: "Navigate", hint: "#rag", icon: Sparkles, onSelect: () => jump("rag") },
      { id: "go-jd", label: "Recruiter JD Fit Analyzer", group: "Navigate", hint: "#jd-matcher", icon: Terminal, onSelect: () => jump("jd-matcher") },
      { id: "go-work", label: "Experience — Fincorp India", group: "Navigate", hint: "#work", icon: ArrowRight, onSelect: () => jump("work") },
      { id: "go-projects", label: "Selected Systems & Labs", group: "Navigate", hint: "#projects", icon: ArrowRight, onSelect: () => jump("projects") },
      { id: "go-labs", label: "Live GitHub Apps", group: "Navigate", hint: "#labs", icon: ArrowRight, onSelect: () => jump("labs") },
      { id: "go-skills", label: "Skills & Stack", group: "Navigate", hint: "#skills", icon: ArrowRight, onSelect: () => jump("skills") },
      { id: "go-contact", label: "Contact", group: "Navigate", hint: "#contact", icon: ArrowRight, onSelect: () => jump("contact") },
      {
        id: "copy-email",
        label: `Copy Email (${site.email})`,
        group: "Actions",
        icon: Copy,
        onSelect: () => {
          navigator.clipboard?.writeText(site.email).catch(() => {});
          onClose();
        },
      },
      {
        id: "open-llms",
        label: "Open Machine-Readable Brief (/llms.txt)",
        group: "Actions",
        icon: FileDown,
        onSelect: () => {
          window.open("/llms.txt", "_blank", "noreferrer");
          onClose();
        },
      },
      {
        id: "open-github",
        label: `Open GitHub (@${site.githubHandle})`,
        group: "Actions",
        icon: Github,
        onSelect: () => {
          window.open(site.github, "_blank", "noreferrer");
          onClose();
        },
      },
      {
        id: "toggle-theme",
        label: `Switch to ${theme === "dark" ? "Light" : "Dark"} Theme`,
        group: "Preferences",
        icon: theme === "dark" ? Sun : Moon,
        onSelect: () => {
          toggle();
          onClose();
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  const liveRag = useMemo(() => {
    if (query.trim().length < 3) return null;
    return runHybridRagQuery(query.trim(), { alpha: 0.5, topK: 2 });
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[60] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-line-strong bg-surface shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
              <Search className="h-4 w-4 text-dim" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") onClose();
                  if (e.key === "Enter" && query.trim().length >= 3 && filtered.length === 0) {
                    onAskRag(query.trim());
                    onClose();
                  }
                }}
                placeholder="Jump or ask the RAG engine..."
                className="min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-dim focus:outline-none sm:text-sm"
              />
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-line px-2 py-1 font-mono text-[10px] text-dim hover:text-foreground"
              >
                ESC
              </button>
            </div>

            <div className="slim-scroll max-h-[60vh] overflow-y-auto p-2">
              {liveRag && (
                <button
                  type="button"
                  onClick={() => {
                    onAskRag(query.trim());
                    onClose();
                  }}
                  className="mb-2 flex w-full items-start justify-between gap-3 rounded-2xl border border-accent/30 bg-accent-soft/40 p-3 text-left transition hover:bg-accent-soft"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
                      <Sparkles className="h-3 w-3" />
                      Ask Hybrid RAG Engine
                    </p>
                    <p className="mt-1 truncate text-sm font-medium text-foreground">
                      &ldquo;{query.trim()}&rdquo;
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-mute">
                      Top hit: {liveRag.results[0]?.chunk.title} (score{" "}
                      {liveRag.results[0]?.rerankScore.toFixed(2)})
                    </p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-accent" />
                </button>
              )}

              {filtered.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onSelect}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-foreground/90 transition hover:bg-foreground/[0.05] hover:text-foreground"
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 text-mute" />
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono text-[10px] text-dim">{item.hint ?? item.group}</span>
                  </button>
                );
              })}

              {filtered.length === 0 && !liveRag && (
                <p className="px-3 py-6 text-center text-xs text-dim">No matching commands.</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
