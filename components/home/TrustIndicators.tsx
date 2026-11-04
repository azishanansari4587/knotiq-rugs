"use client";

import React from "react";
import { Compass, Palette, ShieldCheck, Truck } from "lucide-react";
import { useTranslations } from "@/lib/i18n/context";

export default function TrustIndicators() {
  const tHome = useTranslations("home");

  const features = [
    {
      icon: Compass,
      title: tHome("trust.heritageTitle"),
      desc: tHome("trust.heritageDesc"),
    },
    {
      icon: Palette,
      title: tHome("trust.fibersTitle"),
      desc: tHome("trust.fibersDesc"),
    },
    {
      icon: Truck,
      title: tHome("trust.deliveryTitle"),
      desc: tHome("trust.deliveryDesc"),
    },
    {
      icon: ShieldCheck,
      title: tHome("trust.tradeTitle"),
      desc: tHome("trust.tradeDesc"),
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
