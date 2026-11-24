import React from "react";
import { Link } from "@/lib/i18n/navigation";
import { ArrowRight, Home, Sparkles, Store, Building2 } from "lucide-react";
import { getDictionary, createTranslator } from "@/lib/i18n/dictionary";
import { type Locale } from "@/lib/i18n/config";

interface AudienceGatewayProps {
  locale?: string;
}

export default async function AudienceGateway({ locale = "en" }: AudienceGatewayProps) {
  const messages = await getDictionary(locale as Locale, ["home"]);
  const t = createTranslator(messages, "home");

  const pathways = [
    {
      id: "home-buyer",
      icon: Home,
      audience: t("audienceGateway.cards.homeBuyer.audience"),
      title: t("audienceGateway.cards.homeBuyer.title"),
      copy: t("audienceGateway.cards.homeBuyer.copy"),
      cta: t("audienceGateway.cards.homeBuyer.cta"),
      href: "/rugs",
      badge: "D2C",
    },
    {
      id: "designer",
      icon: Sparkles,
      audience: t("audienceGateway.cards.designer.audience"),
      title: t("audienceGateway.cards.designer.title"),
      copy: t("audienceGateway.cards.designer.copy"),
      cta: t("audienceGateway.cards.designer.cta"),
      href: "/trade/apply?track=designer",
      badge: "Trade B2B",
    },
    {
      id: "retailer",
      icon: Store,
      audience: t("audienceGateway.cards.retailer.audience"),
      title: t("audienceGateway.cards.retailer.title"),
      copy: t("audienceGateway.cards.retailer.copy"),
      cta: t("audienceGateway.cards.retailer.cta"),
      href: "/trade/apply?track=retail",
      badge: "Stockist",
    },
    {
      id: "wholesaler",
      icon: Building2,
      audience: t("audienceGateway.cards.wholesaler.audience"),
      title: t("audienceGateway.cards.wholesaler.title"),
      copy: t("audienceGateway.cards.wholesaler.copy"),
      cta: t("audienceGateway.cards.wholesaler.cta"),
      href: "/wholesale",
      badge: "Volume Loom",
    },
  ];

  return (
    <section
      aria-labelledby="audience-gateway-heading"
      className="py-12 sm:py-16 md:py-20 bg-bg border-b border-line"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-eyebrow text-accent-terracotta tracking-[0.2em] block uppercase mb-2 font-sans font-medium">
            {t("audienceGateway.eyebrow")}
          </span>
          <h2
            id="audience-gateway-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-serif text-ink font-normal tracking-tight text-balance"
          >
            {t("audienceGateway.title")}
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-ink-muted font-light leading-relaxed max-w-xl mx-auto">
            {t("audienceGateway.subtitle")}
          </p>
        </div>

        {/* 4 Cards Grid: 1 col mobile, 2 tablet, 4 desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {pathways.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="group flex flex-col justify-between p-6 sm:p-7 bg-surface border border-line rounded-xs hover:border-line-strong transition-colors duration-200"
              >
                <div>
                  {/* Top Bar: Icon + Category Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-10 h-10 rounded-xs bg-bg border border-line flex items-center justify-center text-accent-navy group-hover:text-accent-terracotta transition-colors">
                      <Icon className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <span className="text-[10px] uppercase tracking-widest font-sans font-medium px-2 py-0.5 rounded-xs bg-bg border border-line text-ink-muted">
                      {card.badge}
                    </span>
                  </div>

                  {/* Audience Label & Card Title */}
                  <span className="text-[11px] font-sans font-medium uppercase tracking-wider text-accent-terracotta block mb-1">
                    {card.audience}
                  </span>
                  <h3 className="font-serif text-lg sm:text-xl font-medium text-ink tracking-tight mb-2.5">
                    {card.title}
                  </h3>

                  {/* One Line of Copy */}
                  <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed mb-6">
                    {card.copy}
                  </p>
                </div>

                {/* Primary Action Button (min 44px touch target, visible focus ring) */}
                <div className="pt-2">
                  <Link
                    href={card.href}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xs bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs font-sans font-medium tracking-wider uppercase transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-navy focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
