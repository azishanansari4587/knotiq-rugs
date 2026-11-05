"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  FileText,
  ArrowLeft,
  Edit3,
  Copy,
  Download,
  Send,
  RefreshCw,
  CheckCircle2,
  XCircle,
  ShoppingCart,
  Eye,
  Clock,
  Layers,
  Building,
  User,
  Mail,
  Phone,
  Globe,
  MapPin,
  Calendar,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  CreditCard,
  MessageCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import StatusBadge from "@/components/admin/ui/StatusBadge";
import {
  createQuotationRevisionAction,
  duplicateQuotationAction,
  updateQuotationStatusAdmin,
  convertQuotationToOrderAction,
  sendQuotationEmailAction,
} from "@/actions/admin-quotations";
import { COMPANY_FACTS } from "@/lib/company-facts";

interface QuotationDetailClientProps {
  quote: any;
}

export default function QuotationDetailClient({ quote }: QuotationDetailClientProps) {
  const router = useRouter();

  // Email modal state
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailRecipient, setEmailRecipient] = useState(quote.buyerEmail || "");
  const [emailSubject, setEmailSubject] = useState(
    `Quotation ${quote.quoteNumber} — Knotiq Rugs Bespoke Atelier`
  );
  const [emailCustomMessage, setEmailCustomMessage] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Status Stepper Data
  const steps = [
    {
      key: "DRAFT",
      label: "Draft Created",
      timestamp: quote.createdAt,
      isDone: true,
    },
    {
      key: "SENT",
      label: "Sent to Buyer",
      timestamp: quote.sentAt,
      isDone: Boolean(quote.sentAt) || ["SENT", "VIEWED", "ACCEPTED"].includes(quote.status),
    },
    {
      key: "VIEWED",
      label: "Viewed by Client",
      timestamp: quote.viewedAt,
      isDone: Boolean(quote.viewedAt) || ["VIEWED", "ACCEPTED"].includes(quote.status),
    },
    {
      key: "ACCEPTED",
      label: quote.status === "DECLINED" ? "Declined" : quote.status === "EXPIRED" ? "Expired" : "Accepted",
      timestamp: quote.status === "ACCEPTED" ? quote.updatedAt : null,
      isDone: quote.status === "ACCEPTED",
      isFailed: ["DECLINED", "EXPIRED", "CANCELLED"].includes(quote.status),
    },
  ];

  // Actions
  const handleCopyLink = () => {
    if (!quote.publicToken) {
      toast.error("Quotation public token is missing.");
      return;
    }
    const url = `${window.location.origin}/q/${quote.publicToken}`;
    navigator.clipboard.writeText(url);
    toast.success("Buyer link copied to clipboard");
  };

  const handleRevise = async () => {
    const reason = prompt(
      `Enter reason for revision ${quote.quoteNumber}-R (e.g. "Adjusted sizing and added 10% trade courtesy"):`
    );
    if (reason === null) return;

    const promise = createQuotationRevisionAction(quote.id, reason || "Revised by admin");
    toast.promise(promise, {
      loading: "Creating revision...",
      success: (res) => {
        if (!res.success) throw new Error(res.message);
        const q = (res as any).quote; router.push(`/admin/quotations/${q.id}/edit`);
        return `Created revision ${q.quoteNumber}`;
      },
      error: (err) => err.message || "Failed to create revision",
    });
  };

  const handleDuplicate = async () => {
    const promise = duplicateQuotationAction(quote.id);
    toast.promise(promise, {
      loading: "Cloning quotation...",
      success: (res) => {
        if (!res.success) throw new Error(res.message);
        const q = (res as any).quote; router.push(`/admin/quotations/${q.id}/edit`);
        return `Created clone ${q.quoteNumber}`;
      },
      error: (err) => err.message || "Failed to duplicate quote",
    });
  };

  const handleStatusChange = async (newStatus: any, label: string) => {
    const promise = updateQuotationStatusAdmin(quote.id, newStatus);
    toast.promise(promise, {
      loading: `Updating to ${label}...`,
      success: (res) => {
        if (!res.success) throw new Error(res.message);
        router.refresh();
        return `Quotation marked as ${label}`;
      },
      error: (err) => err.message || "Failed to update status",
    });
  };

  const handleConvertToOrder = async () => {
    if (!confirm("Are you sure you want to convert this quotation into an active customer order?")) {
      return;
    }
    const promise = convertQuotationToOrderAction(quote.id);
    toast.promise(promise, {
      loading: "Creating order...",
      success: (res) => {
        if (!res.success) throw new Error(res.message);
        router.push(`/admin/orders/${res.orderId}`);
        return `Converted to Order #${res.orderNumber}`;
      },
      error: (err) => err.message || "Failed to convert",
    });
  };

  const handleSendEmail = async () => {
    if (!emailRecipient || !emailRecipient.includes("@")) {
      toast.error("Please provide a valid recipient email.");
      return;
    }

    setIsSendingEmail(true);
    try {
      const res = await sendQuotationEmailAction(quote.id, {
        customSubject: emailSubject,
        customMessage: emailCustomMessage,
      });

      if (!res.success) throw new Error(res.message || "Failed to send email");

      setIsEmailModalOpen(false);
      toast.success(`Quotation successfully emailed to ${emailRecipient}`);
      router.refresh();
    } catch (e: any) {
      toast.error(e.message || "Failed to dispatch email");
    } finally {
      setIsSendingEmail(false);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello ${quote.buyerName || "Client"}, here is your Knotiq Rugs Quotation ${quote.quoteNumber} for your review: ${
      typeof window !== "undefined" ? window.location.origin : ""
    }/q/${quote.publicToken}`
  );
  const whatsappUrl = quote.buyerPhone
    ? `https://wa.me/${quote.buyerPhone.replace(/[^0-9]/g, "")}?text=${whatsappMessage}`
    : `https://wa.me/?text=${whatsappMessage}`;

  return (
    <div className="space-y-6 p-6 max-w-[1500px] mx-auto pb-16">
      {/* Top Breadcrumb & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/quotations"
            className="p-2 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-foreground num">
                {quote.quoteNumber}
              </h1>
              {quote.version > 1 && (
                <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground">
                  Rev v{quote.version}
                </span>
              )}
              <StatusBadge status={quote.status} />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Issued: {quote.issueDate ? format(new Date(quote.issueDate), "dd MMMM yyyy") : format(new Date(quote.createdAt), "dd MMMM yyyy")} · Valid until:{" "}
              {quote.validUntil ? format(new Date(quote.validUntil), "dd MMMM yyyy") : "Open"}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {["DRAFT", "REVISION_REQUESTED"].includes(quote.status) && (
            <Link href={`/admin/quotations/${quote.id}/edit`}>
              <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs">
                <Edit3 className="h-3.5 w-3.5" />
                Edit Composer
              </Button>
            </Link>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={handleCopyLink}
            className="gap-1.5 h-8 text-xs"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Link
          </Button>

          <a href={`/api/admin/quotations/${quote.id}/pdf`} target="_blank" rel="noreferrer">
            <Button size="sm" variant="outline" className="gap-1.5 h-8 text-xs">
              <Download className="h-3.5 w-3.5" />
              Print / PDF
            </Button>
          </a>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsEmailModalOpen(true)}
            className="gap-1.5 h-8 text-xs text-blue-600 border-blue-200 hover:bg-blue-50"
          >
            <Send className="h-3.5 w-3.5" />
            Send Email
          </Button>

          <a href={whatsappUrl} target="_blank" rel="noreferrer">
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 h-8 text-xs text-emerald-600 border-emerald-200 hover:bg-emerald-50"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </Button>
          </a>

          <Button
            size="sm"
            variant="outline"
            onClick={handleRevise}
            className="gap-1.5 h-8 text-xs"
          >
            <Layers className="h-3.5 w-3.5" />
            Revise (-R2)
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={handleDuplicate}
            className="gap-1.5 h-8 text-xs"
          >
            <Copy className="h-3.5 w-3.5" />
            Duplicate
          </Button>

          {quote.status !== "ACCEPTED" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleStatusChange("ACCEPTED", "Accepted")}
              className="gap-1.5 h-8 text-xs text-emerald-600 border-emerald-200 hover:bg-emerald-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark Accepted
            </Button>
          )}

          {quote.status === "ACCEPTED" && (
            <Button
              size="sm"
              onClick={handleConvertToOrder}
              className="gap-1.5 h-8 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Convert to Order
            </Button>
          )}
        </div>
      </div>

      {/* Visual Status Stepper */}
      <div className="rounded-lg border bg-card p-5 shadow-xs">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
          Quotation Lifecycle & Buyer Audit Stepper
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {steps.map((st, i) => {
            const isCompleted = st.isDone;
            const isFailed = st.isFailed;

            return (
              <div
                key={st.key}
                className={`relative p-3.5 rounded-lg border transition-all ${
                  isFailed
                    ? "border-rose-300 bg-rose-50/50"
                    : isCompleted
                    ? "border-emerald-300 bg-emerald-50/40"
                    : "border-border bg-muted/20 opacity-70"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isFailed
                        ? "bg-rose-600 text-white"
                        : isCompleted
                        ? "bg-emerald-600 text-white"
                        : "bg-muted-foreground/30 text-foreground"
                    }`}
                  >
                    {isFailed ? "✕" : isCompleted ? "✓" : i + 1}
                  </div>
                  <span className="text-xs font-semibold text-foreground">{st.label}</span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-2 num">
                  {st.timestamp ? format(new Date(st.timestamp), "dd MMM yyyy, HH:mm") : "Pending"}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2-Column Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Items & Commercial Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          {/* Line Items Card */}
          <div className="rounded-lg border bg-card overflow-hidden shadow-xs">
            <div className="px-5 py-3.5 border-b bg-muted/30 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                Line Items ({quote.items?.length || 0})
              </h2>
              <span className="text-xs text-muted-foreground">
                Incoterm: <strong className="text-foreground">{quote.incoterm || "DAP"}</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b bg-muted/10 text-[11px] font-semibold text-muted-foreground uppercase">
                    <th className="py-2.5 px-4">Item Details</th>
                    <th className="py-2.5 px-3">Dimensions</th>
                    <th className="py-2.5 px-3">Craft & Material</th>
                    <th className="py-2.5 px-3 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-right">Unit Price</th>
                    <th className="py-2.5 px-4 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {quote.items?.map((it: any, idx: number) => {
                    const lineTotal =
                      Number(it.lineTotal) ||
                      Number(it.totalPrice) ||
                      Math.max(0, (it.quantity || 1) * (it.unitPrice || 0) - (it.lineDiscount || 0));

                    return (
                      <tr key={it.id || idx} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-start gap-3">
                            {it.imageUrl ? (
                              <a
                                href={it.imageUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="shrink-0 relative group block w-12 h-12 rounded border border-border overflow-hidden bg-muted hover:ring-2 hover:ring-primary/40 transition-all"
                                title="Click to open full-resolution design reference"
                              >
                                <img
                                  src={it.imageUrl}
                                  alt={it.productName}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                />
                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                                  <ExternalLink className="h-3 w-3" />
                                </div>
                              </a>
                            ) : (
                              <div className="shrink-0 w-12 h-12 rounded border border-dashed border-muted-foreground/30 bg-muted/20 flex items-center justify-center text-[10px] text-muted-foreground font-semibold">
                                RUG
                              </div>
                            )}

                            <div>
                              <div className="font-semibold text-foreground flex items-center gap-1.5 flex-wrap">
                                <span>{it.productName}</span>
                                {it.isCustom && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-medium">
                                    Bespoke Loom
                                  </span>
                                )}
                                {it.isCustom && it.imageUrl && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-300 font-semibold flex items-center gap-0.5">
                                    📷 Buyer Ref
                                  </span>
                                )}
                              </div>
                              {it.description && (
                                <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                                  {it.description}
                                </p>
                              )}
                              {it.collection && (
                                <p className="text-[10px] text-primary/80 mt-0.5">
                                  Collection: {it.collection}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-foreground whitespace-nowrap">
                          <div>{it.size}</div>
                          {it.color && (
                            <span className="block text-[11px] text-muted-foreground">{it.color}</span>
                          )}
                          {(it.unitAreaRate || (it.customSpecs as any)?.unitAreaRate) && (
                            <span className="block text-[10px] text-amber-700 dark:text-amber-400 font-medium mt-0.5">
                              {quote.currency} {Number(it.unitAreaRate || (it.customSpecs as any)?.unitAreaRate).toFixed(2)} / {(it.areaUnit || (it.customSpecs as any)?.areaUnit) === "SQ_M" ? "m²" : "sq ft"}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-muted-foreground">
                          <span>{it.craft || "Hand-Knotted"}</span>
                          {it.material && (
                            <span className="block text-[10px] text-muted-foreground/80">{it.material}</span>
                          )}
                          {it.pileHeight && (
                            <span className="block text-[10px] text-foreground font-medium mt-0.5">
                              Pile: {it.pileHeight}
                            </span>
                          )}
                          {(it.approxWeight || (it.customSpecs as any)?.approxWeight) && (
                            <span className="block text-[10px] text-muted-foreground mt-0.5">
                              Weight: {it.approxWeight || (it.customSpecs as any)?.approxWeight}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center font-semibold text-foreground num">
                          {it.quantity}
                        </td>
                        <td className="py-3 px-3 text-right text-foreground num">
                          {quote.currency} {Number(it.unitPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-foreground num">
                          {quote.currency} {lineTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Financial Summary Calculation Breakdown */}
            <div className="p-5 border-t bg-muted/10 flex justify-end">
              <div className="w-full sm:w-80 space-y-2 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-medium text-foreground num">
                    {quote.currency} {Number(quote.subtotalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                {quote.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount {quote.discountType === "PERCENT" ? `(${quote.discountValue}%)` : ""}</span>
                    <span className="font-medium num">
                      - {quote.currency} {Number(quote.discountAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                {quote.packingCharge > 0 && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Packing & Crating</span>
                    <span className="font-medium text-foreground num">
                      + {quote.currency} {Number(quote.packingCharge).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-muted-foreground">
                  <span>International Delivery ({quote.incoterm || "DAP"})</span>
                  <span className="font-medium text-foreground num">
                    {quote.shippingAmount > 0
                      ? `+ ${quote.currency} ${Number(quote.shippingAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                      : "FREE worldwide"}
                  </span>
                </div>

                {quote.insuranceAmount > 0 ? (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Transit Insurance</span>
                    <span className="font-medium text-foreground num">
                      + {quote.currency} {Number(quote.insuranceAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between text-muted-foreground text-[11px]">
                    <span>Transit Insurance</span>
                    <span>Quoted on request</span>
                  </div>
                )}

                {quote.taxAmount > 0 ? (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax ({quote.taxRate}%)</span>
                    <span className="font-medium text-foreground num">
                      + {quote.currency} {Number(quote.taxAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between text-muted-foreground text-[11px]">
                    <span>Taxation</span>
                    <span>Export Zero-Rated (0% under LUT)</span>
                  </div>
                )}

                <div className="border-t pt-2 flex justify-between text-sm font-bold text-foreground">
                  <span>Total Amount</span>
                  <span className="text-primary text-base num">
                    {quote.currency} {Number(quote.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                {quote.totalInWords && (
                  <p className="text-[10px] text-muted-foreground italic text-right">
                    {quote.totalInWords}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Buyer Design Reference / Artwork Gallery */}
          {quote.items?.some((it: any) => it.imageUrl) && (
            <div className="rounded-lg border bg-card p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between border-b pb-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground flex items-center gap-2">
                  <span className="text-base">📷</span>
                  Buyer Design Reference Artwork ({quote.items.filter((it: any) => it.imageUrl).length})
                </h2>
                <span className="text-[11px] text-muted-foreground">
                  Atelier Loom Calibration
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {quote.items
                  .filter((it: any) => it.imageUrl)
                  .map((it: any, idx: number) => (
                    <div
                      key={it.id || idx}
                      className="rounded border p-3 bg-muted/20 flex gap-3 items-start"
                    >
                      <a
                        href={it.imageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 w-20 h-20 rounded border border-border overflow-hidden bg-background relative group"
                        title="Click to view full image"
                      >
                        <img
                          src={it.imageUrl}
                          alt={it.productName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                          <ExternalLink className="h-4 w-4" />
                        </div>
                      </a>
                      <div className="space-y-1 text-xs">
                        <p className="font-semibold text-foreground">{it.productName}</p>
                        <p className="text-muted-foreground text-[11px]">
                          {it.size} · {it.color || "Custom Palette"}
                        </p>
                        <span className="inline-block text-[10px] font-medium px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                          {it.isCustom ? "Client Design Reference" : "Catalog Reference"}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Logistics, Incoterms & Payment Terms */}
          <div className="rounded-lg border bg-card p-5 space-y-4 shadow-xs">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Globe className="h-4 w-4 text-blue-600" />
              Logistics & Payment Schedule
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 rounded bg-muted/30">
                <span className="text-[11px] text-muted-foreground block">Incoterm</span>
                <span className="font-bold text-foreground text-sm">{quote.incoterm || "DAP"}</span>
                <span className="text-[10px] text-muted-foreground block mt-0.5">
                  Delivered at Place
                </span>
              </div>

              <div className="p-3 rounded bg-muted/30">
                <span className="text-[11px] text-muted-foreground block">Destination Port</span>
                <span className="font-semibold text-foreground text-xs">
                  {quote.deliveryPort || "Standard Door Delivery"}
                </span>
              </div>

              <div className="p-3 rounded bg-muted/30">
                <span className="text-[11px] text-muted-foreground block">Advance Deposit</span>
                <span className="font-bold text-foreground text-sm num">{quote.depositPercent || 50}%</span>
                <span className="text-[10px] text-muted-foreground block mt-0.5">Order Confirmation</span>
              </div>

              <div className="p-3 rounded bg-muted/30">
                <span className="text-[11px] text-muted-foreground block">Production Lead Time</span>
                <span className="font-semibold text-foreground text-xs">
                  {quote.leadTimeWeeks || "10-12 Weeks"}
                </span>
              </div>
            </div>

            {quote.paymentTerms && (
              <div className="border-t pt-3 text-xs">
                <span className="font-medium text-foreground block">Payment Terms:</span>
                <p className="text-muted-foreground mt-0.5">{quote.paymentTerms}</p>
              </div>
            )}

            {quote.coverNote && (
              <div className="border-t pt-3 text-xs">
                <span className="font-medium text-foreground block">Cover Note to Buyer:</span>
                <p className="text-muted-foreground mt-0.5 italic bg-muted/20 p-2.5 rounded">
                  &ldquo;{quote.coverNote}&rdquo;
                </p>
              </div>
            )}
          </div>

          {/* Versions History & Revisions */}
          {quote.versions && quote.versions.length > 0 && (
            <div className="rounded-lg border bg-card p-5 space-y-3 shadow-xs">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Layers className="h-4 w-4 text-purple-600" />
                Version History Snapshot ({quote.versions.length})
              </h2>

              <div className="divide-y divide-border text-xs">
                {quote.versions.map((ver: any) => (
                  <div key={ver.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-foreground font-mono">
                        v{ver.versionNumber}
                      </span>
                      <span className="text-muted-foreground ml-2">
                        {ver.changeReason || "Quotation snapshot recorded"}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-foreground num">
                        {quote.currency} {Number(ver.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                      <span className="text-[10px] text-muted-foreground block num">
                        {format(new Date(ver.createdAt), "dd MMM yyyy, HH:mm")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Column: Client Snapshot & Activity Trail */}
        <div className="space-y-6">
          {/* Client Profile Card */}
          <div className="rounded-lg border bg-card p-5 space-y-3.5 shadow-xs">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              Client Profile
            </h2>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-[11px] text-muted-foreground block">Client Name</span>
                <p className="font-bold text-foreground text-sm">{quote.buyerName || "—"}</p>
                {quote.buyerCompany && (
                  <p className="text-muted-foreground font-medium">{quote.buyerCompany}</p>
                )}
              </div>

              <div>
                <span className="text-[11px] text-muted-foreground block">Email</span>
                <a
                  href={`mailto:${quote.buyerEmail}`}
                  className="text-primary hover:underline font-medium"
                >
                  {quote.buyerEmail}
                </a>
              </div>

              {quote.buyerPhone && (
                <div>
                  <span className="text-[11px] text-muted-foreground block">Phone</span>
                  <a
                    href={`tel:${quote.buyerPhone}`}
                    className="text-foreground hover:underline font-mono"
                  >
                    {quote.buyerPhone}
                  </a>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 pt-1 border-t">
                <div>
                  <span className="text-[10px] text-muted-foreground block">Buyer Type</span>
                  <span className="font-medium text-foreground">
                    {quote.buyerType ? quote.buyerType.replace(/_/g, " ") : "RETAIL"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block">Country</span>
                  <span className="font-mono font-medium text-foreground">
                    {quote.buyerCountry || "US"}
                  </span>
                </div>
              </div>

              {quote.buyerTaxId && (
                <div>
                  <span className="text-[10px] text-muted-foreground block">Tax / VAT ID</span>
                  <span className="font-mono text-foreground">{quote.buyerTaxId}</span>
                </div>
              )}

              {quote.shippingAddress && (
                <div className="pt-2 border-t">
                  <span className="text-[11px] text-muted-foreground block flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> Delivery Address
                  </span>
                  <p className="text-muted-foreground mt-0.5 leading-relaxed">
                    {quote.shippingAddress.addressLine1}
                    {quote.shippingAddress.city ? `, ${quote.shippingAddress.city}` : ""}
                    {quote.shippingAddress.state ? `, ${quote.shippingAddress.state}` : ""}
                    {quote.shippingAddress.postalCode ? ` ${quote.shippingAddress.postalCode}` : ""}
                    {quote.shippingAddress.country ? `, ${quote.shippingAddress.country}` : ""}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Secure Online Portal Link Card */}
          <div className="rounded-lg border bg-card p-5 space-y-3 shadow-xs">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Online Buyer Portal Access
            </h2>

            <div className="p-2.5 rounded bg-muted/40 text-xs font-mono break-all text-muted-foreground">
              {typeof window !== "undefined" ? window.location.origin : ""}/q/{quote.publicToken}
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Eye className="h-4 w-4 text-primary" />
                <span>
                  Views: <strong className="text-foreground">{quote.viewCount || 0}</strong>
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyLink}
                className="h-7 text-xs gap-1"
              >
                <Copy className="h-3 w-3" />
                Copy Link
              </Button>
            </div>
          </div>

          {/* Activity Timeline Card */}
          <div className="rounded-lg border bg-card p-5 space-y-3.5 shadow-xs">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Audit Activity Timeline
            </h2>

            <div className="space-y-4">
              {quote.activities && quote.activities.length > 0 ? (
                quote.activities.map((act: any, i: number) => (
                  <div key={act.id || i} className="flex items-start gap-2.5 text-xs">
                    <div className="h-2 w-2 rounded-full bg-primary mt-1.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-foreground">
                          {act.action?.replace(/_/g, " ")}
                        </span>
                        <span className="text-[10px] text-muted-foreground num">
                          {format(new Date(act.createdAt), "dd MMM, HH:mm")}
                        </span>
                      </div>
                      <p className="text-muted-foreground mt-0.5">{act.note}</p>
                      {act.actorName && (
                        <p className="text-[10px] text-muted-foreground/80 mt-0.5">
                          By: {act.actorName}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground italic">No activities logged yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Email Send Modal */}
      <Dialog open={isEmailModalOpen} onOpenChange={setIsEmailModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              Dispatch Quotation Email
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs">Recipient Email Address</Label>
              <Input
                type="email"
                value={emailRecipient}
                onChange={(e) => setEmailRecipient(e.target.value)}
                className="h-8 text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Subject Line</Label>
              <Input
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                className="h-8 text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Personal Note to Client</Label>
              <Textarea
                rows={3}
                placeholder="Include custom remarks or scheduling notes..."
                value={emailCustomMessage}
                onChange={(e) => setEmailCustomMessage(e.target.value)}
                className="text-xs mt-1"
              />
            </div>

            <div className="rounded bg-muted/50 p-2 text-xs text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Attaches A4 PDF and includes buyer link with one-click acceptance.</span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsEmailModalOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSendEmail}
              disabled={isSendingEmail}
              className="gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Send className="h-3.5 w-3.5" />
              {isSendingEmail ? "Dispatching..." : "Send Email"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
