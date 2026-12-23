"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Sparkles } from "lucide-react";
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

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.3, 0.6] }
    );
    for (const link of links) {
      const el = document.getElementById(link.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <motion.header
      initial={{ y: -18, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
    >
      <nav
        aria-label="Primary navigation"
        className="flex items-center gap-1 rounded-full border border-line-strong bg-[var(--nav)] px-2 py-1.5 shadow-lg backdrop-blur-xl md:gap-1.5 md:px-2.5"
      >
        <a
          href="#top"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-foreground transition hover:text-accent"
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

        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Open command palette"
          className="ml-1 inline-flex items-center gap-2 rounded-full border border-line bg-background/60 px-2.5 py-1.5 font-mono text-[11px] text-mute transition hover:border-accent/40 hover:text-foreground"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Ask</span>
          <kbd className="hidden rounded border border-line px-1 text-[10px] text-dim md:inline">
            ⌘K
          </kbd>
        </button>

        <ThemeToggle />
      </nav>
    </motion.header>
  );
}
