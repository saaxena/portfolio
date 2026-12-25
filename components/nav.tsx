"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, Sparkles, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/lib/site";

const links = [
  { href: "#rag", id: "rag", label: "RAG" },
  { href: "#jd-matcher", id: "jd-matcher", label: "Fit Check" },
  { href: "#projects", id: "projects", label: "Systems" },
  { href: "#labs", id: "labs", label: "Labs" },
  { href: "#skills", id: "skills", label: "Stack" },
  { href: "#contact", id: "contact", label: "Contact" },
];

export function Nav({ onOpenPalette }: { onOpenPalette: () => void }) {
  const [activeId, setActiveId] = useState<string>("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.05, 0.25, 0.5] }
    );
    for (const link of links) {
      const el = document.getElementById(link.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <motion.header
      initial={{ y: -18, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-x-0 top-3 z-50 flex flex-col items-center px-3 sm:top-4 sm:px-4"
    >
      <nav
        aria-label="Primary navigation"
        className="flex w-full max-w-fit items-center justify-between gap-1 rounded-full border border-line-strong bg-[var(--nav)] px-2 py-1.5 shadow-lg backdrop-blur-xl sm:w-auto sm:gap-1.5 sm:px-2.5"
      >
        <a
          href="#top"
          onClick={() => setMenuOpen(false)}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-sm font-medium text-foreground transition hover:text-accent"
        >
          <Sparkles className="h-3.5 w-3.5 text-accent" />
          <span>{site.name.split(" ")[0]}</span>
        </a>

        <div className="hidden items-center gap-0.5 sm:flex">
          {links.map((link) => {
            const active = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-xs transition md:text-[13px] ${
                  active
                    ? "bg-foreground/10 text-foreground"
                    : "text-mute hover:bg-foreground/[0.05] hover:text-foreground"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenPalette();
            }}
            aria-label="Open command palette"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-2 rounded-full border border-line bg-background/60 px-2.5 font-mono text-[11px] text-mute transition hover:border-accent/40 hover:text-foreground"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Ask</span>
            <kbd className="hidden rounded border border-line px-1 text-[10px] text-dim md:inline">
              ⌘K
            </kbd>
          </button>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-line bg-background/60 text-foreground transition hover:border-accent/40 sm:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="mt-2 w-full max-w-sm overflow-hidden rounded-3xl border border-line-strong bg-[var(--nav)] p-2 shadow-2xl backdrop-blur-xl sm:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {links.map((link) => {
                const active = activeId === link.id;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-[44px] items-center justify-center rounded-2xl border px-3 text-sm font-medium transition ${
                      active
                        ? "border-accent/40 bg-accent-soft text-accent"
                        : "border-transparent bg-background/40 text-foreground/90 active:border-line-strong"
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
