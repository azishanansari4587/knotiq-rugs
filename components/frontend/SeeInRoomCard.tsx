"use client";

import React, { useState } from "react";
import { Eye, ArrowRight } from "lucide-react";
import SeeInRoomModal from "./SeeInRoomModal";
import { useTranslations } from "@/lib/i18n/context";
import { useCurrencyStore } from "@/store/currency-store";
import { convertUsdToCurrency, formatMoney } from "@/lib/currency/fx";

interface SeeInRoomCardProps {
  productId?: string;
  productSlug?: string;
  productName: string;
  productImage?: string;
  selectedSize?: string;
  availableSizes?: string[];
  phone?: string;
}

export default function SeeInRoomCard({
  productId,
  productSlug,
  productName,
  productImage,
  selectedSize,
  availableSizes,
  phone = "971544829117",
}: SeeInRoomCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const t = useTranslations("product");
  const currency = useCurrencyStore((state) => state.currency);
  const rates = useCurrencyStore((state) => state.rates);
  const previewPrice = convertUsdToCurrency(2.0, currency, rates);
  const formattedPreviewPrice = formatMoney(previewPrice, currency);

  return (
    <>
      <div className="bg-surface border border-line rounded-lg p-5 sm:p-6 transition-all duration-150 hover:border-line-strong hover:shadow-xs motion-reduce:transition-none my-6 text-ink">
        {/* Top Row: Eyebrow + Neutral SLA */}
        <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 pb-3 border-b border-line/60">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-accent-gold shrink-0 stroke-[1.5]" aria-hidden="true" />
            <span className="text-xs font-sans font-medium uppercase tracking-wider text-ink-muted">
              {t("roomPreview.eyebrow") || "ROOM PREVIEW"}
            </span>
          </div>

          <span className="text-[11px] font-sans text-ink-muted">
            {t("roomPreview.sla") || "Preview delivered within 1 hour of receiving your photo (9 AM–12 AM GST)"}
          </span>
        </div>

        {/* Headline & Price */}
        <div className="mt-3.5 flex flex-wrap items-baseline gap-2.5">
          <h3 className="font-serif text-2xl sm:text-[26px] font-normal text-ink tracking-tight leading-snug">
            {t("roomPreview.headline") || "See this rug in your room"}
          </h3>
          <span className="inline-flex items-center text-xs font-sans font-semibold px-2 py-0.5 rounded-xs border border-line-strong bg-surface-raised text-ink">
            {formattedPreviewPrice}
          </span>
        </div>

        {/* Body Description */}
        <p className="mt-2 text-sm text-ink-muted font-sans leading-relaxed max-w-prose">
          {t("roomPreview.body") || `Pay ${formattedPreviewPrice}, then send a photo of your room on WhatsApp. Our interior team sends back a preview of this rug in your space.`}
        </p>

        {/* 3-Step Strip (Horizontal Compact, Mobile Responsive) */}
        <div className="my-4 py-3 border-y border-line/70 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-serif font-semibold text-accent-gold text-base shrink-0">1</span>
            <span className="text-ink font-sans font-medium">{t("roomPreview.step1") || `Pay ${formattedPreviewPrice}`}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-serif font-semibold text-accent-gold text-base shrink-0">2</span>
            <span className="text-ink font-sans font-medium">{t("roomPreview.step2") || "Send photo on WhatsApp"}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-serif font-semibold text-accent-gold text-base shrink-0">3</span>
            <span className="text-ink font-sans font-medium">{t("roomPreview.step3") || "Get your preview"}</span>
          </div>
        </div>

        {/* CTA Button & Secondary Link */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="w-full h-11 bg-accent-navy hover:bg-accent-navy-hover text-white font-sans text-xs tracking-wider uppercase font-medium rounded-xs flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-navy focus-visible:ring-offset-2 cursor-pointer shadow-xs active:scale-[0.99]"
            aria-label="Order room preview for $2"
          >
            <span>{t("roomPreview.cta") || `Preview in my room — ${formattedPreviewPrice}`}</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
          </button>

          <div className="text-center pt-0.5">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="text-xs text-ink-muted hover:text-ink underline underline-offset-4 cursor-pointer transition-colors bg-transparent border-0 p-0 font-sans"
            >
              {t("roomPreview.howItWorks") || "How it works"}
            </button>
          </div>
        </div>

        {/* Trust Row */}
        <div className="mt-3.5 pt-3 border-t border-line/60 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-ink-muted text-center font-sans">
          <span>{t("roomPreview.trust1") || "Pay first, photo on WhatsApp"}</span>
          <span className="text-line-strong select-none" aria-hidden="true">·</span>
          <span>{t("roomPreview.trust2") || "Sent by our interior team"}</span>
          <span className="text-line-strong select-none" aria-hidden="true">·</span>
          <span>{t("roomPreview.trust3") || "No photo upload on the website"}</span>
        </div>
      </div>

      {/* Interactive Modal */}
      <SeeInRoomModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        productId={productId}
        productSlug={productSlug}
        productName={productName}
        productImage={productImage}
        selectedSize={selectedSize}
        availableSizes={availableSizes}
        phone={phone}
      />
    </>
  );
}
