"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Copy,
  Check,
  Download,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { formatMoney } from "@/components/checkout/summary/CheckoutSummary";

export interface WireBankDetails {
  beneficiary: string;
  bank: string;
  branch: string;
  accountNumber: string;
  ifsc: string;
  swift: string;
  reference: string;
  notes?: string;
}

interface WireTransferModalProps {
  orderId: string;
  orderNumber: number | string;
  amount: number;
  currency: string;
  bankDetails: WireBankDetails;
  onClose?: () => void;
}

export default function WireTransferModal({
  orderId,
  orderNumber,
  amount,
  currency,
  bankDetails,
}: WireTransferModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    toast.success(`Copied ${label} to clipboard`);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const amountFormatted = formatMoney(amount, currency);

  return (
    <div className="p-6 sm:p-8 rounded-xl border border-line bg-surface-raised space-y-6 max-w-2xl mx-auto shadow-sm">
      {/* Header */}
      <div className="text-center space-y-2 pb-4 border-b border-line">
        <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h2 className="font-serif text-xl sm:text-2xl font-medium text-ink">
          Order Reserved — Awaiting Wire Remittance
        </h2>
        <p className="text-xs sm:text-sm text-ink-muted">
          Order <strong className="text-ink font-mono">#{orderNumber}</strong> has been created.
          Your atelier inventory is held for 5 business days pending wire transfer confirmation.
        </p>
      </div>

      {/* Wire Details Table Card */}
      <div className="bg-white rounded-xl border border-line p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-line">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-accent-gold" />
            <span className="font-serif text-sm font-medium text-ink">
              Institutional Bank Wire Details
            </span>
          </div>
          <span className="text-xs font-mono font-bold text-accent-navy bg-accent-navy/10 px-2 py-0.5 rounded">
            Amount: {amountFormatted}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* Beneficiary Name */}
          <div className="p-2.5 rounded-lg bg-surface border border-line/60">
            <span className="text-[10px] text-ink-subtle uppercase tracking-wider block">
              Beneficiary Name (Strict Legal Name)
            </span>
            <span className="font-medium text-ink text-sm block mt-0.5">
              {bankDetails.beneficiary}
            </span>
          </div>

          {/* Transfer Reference / Narration */}
          <div className="p-2.5 rounded-lg bg-surface border border-line/60 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-ink-subtle uppercase tracking-wider block">
                Required Narration / Reference
              </span>
              <span className="font-mono font-bold text-accent-navy text-sm block mt-0.5">
                {bankDetails.reference}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(bankDetails.reference, "Reference")}
              className="p-1.5 hover:bg-white rounded text-ink-muted hover:text-ink transition-colors"
              title="Copy Reference"
            >
              {copiedField === "Reference" ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Bank Name */}
          <div className="p-2.5 rounded-lg bg-surface border border-line/60">
            <span className="text-[10px] text-ink-subtle uppercase tracking-wider block">
              Bank Name
            </span>
            <span className="font-medium text-ink block mt-0.5">{bankDetails.bank}</span>
          </div>

          {/* Account Number */}
          <div className="p-2.5 rounded-lg bg-surface border border-line/60 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-ink-subtle uppercase tracking-wider block">
                Account Number
              </span>
              <span className="font-mono font-semibold text-ink text-sm block mt-0.5">
                {bankDetails.accountNumber}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(bankDetails.accountNumber, "Account Number")}
              className="p-1.5 hover:bg-white rounded text-ink-muted hover:text-ink transition-colors"
              title="Copy Account Number"
            >
              {copiedField === "Account Number" ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* IFSC Code (India domestic) */}
          <div className="p-2.5 rounded-lg bg-surface border border-line/60 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-ink-subtle uppercase tracking-wider block">
                IFSC Code (Domestic India)
              </span>
              <span className="font-mono font-semibold text-ink text-sm block mt-0.5">
                {bankDetails.ifsc}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(bankDetails.ifsc, "IFSC Code")}
              className="p-1.5 hover:bg-white rounded text-ink-muted hover:text-ink transition-colors"
              title="Copy IFSC"
            >
              {copiedField === "IFSC Code" ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* SWIFT / BIC (International) */}
          <div className="p-2.5 rounded-lg bg-surface border border-line/60 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-ink-subtle uppercase tracking-wider block">
                SWIFT / BIC (International T/T)
              </span>
              <span className="font-mono font-semibold text-ink text-sm block mt-0.5">
                {bankDetails.swift}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(bankDetails.swift, "SWIFT Code")}
              className="p-1.5 hover:bg-white rounded text-ink-muted hover:text-ink transition-colors"
              title="Copy SWIFT"
            >
              {copiedField === "SWIFT Code" ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Branch */}
        <div className="text-[11px] text-ink-subtle pt-1">
          Branch: {bankDetails.branch}
        </div>
      </div>

      {/* Advisory & Download Invoice */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <a
          href={`/api/orders/${orderId}/invoice`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-line bg-white hover:bg-surface text-xs font-medium text-ink transition-colors shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download Proforma Invoice (PDF/HTML)</span>
        </a>

        <Link
          href={`/orders/${orderId}`}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-ink hover:bg-ink/90 text-surface text-xs font-medium transition-colors shadow-sm"
        >
          <span>View Order Status</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

