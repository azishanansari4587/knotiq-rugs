"use client";

import React from "react";
import { RotateCcw, ShieldCheck, MessageCircle, Truck } from "lucide-react";
import { useTranslations } from "@/lib/i18n/context";

interface TrustAssuranceBlockProps {
  whatsappNumber?: string;
}

export default function TrustAssuranceBlock({
  whatsappNumber = "+971544829117",
}: TrustAssuranceBlockProps) {
  const t = useTranslations("checkout");

  return (
    <div className="rounded-lg border border-line bg-surface-raised p-4 sm:p-5 space-y-3 text-xs text-ink-muted">
      {/* 14-Day Return Window */}
      <div className="flex items-start gap-2.5">
        <RotateCcw className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" />
        <div>
          <span className="font-medium text-ink block">14-Day Return Window</span>
          <p className="text-[11px] text-ink-muted leading-relaxed mt-0.5">
            {t("trust.returns")}
          </p>
        </div>
      </div>

      {/* Direct Atelier Provenance */}
      <div className="flex items-start gap-2.5 pt-2 border-t border-line/60">
        <ShieldCheck className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" />
        <div>
          <span className="font-medium text-ink block">Master Artisan Provenance</span>
          <p className="text-[11px] text-ink-muted leading-relaxed mt-0.5">
            {t("trust.origin")}
          </p>
        </div>
      </div>

      {/* Concierge Support via WhatsApp */}
      <div className="flex items-start gap-2.5 pt-2 border-t border-line/60">
        <MessageCircle className="w-4 h-4 text-whatsapp shrink-0 mt-0.5" />
        <div>
          <span className="font-medium text-ink block">Concierge &amp; Order Inquiries</span>
          <a
            href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
              "Hello Knotiq Rugs concierge, I am completing checkout and have a question regarding my order."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-accent-navy hover:underline block mt-0.5 font-medium"
          >
            Direct Atelier WhatsApp Desk ({whatsappNumber})
          </a>
        </div>
      </div>
    </div>
  );
}

