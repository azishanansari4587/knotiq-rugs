"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FaqItem {
  q: string;
  a: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(null);

  if (!items.length) return null;

  return (
    <section aria-labelledby="faq-heading" className="my-10">
      <h2 id="faq-heading" className="font-serif text-2xl font-medium text-ink mb-6">
        Frequently Asked Questions
      </h2>
      <div className="divide-y divide-line border border-line rounded-2xl overflow-hidden">
        {items.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={i}>
              <button
                id={`faq-q-${i}`}
                aria-expanded={isOpen}
                aria-controls={`faq-a-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left bg-surface-raised hover:bg-surface transition-colors group"
              >
                <span className="font-medium text-sm text-ink leading-snug">{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-ink-muted shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              <div
                id={`faq-a-${i}`}
                role="region"
                aria-labelledby={`faq-q-${i}`}
                hidden={!isOpen}
                className="px-6 py-4 text-sm text-ink-muted leading-relaxed bg-surface"
              >
                {item.a}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
