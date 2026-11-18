"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { format, differenceInDays, differenceInHours } from "date-fns";
import {
  FileText,
  Download,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Send,
  HelpCircle,
  Layers,
  ChevronDown,
  Globe,
  Building,
  User,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { renderQuotationDocumentHtml } from "@/lib/quotations/document-html";
import {
  acceptPublicQuotation,
  declinePublicQuotation,
  requestPublicQuotationRevision,
} from "@/actions/public-quotations";
import { COMPANY_FACTS } from "@/lib/company-facts";

interface PublicQuotationClientProps {
  quote: any;
}

export default function PublicQuotationClient({ quote }: PublicQuotationClientProps) {
  // Modal states
  const [isAcceptModalOpen, setIsAcceptModalOpen] = useState(false);
  const [isDeclineModalOpen, setIsDeclineModalOpen] = useState(false);
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);

  // Form states
  const [signerName, setSignerName] = useState(quote.buyerName || "");
  const [signerEmail, setSignerEmail] = useState("");
  const [poNumber, setPoNumber] = useState(quote.reference || "");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [declineReason, setDeclineReason] = useState("Price too high");
  const [declineNote, setDeclineNote] = useState("");

  const [revisionNotes, setRevisionNotes] = useState("");

  // Live countdown calculation
  const validUntilDate = new Date(quote.validUntil);
  const now = new Date();
  const isExpired = validUntilDate.getTime() < now.getTime() && quote.status !== "ACCEPTED";
  const daysLeft = differenceInDays(validUntilDate, now);
  const hoursLeft = differenceInHours(validUntilDate, now) % 24;

  // WhatsApp link
  const whatsappText = encodeURIComponent(
    `Hello Knotiq Rugs, I have an inquiry regarding Quotation ${quote.quoteNumber} (${quote.buyerName || "Client"}):`
  );
  const whatsappUrl = `https://wa.me/971544829117?text=${whatsappText}`;

  // Document HTML for Desktop View
  const documentHtml = useMemo(() => {
    return renderQuotationDocumentHtml(quote, {
      includeAcceptButton: false,
    });
  }, [quote]);

  // Handle Accept
  const handleAcceptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signerName.trim() || signerName.length < 2) {
      toast.error("Please enter your full legal name as signer.");
      return;
    }
    if (!signerEmail.trim() || !signerEmail.includes("@")) {
      toast.error("Please enter a valid confirmation email address.");
      return;
    }
    if (!agreedToTerms) {
      toast.error("Please check the box agreeing to the commercial quotation terms.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await acceptPublicQuotation({
        token: quote.publicToken,
        signerName,
        signerEmail,
        poNumber: poNumber || null,
        agreedToTerms,
      });

      if (!res.success) {
        throw new Error(res.error);
      }

      toast.success(res.message || "Quotation accepted! Confirmation email sent.");
      setIsAcceptModalOpen(false);
      window.location.reload();
    } catch (err: any) {
      toast.error(err.message || "Failed to submit acceptance.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Decline
  const handleDeclineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await declinePublicQuotation({
        token: quote.publicToken,
        reason: declineReason,
        note: declineNote || null,
      });

      if (!res.success) {
        throw new Error(res.error);
      }

      toast.success("Thank you for your feedback.");
      setIsDeclineModalOpen(false);
      window.location.reload();
    } catch (err: any) {
      toast.error(err.message || "Failed to decline quotation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Revision Request
  const handleRevisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionNotes.trim() || revisionNotes.length < 5) {
      toast.error("Please describe your requested modifications (minimum 5 characters).");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await requestPublicQuotationRevision({
        token: quote.publicToken,
        notes: revisionNotes,
        requestedBy: signerName || quote.buyerName,
      });

      if (!res.success) {
        throw new Error(res.error);
      }

      toast.success(res.message || "Revision request submitted to atelier team.");
      setIsRevisionModalOpen(false);
      window.location.reload();
    } catch (err: any) {
      toast.error(err.message || "Failed to submit revision request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1B16] font-sans flex flex-col">
      {/* Top Header & Sticky Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E8E2D9] bg-[#FAF7F2]/95 backdrop-blur-md px-4 sm:px-8 py-3.5 transition-all shadow-xs">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          {/* Brand & Quote Number */}
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-[#1B2A41] text-[#FAF7F2] flex items-center justify-center font-serif text-lg font-bold">
              K
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold tracking-tight text-[#1B2A41]">
                  KNOTIQ RUGS
                </span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#F2ECE2] text-[#1F1B16] border border-[#E8E2D9]">
                  {quote.quoteNumber}
                </span>
                {quote.status === "ACCEPTED" ? (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Accepted ✓
                  </span>
                ) : quote.status === "DECLINED" ? (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                    Declined
                  </span>
                ) : isExpired ? (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                    Expired
                  </span>
                ) : (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                    Active Proposal
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#7B8494]">
                Prepared for: <strong className="text-[#1F1B16]">{quote.buyerName}</strong>
                {quote.buyerCompany ? ` (${quote.buyerCompany})` : ""}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`/api/q/${quote.publicToken}/pdf?download=true`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex"
            >
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 text-xs border-[#E8E2D9] bg-white hover:bg-[#F2ECE2]"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </Button>
            </a>

            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 text-xs text-emerald-700 border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp Us
              </Button>
            </a>

            {quote.status !== "ACCEPTED" && quote.status !== "DECLINED" && !isExpired && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsRevisionModalOpen(true)}
                  className="h-8 text-xs border-[#E8E2D9] bg-white hover:bg-[#F2ECE2]"
                >
                  Request Changes
                </Button>

                <Button
                  size="sm"
                  onClick={() => setIsAcceptModalOpen(true)}
                  className="h-8 gap-1.5 text-xs bg-[#1B2A41] hover:bg-[#283E5E] text-white font-medium shadow-sm"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Accept Quotation
                </Button>
              </>
            )}

            {isExpired && quote.status !== "ACCEPTED" && (
              <Button
                size="sm"
                onClick={() => setIsRevisionModalOpen(true)}
                className="h-8 text-xs bg-[#A88A4E] hover:bg-[#8F743E] text-white"
              >
                Request Refreshed Quote
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Countdown / Expiry Banner */}
      {!isExpired && quote.status !== "ACCEPTED" && daysLeft <= 7 && (
        <div className="bg-[#FAF3E0] border-b border-[#E8D8A6] px-4 py-2 text-center text-xs text-[#7A5B00] font-medium flex items-center justify-center gap-2">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>
            This quotation pricing is locked and valid for{" "}
            <strong>
              {daysLeft > 0 ? `${daysLeft} days and ` : ""}
              {hoursLeft} hours
            </strong>{" "}
            (Expires {format(validUntilDate, "dd MMMM yyyy")}).
          </span>
        </div>
      )}

      {isExpired && quote.status !== "ACCEPTED" && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-900 font-medium flex items-center justify-center gap-2">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
          <span>
            This quotation has expired. Raw material or exchange rate adjustments may apply. Please click
            &ldquo;Request Refreshed Quote&rdquo; to receive an updated proposal.
          </span>
        </div>
      )}

      {quote.status === "ACCEPTED" && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2.5 text-center text-xs text-emerald-900 font-medium flex items-center justify-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>
            Thank you! This quotation was formally accepted. Our bespoke atelier production team has been notified.
          </span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* Editorial A4 Vector Document View (Desktop / Tablet) */}
        <div className="hidden md:block rounded-lg shadow-xl overflow-hidden border border-[#E8E2D9] bg-white">
          <iframe
            srcDoc={documentHtml}
            title="Quotation Document"
            className="w-full min-h-[1150px] border-0"
          />
        </div>

        {/* Mobile Presentation (Responsive Cards Layout) */}
        <div className="md:hidden space-y-5">
          {/* Summary Card */}
          <div className="rounded-lg border border-[#E8E2D9] bg-white p-5 shadow-xs space-y-3">
            <span className="text-[11px] font-semibold text-[#A88A4E] uppercase tracking-wider">
              Commercial Proposal Summary
            </span>
            <div className="flex items-baseline justify-between border-b border-[#E8E2D9] pb-3">
              <div>
                <span className="text-xs text-[#7B8494] block">Grand Total</span>
                <span className="text-2xl font-serif font-bold text-[#1B2A41] num">
                  {quote.currency} {Number(quote.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              <span className="text-xs text-[#7B8494] text-right">
                Incoterm: <strong className="text-[#1F1B16]">{quote.incoterm || "DAP"}</strong>
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-[#7B8494]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-[#1F1B16] font-medium num">
                  {quote.currency} {Number(quote.subtotalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              {quote.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Courtesy Discount</span>
                  <span className="font-medium num">
                    - {quote.currency} {Number(quote.discountAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Worldwide Delivery</span>
                <span className="text-[#1F1B16] font-medium">
                  {quote.shippingAmount > 0
                    ? `${quote.currency} ${Number(quote.shippingAmount).toLocaleString()}`
                    : "Free Standard Delivery"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Advance Required ({quote.depositPercent}%)</span>
                <span className="text-[#1B2A41] font-bold num">
                  {quote.currency} {((Number(quote.totalAmount) * (quote.depositPercent || 50)) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>

          {/* Items List (Mobile) */}
          <div className="rounded-lg border border-[#E8E2D9] bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-xs font-semibold text-[#1B2A41] uppercase tracking-wider">
              Commissioned Items ({quote.items?.length || 0})
            </h2>

            <div className="divide-y divide-[#E8E2D9] space-y-3">
              {quote.items?.map((it: any, idx: number) => (
                <div key={it.id || idx} className="pt-3 first:pt-0 space-y-1.5">
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex items-start gap-2.5">
                      {it.imageUrl && (
                        <a
                          href={it.imageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 w-12 h-12 rounded border border-[#E8E2D9] overflow-hidden bg-[#FAF7F2] block"
                          title="View reference image"
                        >
                          <img
                            src={it.imageUrl}
                            alt={it.productName}
                            className="w-full h-full object-cover"
                          />
                        </a>
                      )}
                      <div>
                        <p className="font-semibold text-sm text-[#1B2A41] flex items-center gap-1.5 flex-wrap">
                          <span>{it.productName}</span>
                          {it.isCustom && (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-medium">
                              Bespoke Loom
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#7B8494]">{it.size} · {it.craft || "Hand-Knotted"}</p>
                        {it.pileHeight && (
                          <p className="text-[11px] text-[#1F1B16]">Pile Height: <strong>{it.pileHeight}</strong></p>
                        )}
                        {(it.unitAreaRate || (it.customSpecs as any)?.unitAreaRate) && (
                          <p className="text-[11px] text-[#A88A4E] font-medium">
                            Rate: {quote.currency} {Number(it.unitAreaRate || (it.customSpecs as any)?.unitAreaRate).toFixed(2)} / {(it.areaUnit || (it.customSpecs as any)?.areaUnit) === "SQ_M" ? "m²" : "sq ft"}
                          </p>
                        )}
                        {(it.approxWeight || (it.customSpecs as any)?.approxWeight) && (
                          <p className="text-[11px] text-[#7B8494]">
                            Weight: {it.approxWeight || (it.customSpecs as any)?.approxWeight}
                          </p>
                        )}
                        {it.isCustom && it.imageUrl && (
                          <p className="text-[10px] text-[#A88A4E] font-medium">📷 Client Design Reference Attached</p>
                        )}
                      </div>
                    </div>
                    <span className="font-bold text-sm text-[#1F1B16] num shrink-0">
                      {quote.currency} {Number(it.lineTotal).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  {it.description && (
                    <p className="text-xs text-[#7B8494]">{it.description}</p>
                  )}
                  {it.leadTimeWeeks && (
                    <p className="text-[11px] text-[#A88A4E]">Lead time: {it.leadTimeWeeks}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Bespoke Visual Reference Gallery (Mobile) */}
          {quote.items?.some((it: any) => it.imageUrl) && (
            <div className="rounded-lg border border-[#E8E2D9] bg-white p-5 shadow-xs space-y-3">
              <h2 className="text-xs font-semibold text-[#1B2A41] uppercase tracking-wider">
                Bespoke Design References
              </h2>
              <div className="space-y-3">
                {quote.items
                  .filter((it: any) => it.imageUrl)
                  .map((it: any, idx: number) => (
                    <div
                      key={it.id || idx}
                      className="flex items-center gap-3 p-2 rounded bg-[#FAF7F2] border border-[#E8E2D9]"
                    >
                      <a
                        href={it.imageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 block"
                        title="View high-resolution reference"
                      >
                        <img
                          src={it.imageUrl}
                          alt={it.productName}
                          className="w-16 h-16 object-cover rounded border border-[#E2D9CB]"
                        />
                      </a>
                      <div className="text-xs">
                        <p className="font-semibold text-[#1B2A41]">{it.productName}</p>
                        <p className="text-[11px] text-[#7B8494]">{it.size}</p>
                        <span className="text-[10px] text-[#A88A4E] font-medium">
                          {it.isCustom ? "Client reference artwork" : "Product catalog reference"}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Terms & Notes (Mobile) */}
          <div className="rounded-lg border border-[#E8E2D9] bg-white p-5 shadow-xs space-y-3 text-xs">
            <h2 className="text-xs font-semibold text-[#1B2A41] uppercase tracking-wider">
              Atelier Terms & Guarantee
            </h2>
            <p className="text-[#7B8494] leading-relaxed">
              {quote.termsSnapshot || "Standard Knotiq Rugs international terms apply. 14 days inspection for standard pieces. Handcrafted tolerances of up to ±3% apply."}
            </p>
          </div>
        </div>

        {/* Contact Atelier Card */}
        <div className="rounded-lg border border-[#E8E2D9] bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#1B2A41]">
              Questions about this proposal?
            </h3>
            <p className="text-xs text-[#7B8494] mt-0.5">
              Our trade desk and master rug consultants are available worldwide via WhatsApp and Email.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a href={whatsappUrl} target="_blank" rel="noreferrer">
              <Button size="sm" className="bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs gap-1.5">
                <MessageCircle className="h-4 w-4" />
                WhatsApp Trade Desk
              </Button>
            </a>
            <a href={`mailto:${COMPANY_FACTS.identity.supportEmail}`}>
              <Button variant="outline" size="sm" className="text-xs border-[#E8E2D9]">
                Email Us
              </Button>
            </a>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E8E2D9] bg-[#FAF7F2] py-8 text-center text-xs text-[#7B8494] mt-auto">
        <p className="font-serif text-sm font-semibold text-[#1B2A41]">
          {COMPANY_FACTS.identity.legalName}
        </p>
        <p className="mt-1">
          Bespoke Hand-Knotted & Hand-Tufted Rugs · Bhadohi, India & Dubai, UAE
        </p>
        <p className="text-[11px] mt-2">
          Export License #{COMPANY_FACTS.identity.exportRegistrations.licenseNo} · GSTIN: {COMPANY_FACTS.identity.exportRegistrations.gstin}
        </p>
      </footer>

      {/* Accept Quotation Modal */}
      <Dialog open={isAcceptModalOpen} onOpenChange={setIsAcceptModalOpen}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#1B2A41] font-serif text-lg">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              Formally Accept Quotation
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAcceptSubmit} className="space-y-4 py-2">
            <div>
              <Label className="text-xs">Full Legal Signer Name *</Label>
              <Input
                required
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                placeholder="e.g. Eleanor Vance"
                className="h-8 text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Signer Email Address (for confirmation) *</Label>
              <Input
                type="email"
                required
                value={signerEmail}
                onChange={(e) => setSignerEmail(e.target.value)}
                placeholder="eleanor@vanceinteriors.com"
                className="h-8 text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs">Client PO Number / Reference (Optional)</Label>
              <Input
                value={poNumber}
                onChange={(e) => setPoNumber(e.target.value)}
                placeholder="e.g. PO-2026-99"
                className="h-8 text-xs mt-1"
              />
            </div>

            <div className="pt-2 border-t">
              <label className="flex items-start gap-2.5 text-xs text-[#1F1B16] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#1B2A41] focus:ring-[#1B2A41]"
                />
                <span className="leading-snug">
                  I accept Quotation <strong>{quote.quoteNumber}</strong> for{" "}
                  <strong>
                    {quote.currency} {Number(quote.totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </strong>{" "}
                  under Incoterm <strong>{quote.incoterm || "DAP"}</strong> and agree to the specified
                  specifications and payment schedule.
                </span>
              </label>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsAcceptModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting || !agreedToTerms}
                className="bg-[#1B2A41] hover:bg-[#283E5E] text-white"
              >
                {isSubmitting ? "Confirming..." : "Confirm & Accept Quotation"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Request Revision Modal */}
      <Dialog open={isRevisionModalOpen} onOpenChange={setIsRevisionModalOpen}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#1B2A41] font-serif text-lg">
              <Layers className="h-5 w-5 text-[#A88A4E]" />
              Request Modifications / Refreshed Quote
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleRevisionSubmit} className="space-y-4 py-2">
            <div>
              <Label className="text-xs">What changes would you like us to make?</Label>
              <Textarea
                rows={4}
                required
                placeholder="e.g. Please resize Rug #1 to 9x12 ft, adjust colorway to match SW 7005 Pure White, or update shipping address..."
                value={revisionNotes}
                onChange={(e) => setRevisionNotes(e.target.value)}
                className="text-xs mt-1"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsRevisionModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSubmitting}
                className="bg-[#A88A4E] hover:bg-[#8F743E] text-white"
              >
                {isSubmitting ? "Submitting..." : "Send Request to Atelier"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Decline Modal */}
      <Dialog open={isDeclineModalOpen} onOpenChange={setIsDeclineModalOpen}>
        <DialogContent className="sm:max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-700 font-serif text-lg">
              <XCircle className="h-5 w-5 text-rose-600" />
              Decline Proposal
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleDeclineSubmit} className="space-y-4 py-2">
            <div>
              <Label className="text-xs">Reason for Declining</Label>
              <Select value={declineReason} onValueChange={setDeclineReason}>
                <SelectTrigger className="h-8 text-xs mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Price too high">Price exceeded project budget</SelectItem>
                  <SelectItem value="Lead time too long">Lead time too long for installation deadline</SelectItem>
                  <SelectItem value="Selected competitor">Selected another supplier / artisan</SelectItem>
                  <SelectItem value="Project cancelled">Project or client order cancelled</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs">Additional Feedback (Optional)</Label>
              <Textarea
                rows={3}
                placeholder="Your feedback helps us refine our craftsmanship and offerings..."
                value={declineNote}
                onChange={(e) => setDeclineNote(e.target.value)}
                className="text-xs mt-1"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDeclineModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                variant="destructive"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Declining..." : "Confirm Decline"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
