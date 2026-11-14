"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Copy,
  ExternalLink,
  QrCode,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  DollarSign,
  Share2,
  Download,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RecordPayoutDialog } from "./RecordPayoutDialog";
import { approveCommissionAction, updateReferrerAction } from "@/actions/referral";
import { generateQrCodeSvg, getQrCodeDataUri, generateQrCodePngDataUri } from "@/lib/referral/qr";
import { formatMoney } from "@/lib/currency/fx";

interface ReferrerDetailClientProps {
  referrer: any;
}

export function ReferrerDetailClient({ referrer }: ReferrerDetailClientProps) {
  const [status, setStatus] = useState(referrer.status);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const primaryCode = referrer.codes[0];
  const codeStr = primaryCode?.code || "REF10";
  const referralUrl = `https://www.knotiqrugs.com/r/${codeStr}`;
  const qrDataUri = getQrCodeDataUri(referralUrl, { size: 250, margin: 3 });

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const downloadQrCode = () => {
    const link = document.createElement("a");
    link.href = qrDataUri;
    link.download = `knotiq-qr-${codeStr}.svg`;
    link.click();
    toast.success("QR code downloaded as SVG!");
  };

  const downloadQrPng = async () => {
    try {
      const pngUri = await generateQrCodePngDataUri(referralUrl, { size: 600 });
      const link = document.createElement("a");
      link.href = pngUri;
      link.download = `knotiq-qr-${codeStr}.png`;
      link.click();
      toast.success("High-res QR code downloaded as PNG!");
    } catch {
      toast.error("Failed to generate PNG");
    }
  };

  const handleToggleStatus = async () => {
    const nextStatus = status === "ACTIVE" ? "PAUSED" : "ACTIVE";
    setIsUpdatingStatus(true);
    try {
      await updateReferrerAction({
        id: referrer.id,
        status: nextStatus as any,
      });
      setStatus(nextStatus);
      toast.success(`Partner status updated to ${nextStatus}.`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to update status.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleApproveCommission = async (attributionId: string) => {
    setApprovingId(attributionId);
    try {
      await approveCommissionAction(attributionId);
      toast.success("Commission approved and moved to available balance!");
      window.location.reload();
    } catch (err: any) {
      toast.error(err?.message || "Failed to approve commission.");
    } finally {
      setApprovingId(null);
    }
  };

  const availableInr = referrer.balance?.availableBalanceInr || 0;
  const pendingInr = referrer.balance?.pendingBalanceInr || 0;
  const paidInr = referrer.balance?.paidBalanceInr || 0;
  const lifetimeEarned = referrer.balance?.lifetimeEarnedInr || 0;

  return (
    <div className="space-y-6">
      {/* Back button & Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/referrals">
            <Button variant="outline" size="sm" className="h-9 w-9 p-0 rounded-full">
              <ArrowLeft className="w-4 h-4 text-stone-600" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F1B16]">
                {referrer.name}
              </h1>
              <Badge
                className={`text-[10px] font-semibold uppercase ${
                  status === "ACTIVE"
                    ? "bg-emerald-100 text-emerald-800"
                    : status === "PAUSED"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-stone-100 text-stone-700"
                }`}
              >
                {status}
              </Badge>
              <Badge variant="outline" className="text-[10px] uppercase font-semibold text-stone-600 border-stone-300">
                {referrer.type}
              </Badge>
            </div>
            <p className="text-xs text-stone-500 mt-1">
              {referrer.email} &bull; {referrer.phone} &bull; {referrer.country || "India"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleToggleStatus}
            disabled={isUpdatingStatus}
            className="text-xs"
          >
            {isUpdatingStatus ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : status === "ACTIVE" ? "Pause Partner" : "Activate Partner"}
          </Button>

          <RecordPayoutDialog
            referrerId={referrer.id}
            referrerName={referrer.name}
            availableBalanceInr={availableInr}
            defaultMethod={referrer.payoutMethod}
            onSuccess={() => window.location.reload()}
          />
        </div>
      </div>

      {/* Financial Ledger Balance Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Available for Payout</p>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-serif font-bold text-emerald-800 mt-2">
            {formatMoney(availableInr, "INR")}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Approved & ready to transfer</p>
        </div>

        <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Pending Hold (14d)</p>
            <Clock className="w-4 h-4 text-[#B5573A]" />
          </div>
          <p className="text-2xl font-serif font-bold text-[#B5573A] mt-2">
            {formatMoney(pendingInr, "INR")}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Awaiting client return hold</p>
        </div>

        <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Total Paid Out</p>
            <CreditCard className="w-4 h-4 text-[#1B2A41]" />
          </div>
          <p className="text-2xl font-serif font-bold text-stone-800 mt-2">
            {formatMoney(paidInr, "INR")}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">{referrer.payouts?.length || 0} payout batches</p>
        </div>

        <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Lifetime Earned</p>
            <CheckCircle2 className="w-4 h-4 text-[#A88A4E]" />
          </div>
          <p className="text-2xl font-serif font-bold text-[#A88A4E] mt-2">
            {formatMoney(lifetimeEarned, "INR")}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Total approved commissions</p>
        </div>
      </div>

      {/* Promo Code & Asset Card */}
      <div className="p-5 bg-white border border-stone-200 rounded-xl shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#A88A4E]">
            Partner Link & Promo Code
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xl font-bold bg-[#FAF7F2] text-[#1B2A41] px-3.5 py-1.5 rounded-lg border border-stone-300">
              {codeStr}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(codeStr, "Promo code")}
              className="h-9 text-xs gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Code</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(referralUrl, "Referral link")}
              className="h-9 text-xs gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Copy Direct Link</span>
            </Button>
          </div>
          <p className="text-xs text-stone-500">
            Link: <span className="font-mono text-stone-700">{referralUrl}</span> &bull; Buyer Discount:{" "}
            <strong className="text-emerald-700">{primaryCode?.buyerDiscountPct || 10}%</strong> &bull; Partner Commission:{" "}
            <strong className="text-[#A88A4E]">{primaryCode?.commissionPct || 15}%</strong>
          </p>
        </div>

        {/* QR Code */}
        <div className="flex items-center gap-4 p-3.5 bg-stone-50 border border-stone-200 rounded-xl">
          <img
            src={qrDataUri}
            alt={`Scannable QR Code for ${codeStr}`}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg border border-stone-200 bg-white p-1.5 shadow-2xs"
          />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-stone-800">Scan & Order QR</p>
            <p className="text-[10px] text-stone-500">Standard ISO/IEC 18004 &bull; Camera ready</p>
            <div className="flex items-center gap-1.5 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={downloadQrCode}
                className="h-7 text-[11px] gap-1 px-2.5"
                title="Download scalable SVG for print"
              >
                <Download className="w-3 h-3" />
                <span>SVG</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={downloadQrPng}
                className="h-7 text-[11px] gap-1 px-2.5"
                title="Download high-resolution PNG for mobile and stories"
              >
                <Download className="w-3 h-3" />
                <span>PNG</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Attributions, Ledger, Payouts, Payout Details */}
      <Tabs defaultValue="attributions" className="space-y-4">
        <TabsList className="bg-stone-100 p-1 rounded-xl">
          <TabsTrigger value="attributions" className="text-xs font-medium">
            Attributed Orders ({referrer.attributions?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="ledger" className="text-xs font-medium">
            Commission Ledger ({referrer.balance?.recentLedger?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="payouts" className="text-xs font-medium">
            Payout History ({referrer.payouts?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="payoutDetails" className="text-xs font-medium">
            Bank & Payout Coordinates
          </TabsTrigger>
        </TabsList>

        {/* 1. Attributed Orders */}
        <TabsContent value="attributions">
          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Order Subtotal</th>
                    <th className="py-3 px-4 text-right">Commission Base</th>
                    <th className="py-3 px-4 text-right">Commission (Earned)</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-center">Hold Due Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-xs">
                  {(!referrer.attributions || referrer.attributions.length === 0) ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-stone-400">
                        No orders attributed to this partner yet.
                      </td>
                    </tr>
                  ) : (
                    referrer.attributions.map((attr: any) => {
                      const isPending = attr.status === "PENDING";
                      return (
                        <tr key={attr.id} className="hover:bg-stone-50/70 transition-colors">
                          <td className="py-3 px-4 font-mono font-medium">
                            <Link
                              href={`/admin/orders/${attr.orderId}`}
                              className="text-[#1B2A41] hover:text-[#A88A4E] hover:underline"
                            >
                              #{attr.order?.orderNumber || attr.orderId.slice(0, 8)}
                            </Link>
                          </td>
                          <td className="py-3 px-4 text-stone-500">
                            {new Date(attr.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-stone-800">
                            {formatMoney(Number(attr.order?.totalAmount || 0), attr.currency)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-stone-600">
                            {formatMoney(Number(attr.commissionBase), attr.currency)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-emerald-800">
                            {formatMoney(Number(attr.commissionAmount), attr.currency)}
                            <div className="text-[10px] text-stone-400 font-normal">
                              ({formatMoney(Number(attr.commissionAmountInr), "INR")})
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Badge
                              className={`text-[10px] font-medium ${
                                attr.status === "APPROVED"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : attr.status === "PAID"
                                  ? "bg-blue-100 text-blue-800"
                                  : attr.status === "PENDING"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {attr.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-center text-stone-500 text-[11px]">
                            {attr.approvalDueDate
                              ? new Date(attr.approvalDueDate).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                })
                              : "Matured"}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {isPending && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleApproveCommission(attr.id)}
                                disabled={approvingId === attr.id}
                                className="h-7 text-[11px] text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                              >
                                {approvingId === attr.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  "Approve Now"
                                )}
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* 2. Commission Ledger */}
        <TabsContent value="ledger">
          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            <div className="p-3 bg-stone-50 border-b border-stone-200 flex items-center justify-between text-xs text-stone-500">
              <span className="font-semibold text-stone-700">Append-Only Audit Ledger</span>
              <span>Financial balances are derived directly from ledger events.</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                    <th className="py-3 px-4">Date & Time</th>
                    <th className="py-3 px-4">Event Type</th>
                    <th className="py-3 px-4">Reason / Audit Trail</th>
                    <th className="py-3 px-4 text-right">Transaction Amount (INR)</th>
                    <th className="py-3 px-4 text-right">Running Balance (INR)</th>
                    <th className="py-3 px-4 text-center">Actor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-xs">
                  {(!referrer.balance?.recentLedger || referrer.balance.recentLedger.length === 0) ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-stone-400">
                        No ledger transactions recorded yet.
                      </td>
                    </tr>
                  ) : (
                    referrer.balance.recentLedger.map((entry: any) => {
                      const amt = Number(entry.amountInr);
                      const isNegative = amt < 0;
                      return (
                        <tr key={entry.id} className="hover:bg-stone-50/70 transition-colors font-mono">
                          <td className="py-3 px-4 text-stone-500 font-sans">
                            {new Date(entry.createdAt).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="py-3 px-4">
                            <Badge
                              variant="outline"
                              className={`text-[10px] font-semibold ${
                                entry.type === "APPROVAL"
                                  ? "border-emerald-300 text-emerald-800 bg-emerald-50"
                                  : entry.type === "PAYOUT"
                                  ? "border-blue-300 text-blue-800 bg-blue-50"
                                  : entry.type === "REVERSAL"
                                  ? "border-red-300 text-red-800 bg-red-50"
                                  : "border-stone-300 text-stone-700 bg-stone-50"
                              }`}
                            >
                              {entry.type}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 font-sans text-stone-700">{entry.reason}</td>
                          <td
                            className={`py-3 px-4 text-right font-bold ${
                              isNegative ? "text-red-700" : "text-emerald-700"
                            }`}
                          >
                            {isNegative ? "" : "+"}
                            {formatMoney(amt, "INR")}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-stone-900">
                            {formatMoney(Number(entry.runningBalanceInr), "INR")}
                          </td>
                          <td className="py-3 px-4 text-center font-sans text-stone-500 text-[11px]">
                            {entry.createdBy || "SYSTEM"}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* 3. Payout History */}
        <TabsContent value="payouts">
          <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                    <th className="py-3 px-4">Payout #</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">UTR / Transaction Ref</th>
                    <th className="py-3 px-4 text-right">Amount (INR)</th>
                    <th className="py-3 px-4">Processed By</th>
                    <th className="py-3 px-4">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-xs">
                  {(!referrer.payouts || referrer.payouts.length === 0) ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-stone-400">
                        No payouts processed yet.
                      </td>
                    </tr>
                  ) : (
                    referrer.payouts.map((payout: any) => (
                      <tr key={payout.id} className="hover:bg-stone-50/70 transition-colors">
                        <td className="py-3 px-4 font-mono font-semibold text-[#1B2A41]">
                          #{payout.payoutNumber}
                        </td>
                        <td className="py-3 px-4 text-stone-500">
                          {new Date(payout.paidAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline" className="text-[10px] text-stone-700">
                            {payout.method}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 font-mono text-stone-800">{payout.reference}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-800">
                          {formatMoney(Number(payout.amountInr), "INR")}
                        </td>
                        <td className="py-3 px-4 text-stone-500">{payout.paidBy}</td>
                        <td className="py-3 px-4 text-stone-500 italic">{payout.note || "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        {/* 4. Bank & Payout Coordinates */}
        <TabsContent value="payoutDetails">
          <div className="p-6 bg-white border border-stone-200 rounded-xl space-y-4 max-w-2xl">
            <h3 className="font-serif text-lg font-semibold text-[#1F1B16]">
              Encrypted Payout Coordinates
            </h3>
            <p className="text-xs text-stone-500">
              Payout credentials are automatically encrypted at rest using AES-256-GCM and decrypted exclusively for authorized administrators.
            </p>

            <div className="p-4 bg-stone-50 border border-stone-200 rounded-lg space-y-3 font-mono text-xs">
              <div>
                <span className="text-stone-400 block text-[10px] uppercase">Preferred Method</span>
                <span className="font-semibold text-stone-800">{referrer.payoutMethod || "BANK_TRANSFER"}</span>
              </div>

              <div>
                <span className="text-stone-400 block text-[10px] uppercase">Account / UPI / IBAN</span>
                <div className="flex items-center justify-between mt-1">
                  <span className="font-bold text-stone-900 bg-white p-2 rounded border border-stone-200 w-full">
                    {referrer.decryptedPayoutDetails
                      ? JSON.stringify(referrer.decryptedPayoutDetails, null, 2)
                      : "No payout details registered"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
