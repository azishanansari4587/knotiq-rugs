"use client";

import { useEffect, useRef, useState } from "react";
import { List, X } from "lucide-react";

interface TocEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

interface TocProps {
  headings: TocEntry[];
}

export function TableOfContents({ headings }: TocProps) {
  const [activeId, setActiveId] = useState<string>("");
  const [open, setOpen] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (!headings.length) return;

    const els = headings.map(({ id }) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;

    observer.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "0px 0px -70% 0px", threshold: 0 }
    );
    els.forEach((el) => observer.current!.observe(el));
    return () => observer.current?.disconnect();
  }, [headings]);

  if (!headings.length) return null;

  function scrollTo(id: string) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setOpen(false);
    }
  }

  const tocContent = (
    <nav aria-label="Table of contents" className="space-y-1">
      {headings.map((h) => (
        <button
          key={h.id}
          onClick={() => scrollTo(h.id)}
          className={`text-left w-full block transition-colors duration-150 ${
            h.level === 3 ? "pl-4" : ""
          } ${
            activeId === h.id
              ? "text-accent-navy font-medium"
              : "text-ink-muted hover:text-ink"
          } text-sm leading-snug py-0.5`}
        >
          {h.text}
        </button>
      ))}
    </nav>
  );

  return (
    <>
      {/* Mobile: fixed FAB + drawer */}
      <div className="xl:hidden fixed bottom-24 right-4 z-40">
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle table of contents"
          aria-expanded={open}
          className="w-11 h-11 bg-ink text-ink-on-dark rounded-full shadow-lg flex items-center justify-center"
        >
          {open ? <X className="w-5 h-5" /> : <List className="w-5 h-5" />}
        </button>
        {open && (
          <div className="absolute bottom-14 right-0 w-72 bg-surface-raised border border-line rounded-2xl shadow-xl p-5">
            <p className="text-eyebrow text-[11px] text-ink-muted mb-3">Contents</p>
            {tocContent}
          </div>
        )}
      </div>

      {/* Desktop: sticky sidebar */}
      <aside
        className="hidden xl:block sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto custom-scrollbar"
        aria-label="Article table of contents"
      >
        <p className="text-eyebrow text-[11px] text-ink-muted mb-4">In this article</p>
        {tocContent}
      </aside>
    </>
  );
}

/** Server-side: extract H2/H3 from sanitised HTML and inject anchor IDs */
export function addHeadingAnchors(html: string): { html: string; headings: TocEntry[] } {
  const headings: TocEntry[] = [];
  const usedIds = new Set<string>();

  const processed = html.replace(/<(h[23])[^>]*>(.*?)<\/h[23]>/gis, (match, tag, inner) => {
    const level = parseInt(tag[1]) as 2 | 3;
    const text = inner.replace(/<[^>]+>/g, "").trim();
    if (!text) return match;

    let base = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60);

    let id = base;
    let n = 2;
    while (usedIds.has(id)) {
      id = `${base}-${n++}`;
    }
    usedIds.add(id);
    headings.push({ id, text, level });

    return `<${tag} id="${id}">${inner}</${tag}>`;
  });

  return { html: processed, headings };
}
