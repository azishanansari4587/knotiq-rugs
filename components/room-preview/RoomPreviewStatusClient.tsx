"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Copy,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Eye,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

interface RoomPreviewData {
  publicId: string;
  productName: string;
  productSlug?: string | null;
  productImage?: string | null;
  selectedSize?: string | null;
  customerEmail: string;
  amount: number | string;
  currency: string;
  formattedAmount?: string;
  paymentLinkUrl?: string | null;
  status: string;
  paidAt?: Date | string | null;
  photoReceivedAt?: Date | string | null;
  slaDueAt?: Date | string | null;
  deliveredAt?: Date | string | null;
  deliveredVia?: string | null;
  rejectionReason?: string | null;
  isPaid: boolean;
  whatsappUrl: string | null;
  officialNumber: string;
  officialNumberDigits: string;
}

export default function RoomPreviewStatusClient({
  initialData,
  token,
}: {
  initialData: RoomPreviewData;
  token: string;
}) {
  const [data, setData] = useState<RoomPreviewData>(initialData);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Poll status every 3.5s if awaiting payment confirmation
  useEffect(() => {
    if (data.status !== "PENDING_PAYMENT") return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(
          `/api/room-preview/status?publicId=${data.publicId}&token=${token}`
        );
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.data) {
            setData(json.data);
            if (json.data.status !== "PENDING_PAYMENT") {
              toast.success("Payment confirmed! You can now send your room photo.");
            }
          }
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [data.status, data.publicId, token]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch(
        `/api/room-preview/status?publicId=${data.publicId}&token=${token}`
      );
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setData(json.data);
          toast.success("Status updated");
        }
      }
    } catch {
      toast.error("Failed to refresh status");
    } finally {
      setIsRefreshing(false);
    }
  };

  const copyRequestId = () => {
    navigator.clipboard.writeText(data.publicId);
    toast.success(`Copied Request ID: ${data.publicId}`);
  };

  const copyOfficialPhone = () => {
    navigator.clipboard.writeText(data.officialNumber);
    toast.success(`Copied Official Number: ${data.officialNumber}`);
  };

  // Determine stage progression index for timeline
  // 0: PENDING_PAYMENT, 1: PAID_AWAITING_PHOTO, 2: PHOTO_RECEIVED, 3: DELIVERED
  const getTimelineIndex = () => {
    switch (data.status) {
      case "PENDING_PAYMENT":
        return 0;
      case "PAID_AWAITING_PHOTO":
        return 1;
      case "PHOTO_RECEIVED":
        return 2;
      case "DELIVERED":
        return 3;
      default:
        return 1;
    }
  };
  const activeIndex = getTimelineIndex();

  return (
    <div className="space-y-6">
      {/* Top Main Status Card */}
      <div className="bg-surface-raised rounded-lg border border-line shadow-xs p-6 sm:p-8 text-ink">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-line">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-sans font-medium uppercase tracking-wider text-ink-muted mb-1.5">
              <Eye className="w-3.5 h-3.5 text-accent-gold stroke-[1.5]" />
              <span>Room Preview Order</span>
            </div>

            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-serif font-normal sm:font-medium text-ink tracking-tight">
                {data.status === "DELIVERED"
                  ? "Preview Delivered"
                  : data.isPaid
                  ? "Payment Received"
                  : "Order Placed"}
              </h1>
              {data.isPaid && (
                <CheckCircle2 className="w-5 h-5 text-success stroke-[2]" aria-hidden="true" />
              )}
            </div>

            {/* Request ID Monospace Chip with Copy Button */}
            <div className="mt-2 inline-flex items-center gap-2 bg-surface px-2.5 py-1 rounded-xs border border-line-strong text-xs font-mono text-ink">
              <span>Request ID: <strong>{data.publicId}</strong></span>
              <button
                type="button"
                onClick={copyRequestId}
                className="text-ink-muted hover:text-ink cursor-pointer transition-colors p-0.5"
                title="Copy Request ID"
                aria-label="Copy Request ID"
              >
                <Copy className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start">
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans text-ink-muted hover:text-ink bg-surface border border-line rounded-xs transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Selected Product Snapshot */}
        <div className="flex items-center gap-4 py-4 border-b border-line">
          {data.productImage && (
            <div className="relative w-14 h-14 rounded-xs overflow-hidden shrink-0 border border-line bg-surface">
              <Image
                src={data.productImage}
                alt={data.productName}
                fill
                className="object-cover"
                sizes="56px"
              />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-medium text-ink truncate">
              {data.productName}
            </h3>
            {data.selectedSize && (
              <p className="text-xs text-ink-muted mt-0.5">Size: {data.selectedSize}</p>
            )}
            <p className="text-xs font-mono text-ink-muted mt-0.5">
              Service Fee: ${Number(data.amount).toFixed(2)} {data.currency}
            </p>
          </div>
        </div>

        {/* Status Alert Sections */}
        {data.status === "PENDING_PAYMENT" && (
          <div className="mt-5 p-5 rounded-xs bg-surface border border-line text-ink space-y-3">
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-accent-gold shrink-0 mt-0.5 animate-pulse" />
              <div className="space-y-1">
                <h4 className="text-xs font-semibold text-ink">Awaiting Payment Confirmation</h4>
                <p className="text-xs text-ink-muted leading-relaxed">
                  We are awaiting payment confirmation ({data.formattedAmount || `${Number(data.amount).toFixed(2)} ${data.currency}`}). As soon as verified, your WhatsApp submission link will unlock automatically.
                </p>
              </div>
            </div>

            {data.paymentLinkUrl && (
              <div className="pt-1">
                <a
                  href={data.paymentLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-11 bg-accent-navy hover:bg-accent-navy-hover text-white font-sans text-xs uppercase tracking-wider font-semibold rounded-xs flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <span>Complete Payment via Payment Link ({data.formattedAmount || `${Number(data.amount).toFixed(2)} ${data.currency}`})</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}
          </div>
        )}

        {data.status === "PAID_AWAITING_PHOTO" && (
          <div className="mt-5 space-y-4">
            <div className="p-4 rounded-xs bg-[#EBF5EE] border border-[#C2E0C6] text-[#1E5A36]">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <h4 className="text-xs font-semibold">Payment Confirmed ({data.formattedAmount || `${Number(data.amount).toFixed(2)} ${data.currency}`})</h4>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Thank you. Tap the button below to send your room photo directly to our interior team on WhatsApp.
                  </p>
                </div>
              </div>
            </div>

            {/* PRIMARY CTA: WhatsApp Submission Link (Server Verified Paid) */}
            {data.whatsappUrl && (
              <div className="p-5 sm:p-6 rounded-lg bg-surface border border-line space-y-3.5">
                <div className="space-y-1">
                  <span className="text-[11px] font-sans font-semibold uppercase tracking-wider text-accent-navy flex items-center gap-1.5">
                    Step 1 of 2
                  </span>
                  <h3 className="text-lg font-serif font-normal sm:font-medium text-ink">
                    Send Your Room Photo on WhatsApp
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Click the button below to open WhatsApp with your Request ID prefilled. Attach a clear photo of the room where you plan to lay this rug.
                  </p>
                </div>

                <a
                  href={data.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <button
                    type="button"
                    className="w-full h-12 bg-[#25D366] hover:bg-[#20ba59] text-white font-sans text-xs tracking-wider uppercase font-semibold rounded-xs shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.99]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send your room photo on WhatsApp</span>
                  </button>
                </a>

                {/* Fallback Box for Desktop or Manual Messaging */}
                <div className="pt-3 border-t border-line text-xs space-y-2">
                  <p className="text-ink-muted">
                    <strong className="text-ink font-medium">Prefer to message manually?</strong> Message our official concierge desk:
                  </p>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <div className="flex-1 bg-surface-raised px-3 py-2 rounded-xs border border-line flex items-center justify-between text-ink font-mono text-xs">
                      <span>Number: {data.officialNumber}</span>
                      <button
                        type="button"
                        onClick={copyOfficialPhone}
                        className="text-ink-muted hover:text-ink transition-colors p-0.5 cursor-pointer"
                        title="Copy phone number"
                        aria-label="Copy phone number"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex-1 bg-surface-raised px-3 py-2 rounded-xs border border-line flex items-center justify-between text-ink font-mono text-xs">
                      <span>Request ID: {data.publicId}</span>
                      <button
                        type="button"
                        onClick={copyRequestId}
                        className="text-ink-muted hover:text-ink transition-colors p-0.5 cursor-pointer"
                        title="Copy Request ID"
                        aria-label="Copy Request ID"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {data.status === "PHOTO_RECEIVED" && (
          <div className="mt-5 p-4 rounded-xs bg-surface border border-line text-ink space-y-1.5">
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-accent-navy shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-semibold text-ink">
                  Room Photo Received — Visualisation in Progress
                </h4>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Our interior team has received your photo and is creating your room preview for &quot;{data.productName}&quot;.
                </p>
                <p className="text-[11px] text-ink-muted pt-0.5 font-sans">
                  Expected delivery: within 1 hour directly to your WhatsApp chat (9 AM–12 AM GST).
                </p>
              </div>
            </div>
          </div>
        )}

        {data.status === "DELIVERED" && (
          <div className="mt-5 p-5 rounded-xs bg-[#EBF5EE] border border-[#C2E0C6] text-ink space-y-3.5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-ink">
                  Your Room Preview Has Been Sent on WhatsApp
                </h4>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Our interior team has sent your high-resolution visualisation directly to your WhatsApp chat. Please check your messages.
                </p>
              </div>
            </div>

            {/* Mandatory Legal Disclaimer */}
            <p className="text-[11px] text-ink-muted italic border-t border-[#C2E0C6] pt-2">
              Illustrative visualisation. Actual colour, pile and scale may vary slightly.
            </p>

            {data.productSlug && (
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
                <Link href={`/product/${data.productSlug}`} className="w-full sm:flex-1">
                  <button
                    type="button"
                    className="w-full h-11 bg-accent-navy hover:bg-accent-navy-hover text-white text-xs font-sans uppercase tracking-wider font-medium rounded-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>View Rug Details / Add to Bag</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2]" />
                  </button>
                </Link>
                <Link href="/rugs" className="w-full sm:w-auto">
                  <button
                    type="button"
                    className="w-full sm:w-auto px-4 h-11 border border-line bg-surface-raised hover:bg-surface text-ink text-xs font-sans uppercase tracking-wider font-medium rounded-xs transition-colors cursor-pointer"
                  >
                    Explore All Rugs
                  </button>
                </Link>
              </div>
            )}
          </div>
        )}

        {data.status === "REJECTED" && (
          <div className="mt-5 p-4 rounded-xs bg-surface border border-line-strong text-ink">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-ink-muted shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-semibold text-ink">Request Closed &amp; Refunded</h4>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {data.rejectionReason || "Unable to generate preview from the provided room photo."} Your $2 payment has been refunded to your original payment method.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Vertical Status Timeline */}
      <div className="bg-surface-raised rounded-lg border border-line p-6 sm:p-8 space-y-4 text-ink">
        <h3 className="text-xs font-sans font-medium uppercase tracking-wider text-ink-muted">
          Order Progress
        </h3>

        <div className="space-y-4 pt-1">
          {/* Step 1: Payment */}
          <div className="flex items-start gap-3">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 font-medium ${
                data.isPaid
                  ? "bg-success text-white"
                  : "bg-accent-navy text-white"
              }`}
            >
              {data.isPaid ? <CheckCircle2 className="w-3.5 h-3.5" /> : "1"}
            </div>
            <div className="space-y-0.5 pt-0.5">
              <p className="text-xs font-medium text-ink">
                Payment Received ($2.00)
              </p>
              <p className="text-[11px] text-ink-muted">
                {data.paidAt
                  ? new Date(data.paidAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
                  : "Processed securely via Stripe / Razorpay"}
              </p>
            </div>
          </div>

          {/* Connector */}
          <div className="w-0.5 h-4 bg-line ms-3" />

          {/* Step 2: Photo on WhatsApp */}
          <div className="flex items-start gap-3">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 font-medium ${
                activeIndex >= 2
                  ? "bg-success text-white"
                  : activeIndex === 1
                  ? "bg-accent-navy text-white"
                  : "bg-surface border border-line text-ink-muted"
              }`}
            >
              {activeIndex >= 2 ? <CheckCircle2 className="w-3.5 h-3.5" /> : "2"}
            </div>
            <div className="space-y-0.5 pt-0.5">
              <p className="text-xs font-medium text-ink">
                Photo Received on WhatsApp
              </p>
              <p className="text-[11px] text-ink-muted">
                {data.photoReceivedAt
                  ? new Date(data.photoReceivedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
                  : "Awaiting your photo on official WhatsApp concierge"}
              </p>
            </div>
          </div>

          {/* Connector */}
          <div className="w-0.5 h-4 bg-line ms-3" />

          {/* Step 3: Visualisation in Progress */}
          <div className="flex items-start gap-3">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 font-medium ${
                activeIndex >= 3
                  ? "bg-success text-white"
                  : activeIndex === 2
                  ? "bg-accent-navy text-white"
                  : "bg-surface border border-line text-ink-muted"
              }`}
            >
              {activeIndex >= 3 ? <CheckCircle2 className="w-3.5 h-3.5" /> : "3"}
            </div>
            <div className="space-y-0.5 pt-0.5">
              <p className="text-xs font-medium text-ink">
                Visualisation in Progress
              </p>
              <p className="text-[11px] text-ink-muted">
                {data.photoReceivedAt
                  ? "Interior team is scaling and preparing your room preview"
                  : "Begins as soon as your room photo arrives"}
              </p>
            </div>
          </div>

          {/* Connector */}
          <div className="w-0.5 h-4 bg-line ms-3" />

          {/* Step 4: Delivered */}
          <div className="flex items-start gap-3">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 font-medium ${
                activeIndex === 3
                  ? "bg-success text-white"
                  : "bg-surface border border-line text-ink-muted"
              }`}
            >
              {activeIndex === 3 ? <CheckCircle2 className="w-3.5 h-3.5" /> : "4"}
            </div>
            <div className="space-y-0.5 pt-0.5">
              <p className="text-xs font-medium text-ink">
                Preview Delivered on WhatsApp
              </p>
              <p className="text-[11px] text-ink-muted">
                {data.deliveredAt
                  ? new Date(data.deliveredAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
                  : "Delivered within 1 hour of receiving your photo (9 AM–12 AM GST)"}
              </p>
            </div>
          </div>
        </div>

        {/* Privacy Note */}
        <div className="pt-4 border-t border-line flex items-center gap-2 text-[11px] text-ink-muted">
          <ShieldCheck className="w-4 h-4 text-success shrink-0" />
          <span>
            Photos are used solely to create your room visualisation preview. Read our{" "}
            <Link href="/privacy" className="underline hover:text-ink">
              Privacy Policy
            </Link>{" "}
            for data handling details.
          </span>
        </div>
      </div>
    </div>
  );
}
