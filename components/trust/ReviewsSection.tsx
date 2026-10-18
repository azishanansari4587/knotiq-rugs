import React from "react";
import { siteConfig } from "@/lib/siteConfig";
import { Star } from "lucide-react";

/**
 * Reviews & Testimonials Section
 * 
 * HARD RULE: Never invent reviews or testimonials.
 * Renders ONLY when authentic, verified reviews exist in siteConfig.reviews.
 */
export default function ReviewsSection() {
  if (!siteConfig.reviews || siteConfig.reviews.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-stone-50 border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-semibold tracking-[0.25em] uppercase text-amber-700 block mb-3">
            Client Experiences
          </span>
          <h2 className="text-3xl md:text-4xl font-serif text-stone-900">
            Collector & Designer Testimonials
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {siteConfig.reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-8 rounded-2xl bg-white border border-stone-200 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-500 mb-4" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < rev.rating ? "fill-amber-400 text-amber-500" : "text-stone-300"}`}
                    />
                  ))}
                </div>
                <blockquote className="text-stone-700 font-serif italic text-base leading-relaxed mb-6">
                  &ldquo;{rev.text}&rdquo;
                </blockquote>
              </div>
              <div className="border-t border-stone-100 pt-4">
                <p className="font-semibold text-stone-900 text-sm">{rev.author}</p>
                {rev.location && (
                  <p className="text-stone-500 text-xs font-light">{rev.location}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
