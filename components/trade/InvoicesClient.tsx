"use client";

import React, { useState, useTransition } from "react";
import { uploadPaymentProof } from "@/actions/trade-portal";
import {
  CreditCard,
  Download,
  UploadCloud,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  FileText,
  Copy,
  Check,
  Loader2,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  PageHeader,
  StatusBadge,
  EmptyState,
  FileUploader,
} from "@/components/trade/ui";

interface InvoicesClientProps {
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    orderNumber: string | null;
    buyerPoNumber: string | null;
    type: string;
    status: string;
    currency: string;
    subtotalAmount: number;
    taxAmount: number;
    shippingAmount: number;
    totalAmount: number;
    amountPaid: number;
    balanceDue: number;
    dueDate: string;
    issuedDate: string;
    pdfUrl: string | null;
    bankDetails: any;
    payments: Array<{
      id: string;
      amount: number;
      currency: string;
      referenceNumber: string;
      status: string;
      proofFileUrl: string | null;
      createdAt: string;
    }>;
  }>;
  totalOutstanding: number;
  currency: string;
  creditLimit: number | null;
  availableCredit: number | null;
}

export function InvoicesClient({
  invoices,
  totalOutstanding,
  currency,
  creditLimit,
  availableCredit,
}: InvoicesClientProps) {
  const router = useRouter();

  const [selectedInvoiceForProof, setSelectedInvoiceForProof] = useState<any | null>(null);
  const [wireRefNumber, setWireRefNumber] = useState("");
  const [wireAmount, setWireAmount] = useState<number>(0);
  const [proofFileUrl, setProofFileUrl] = useState("");
  const [paymentNotes, setPaymentNotes] = useState("");

  const [copiedBankField, setCopiedBankField] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [actionError, setActionError] = useState<string | null>(null);

  const bankInfo = {
    beneficiary: "Knotiq Rugs Atelier FZE",
    bankName: "Standard Chartered Bank (UAE) / HDFC Bank (India)",
    iban: "AE450260000000123456789",
    swift: "SCBLAEADXXX",
    accountNumber: "01-1234567-01",
    branch: "Downtown Dubai Corporate Financial Hub",
    referenceInstruction: "Always include Invoice # in wire payment reference",
  };

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBankField(field);
    setTimeout(() => setCopiedBankField(null), 2000);
  };

  const handleOpenProofModal = (inv: any) => {
    setSelectedInvoiceForProof(inv);
    setWireAmount(inv.balanceDue);
    setWireRefNumber("");
    setProofFileUrl("");
    setPaymentNotes("");
    setActionError(null);
  };

  const handleProofSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoiceForProof || !wireRefNumber.trim() || wireAmount <= 0) return;
    setActionError(null);

    startTransition(async () => {
      try {
        await uploadPaymentProof({
          invoiceId: selectedInvoiceForProof.id,
          referenceNumber: wireRefNumber.trim(),
          amount: wireAmount,
          proofFileUrl: proofFileUrl.trim() || "https://knotiq.storage/proofs/remittance-advice.pdf",
          notes: paymentNotes.trim() || undefined,
        });

        toast.success("Remittance proof uploaded successfully. Finance desk will verify within 1 business day.");
        setSelectedInvoiceForProof(null);
        router.refresh();
      } catch (err: any) {
        setActionError(err.message || "Failed to submit payment proof.");
      }
    });
  };

  return (
    <div className="space-y-8 max-w-6xl pb-12">
      {/* Header */}
      <PageHeader
        eyebrow="Settlements & Invoicing"
        title="Invoices & Payments"
        description="Review commercial and proforma invoices, obtain international wire instructions, upload payment advice, and monitor approved revolving credit facilities."
      />

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block mb-1">
            Total Outstanding Due
          </span>
          <span className="font-serif text-3xl font-bold text-amber-600 dark:text-amber-400 block tabular-nums">
            {currency} {totalOutstanding.toLocaleString()}
          </span>
          <span className="text-[11px] text-stone-400 mt-1 block">
            Across {invoices.filter((i) => i.status !== "PAID").length} open invoices
          </span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block mb-1">
            Trade Credit Facility
          </span>
          <span className="font-serif text-3xl font-bold text-stone-900 dark:text-stone-100 block tabular-nums">
            {creditLimit ? `${currency} ${creditLimit.toLocaleString()}` : "Advance Wire"}
          </span>
          <span className="text-[11px] text-stone-400 mt-1 block">
            {creditLimit ? "Approved revolving credit line" : "Net 30 terms upon application"}
          </span>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block mb-1">
            Available Credit
          </span>
          <span className="font-serif text-3xl font-bold text-emerald-600 dark:text-emerald-400 block tabular-nums">
            {availableCredit !== null ? `${currency} ${availableCredit.toLocaleString()}` : "N/A"}
          </span>
          <span className="text-[11px] text-stone-400 mt-1 block">
            Remaining limit for immediate dispatch
          </span>
        </div>
      </div>

      {/* Bank Wire Instructions Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-4 border-b border-stone-100 dark:border-stone-800">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100">
              International Bank Wire Transfer Instructions
            </h3>
            <span className="text-xs text-stone-400">
              Direct settlement account for USD / EUR / AED multi-currency trade payments.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-stone-50/70 dark:bg-stone-800/30 border border-stone-100 dark:border-stone-800 flex justify-between items-center">
            <div>
              <span className="text-[10px] text-stone-400 uppercase font-semibold block">Beneficiary Name</span>
              <span className="font-medium text-stone-900 dark:text-stone-100">{bankInfo.beneficiary}</span>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(bankInfo.beneficiary, "ben")}
              className="text-stone-400 hover:text-stone-700 p-1"
            >
              {copiedBankField === "ben" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50/70 dark:bg-stone-800/30 border border-stone-100 dark:border-stone-800 flex justify-between items-center">
            <div>
              <span className="text-[10px] text-stone-400 uppercase font-semibold block">Bank Name</span>
              <span className="font-medium text-stone-900 dark:text-stone-100">{bankInfo.bankName}</span>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(bankInfo.bankName, "bank")}
              className="text-stone-400 hover:text-stone-700 p-1"
            >
              {copiedBankField === "bank" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50/70 dark:bg-stone-800/30 border border-stone-100 dark:border-stone-800 flex justify-between items-center">
            <div>
              <span className="text-[10px] text-stone-400 uppercase font-semibold block">SWIFT / BIC Code</span>
              <span className="font-mono font-bold text-stone-900 dark:text-stone-100">{bankInfo.swift}</span>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(bankInfo.swift, "swift")}
              className="text-stone-400 hover:text-stone-700 p-1"
            >
              {copiedBankField === "swift" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50/70 dark:bg-stone-800/30 border border-stone-100 dark:border-stone-800 flex justify-between items-center sm:col-span-2">
            <div>
              <span className="text-[10px] text-stone-400 uppercase font-semibold block">IBAN / Account Number</span>
              <span className="font-mono font-bold text-stone-900 dark:text-stone-100">{bankInfo.iban}</span>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(bankInfo.iban, "iban")}
              className="text-stone-400 hover:text-stone-700 p-1"
            >
              {copiedBankField === "iban" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50/70 dark:bg-stone-800/30 border border-stone-100 dark:border-stone-800 flex items-center text-amber-800 dark:text-amber-300">
            <span className="text-[11px] leading-tight">
              <strong>Mandatory:</strong> Include your Invoice # as the wire transfer reference so our accounts team can allocate funds immediately.
            </span>
          </div>
        </div>
      </div>

      {/* Invoices List */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
        <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
          Invoices Statement ({invoices.length})
        </h3>

        {invoices.length === 0 ? (
          <EmptyState
            title="No Invoices Issued Yet"
            description="Invoices are generated automatically upon quotation confirmation, deposit scheduling, and production dispatch."
            icon={<FileText className="w-6 h-6" />}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-400 uppercase font-semibold text-[10px] tracking-wider">
                  <th className="py-3 px-2">Invoice # & Type</th>
                  <th className="py-3 px-2">Order / PO</th>
                  <th className="py-3 px-2">Due Date</th>
                  <th className="py-3 px-2 text-right">Total Amount</th>
                  <th className="py-3 px-2 text-right">Balance Due</th>
                  <th className="py-3 px-2 text-center">Status</th>
                  <th className="py-3 px-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-stone-50/50 dark:hover:bg-stone-800/20">
                    <td className="py-3.5 px-2">
                      <span className="font-mono font-bold text-stone-900 dark:text-stone-100 block tabular-nums">
                        {inv.invoiceNumber}
                      </span>
                      <span className="text-[10px] uppercase font-semibold text-stone-400 block">
                        {inv.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-2">
                      {inv.orderNumber ? (
                        <span className="font-mono text-xs block font-medium tabular-nums">
                          {inv.orderNumber}
                        </span>
                      ) : (
                        <span className="text-stone-400">—</span>
                      )}
                      {inv.buyerPoNumber && (
                        <span className="text-[10px] text-stone-400 block font-mono tabular-nums">
                          PO: {inv.buyerPoNumber}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-2 font-mono tabular-nums">
                      <span className="block font-medium">
                        {new Date(inv.dueDate).toLocaleDateString()}
                      </span>
                      <span className="text-[10px] text-stone-400 block">
                        Issued: {new Date(inv.issuedDate).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="py-3.5 px-2 text-right font-medium font-mono tabular-nums">
                      {inv.currency} {inv.totalAmount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-2 text-right font-bold text-stone-900 dark:text-stone-100 font-mono tabular-nums">
                      {inv.balanceDue > 0 ? (
                        <span className="text-amber-600 dark:text-amber-400">
                          {inv.currency} {inv.balanceDue.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-emerald-600 font-sans font-medium">Paid in Full</span>
                      )}
                    </td>
                    <td className="py-3.5 px-2 text-center">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="py-3.5 px-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {inv.balanceDue > 0 && (
                          <button
                            type="button"
                            onClick={() => handleOpenProofModal(inv)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-100 text-[11px] font-semibold uppercase tracking-wider transition-colors shadow-xs"
                          >
                            <UploadCloud className="w-3.5 h-3.5" />
                            <span>Upload Proof</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toast.info(`Downloading formal PDF for Invoice ${inv.invoiceNumber}...`)}
                          className="p-1.5 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 hover:text-stone-900"
                          title="Download PDF"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Upload Remittance Advice / Payment Proof */}
      {selectedInvoiceForProof && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                  Upload Payment Proof / Remittance
                </h3>
                <span className="text-xs text-stone-400 font-mono tabular-nums">
                  Invoice #{selectedInvoiceForProof.invoiceNumber} &bull; Balance Due: {selectedInvoiceForProof.currency} {selectedInvoiceForProof.balanceDue.toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInvoiceForProof(null)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-800 text-xs">
                {actionError}
              </div>
            )}

            <form onSubmit={handleProofSubmit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Bank Wire UTR / MT103 Reference Number *
                </label>
                <input
                  type="text"
                  required
                  value={wireRefNumber}
                  onChange={(e) => setWireRefNumber(e.target.value)}
                  placeholder="e.g. UTR-20261025-SCBL-00981"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-stone-900 dark:text-stone-100 font-mono"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Amount Transferred ({selectedInvoiceForProof.currency}) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={wireAmount}
                  onChange={(e) => setWireAmount(parseFloat(e.target.value) || 0)}
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-stone-900 dark:text-stone-100 font-mono tabular-nums"
                />
              </div>

              <div>
                <FileUploader
                  label="Remittance Advice Document (PDF / JPG)"
                  helperText="Upload bank wire receipt or swift advice slip (max 10MB)"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onFileSelect={(file) => setProofFileUrl(`https://knotiq.storage/proofs/${file.name}`)}
                  onFileRemove={() => setProofFileUrl("")}
                />
                {proofFileUrl && (
                  <p className="mt-1.5 text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                    Attached: {proofFileUrl}
                  </p>
                )}
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="Optional bank wire clearing notes..."
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-stone-900 dark:text-stone-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedInvoiceForProof(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold uppercase tracking-wider disabled:opacity-50"
                >
                  {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Submit Remittance Proof</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
