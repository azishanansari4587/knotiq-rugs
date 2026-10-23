"use client";

import React from "react";
import { Compass, Palette, ShieldCheck, Truck } from "lucide-react";

export default function TrustIndicators() {
  const features = [
    {
      icon: Compass,
      title: "Made in Bhadohi",
      desc: "India's historic hand-weaving capital",
    },
    {
      icon: Palette,
      title: "Bespoke Custom Sizes",
      desc: "Any scale, shape & palette made to order",
    },
    {
      icon: Truck,
      title: "Insured Worldwide Delivery",
      desc: "Complimentary air express to USA, UAE & UK",
    },
    {
      icon: ShieldCheck,
      title: "Factory Direct Atelier",
      desc: "Generational craftsmanship, no middlemen",
    },
  ];

  return (
    <section className="py-6 sm:py-7 bg-surface border-b border-line">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12">
        <h2 className="sr-only">Knotiq Rugs Atelier Highlights</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="flex items-center gap-3 py-1">
                <div className="w-9 h-9 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0 text-ink">
                  <Icon className="w-4 h-4 text-accent-navy" strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-ink font-sans truncate">
                    {f.title}
                  </h3>
                  <p className="text-[11px] text-ink-muted font-normal font-sans truncate">
                    {f.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
