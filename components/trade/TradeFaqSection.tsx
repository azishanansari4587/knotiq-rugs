"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { TradeFaqItem } from "@/lib/tradeConfig";

interface TradeFaqSectionProps {
  faqs: TradeFaqItem[];
}

export function TradeFaqSection({ faqs }: TradeFaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const categories = [
    { id: "all", label: "All Questions" },
    { id: "qualification", label: "Qualification" },
    { id: "pricing", label: "Pricing & Quotes" },
    { id: "ordering", label: "Ordering & Samples" },
    { id: "custom", label: "Bespoke & Private Label" },
    { id: "shipping", label: "Freight & Logistics" },
  ];

  const filteredFaqs =
    selectedCategory === "all"
      ? faqs
      : faqs.filter((faq) => faq.category === selectedCategory);

  const toggleItem = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="w-full">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setSelectedCategory(cat.id);
              setOpenIndex(null);
            }}
            className={`px-4 py-2 rounded-full text-xs uppercase tracking-wider font-medium transition-all ${
              selectedCategory === cat.id
                ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 shadow-sm"
                : "bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Accordion List */}
      <div className="space-y-3 max-w-3xl mx-auto">
        {filteredFaqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={faq.question}
              className="border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white/70 dark:bg-stone-900/60 transition-colors shadow-sm"
            >
              <button
                type="button"
                onClick={() => toggleItem(index)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between p-5 text-left gap-4 hover:bg-stone-50/50 dark:hover:bg-stone-800/40 transition-colors"
              >
                <span className="font-serif text-base sm:text-lg font-medium text-stone-900 dark:text-stone-100 pr-2">
                  {faq.question}
                </span>
                <span
                  className={`flex items-center justify-center w-8 h-8 rounded-full border border-stone-200 dark:border-stone-700 shrink-0 text-stone-500 transition-transform duration-200 ${
                    isOpen ? "rotate-180 bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100" : ""
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </span>
              </button>
              {isOpen && (
                <div className="px-5 pb-5 text-stone-600 dark:text-stone-300 text-sm sm:text-base leading-relaxed border-t border-stone-100 dark:border-stone-800/80 pt-4">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}

        {filteredFaqs.length === 0 && (
          <div className="text-center py-12 text-stone-500 dark:text-stone-400 text-sm">
            <HelpCircle className="w-8 h-8 mx-auto mb-2 text-stone-400" />
            No questions found in this category.
          </div>
        )}
      </div>
    </div>
  );
}
