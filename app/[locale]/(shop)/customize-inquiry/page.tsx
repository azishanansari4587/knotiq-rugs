import type { Metadata } from "next";
import React, { Suspense } from "react";
import CustomizeInquiryClient from "@/components/customize/CustomizeInquiryClient";

export const metadata: Metadata = {
  title: "Design a Custom Rug | Bespoke Loom Commissions | Knotiq Rugs",
  description:
    "Commission a bespoke handmade rug directly from master weavers in Bhadohi. Specify custom dimensions, shapes, noble fibers, and tailored dye palettes.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/customize-inquiry",
  },
  openGraph: {
    title: "Bespoke Rug Commission Atelier | Knotiq Rugs",
    description:
      "Collaborate directly with our master weavers in Bhadohi. Custom dimensions, pure New Zealand wool, mulberry silk, and architectural palettes.",
    url: "https://www.knotiqrugs.com/customize-inquiry",
  },
};

function CustomizeInquirySkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-6 pb-28 animate-pulse">
      <div className="grid grid-cols-4 gap-2 mb-10">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-16 bg-surface border border-line rounded-xs" />
        ))}
      </div>
      <div className="bg-surface border border-line rounded-xs p-8 sm:p-12 space-y-6">
        <div className="h-6 w-48 bg-line rounded-xs" />
        <div className="h-4 w-96 bg-line/60 rounded-xs" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div className="h-28 bg-bg border border-line rounded-xs" />
          <div className="h-28 bg-bg border border-line rounded-xs" />
          <div className="h-28 bg-bg border border-line rounded-xs" />
        </div>
      </div>
    </div>
  );
}

export default function CustomizeInquiryPage() {
  return (
    <div className="min-h-screen bg-bg text-ink selection:bg-surface-raised">
      
      {/* Top spacing compensation for fixed header */}
      <div className="pt-28 md:pt-36" />

      {/* Server-Rendered Hero Header & Introduction */}
      <section className="relative px-6 pb-10 md:pb-14 max-w-4xl mx-auto text-center">
        <span className="text-eyebrow text-accent-terracotta block mb-2 font-sans">
          Bespoke Commission Atelier
        </span>
        <h1 className="text-display-1 font-serif text-ink tracking-tight font-medium">
          Craft Your Custom Rug
        </h1>
        <p className="mt-3 text-ink-muted text-sm sm:text-base md:text-lg max-w-2xl mx-auto font-light leading-relaxed">
          Collaborate directly with our master weavers in Bhadohi. From bespoke dimensions and architectural shapes to custom strike-off dye matching, every knot is woven to your exacting standards.
        </p>
      </section>

      {/* 4-Step Interactive Customizer Stepper */}
      <Suspense fallback={<CustomizeInquirySkeleton />}>
        <CustomizeInquiryClient />
      </Suspense>

    </div>
  );
}
