"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Copy,
  Share2,
  Download,
  Sparkles,
  Clock,
  DollarSign,
  CheckCircle2,
  MousePointerClick,
  FileText,
  Search,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { getQrCodeDataUri, generateQrCodePngDataUri } from "@/lib/referral/qr";
import { formatMoney } from "@/lib/currency/fx";

interface ReferrerPortalClientProps {
  referrer: any | null;
  balance: any | null;
  userEmail: string | null;
}

export function ReferrerPortalClient({
  referrer,
  balance,
  userEmail,
}: ReferrerPortalClientProps) {
  const [lookupCode, setLookupCode] = useState("");

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  // If partner is not identified yet
  if (!referrer) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <div className="bg-white border border-stone-200 rounded-2xl p-8 sm:p-10 shadow-sm text-center space-y-6">
          <div className="w-14 h-14 bg-amber-50 text-[#A88A4E] rounded-2xl flex items-center justify-center mx-auto">
            <Sparkles className="w-7 h-7" />
          </div>
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F1B16]">
              Partner & Influencer Portal
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-2">
              Access your referral link, scan your QR code, and track your earned commissions in real time.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!lookupCode.trim()) return;
              window.location.href = `/referral?code=${encodeURIComponent(lookupCode.trim().toUpperCase())}`;
            }}
            className="space-y-3"
          >
            <div className="flex gap-2">
              <Input
                placeholder="Enter your partner promo code (e.g. AAMNA10)"
                value={lookupCode}
                onChange={(e) => setLookupCode(e.target.value.toUpperCase())}
                className="bg-stone-50 border-stone-300 font-mono text-center text-sm font-bold uppercase tracking-wider"
              />
              <Button type="submit" className="bg-[#1B2A41] hover:bg-[#2A3E5D] text-white">
                View Portal
              </Button>
            </div>
            <p className="text-[11px] text-stone-400">
              New to Knotiq Rugs?{" "}
              <Link href="/referral-program" className="text-[#A88A4E] underline font-medium">
                Apply to become a partner
              </Link>
            </p>
          </form>
        </div>
      </div>
    );
  }

  const primaryCode = referrer.codes[0];
  const codeStr = primaryCode?.code || "REF10";
  const referralUrl = `https://www.knotiqrugs.com/r/${codeStr}`;
  const qrDataUri = getQrCodeDataUri(referralUrl, { size: 250, margin: 3 });

  const availableInr = balance?.availableBalanceInr || 0;
  const pendingInr = balance?.pendingBalanceInr || 0;
  const paidInr = balance?.paidBalanceInr || 0;
  const lifetimeEarned = balance?.lifetimeEarnedInr || 0;
  const totalClicks = primaryCode?._count?.clicks || 0;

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

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <span className="text-xs uppercase font-bold tracking-widest text-[#A88A4E]">
            Partner Atelier Dashboard
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1B16] mt-1">
            Welcome, {referrer.name}
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Your promo code entitles clients to <strong className="text-emerald-700">{primaryCode?.buyerDiscountPct || 10}% off</strong> and earns you <strong className="text-[#A88A4E]">{primaryCode?.commissionPct || 15}% partner commission</strong>.
          </p>
        </div>

        <Badge className="bg-emerald-100 text-emerald-800 text-xs px-3 py-1 font-semibold uppercase">
          Active Partner
        </Badge>
      </div>

      {/* Promo Code & Share Card */}
      <div className="p-6 bg-white border border-stone-200 rounded-2xl shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#A88A4E]">
            Your Exclusive Atelier Code & Link
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-2xl font-bold bg-[#FAF7F2] text-[#1B2A41] px-4 py-2 rounded-xl border border-stone-300 tracking-wider">
              {codeStr}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(codeStr, "Promo code")}
              className="text-xs gap-1.5 h-10 px-3.5"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Code</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(referralUrl, "Referral link")}
              className="text-xs gap-1.5 h-10 px-3.5"
            >
              <Share2 className="w-4 h-4" />
              <span>Copy Direct Link</span>
            </Button>
          </div>
          <p className="text-xs text-stone-500 font-mono">
            {referralUrl}
          </p>
        </div>

        {/* QR Code */}
        <div className="flex items-center gap-4 p-4 bg-stone-50 border border-stone-200 rounded-xl">
          <img
            src={qrDataUri}
            alt={`Scannable QR Code for ${codeStr}`}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg border border-stone-200 bg-white p-1.5 shadow-2xs"
          />
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-stone-800">Scan & Order QR</p>
            <p className="text-[10px] text-stone-500">Standard ISO/IEC 18004 &bull; Camera ready</p>
            <div className="flex items-center gap-1.5 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={downloadQrCode}
                className="h-8 text-xs gap-1.5 px-3"
                title="Download SVG for print"
              >
                <Download className="w-3.5 h-3.5" />
                <span>SVG</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={downloadQrPng}
                className="h-8 text-xs gap-1.5 px-3"
                title="Download PNG for mobile and stories"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PNG</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-stone-200 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Available Balance</p>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-serif font-bold text-emerald-800 mt-2">
            {formatMoney(availableInr, "INR")}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Ready for settlement</p>
        </div>

        <div className="p-5 bg-white border border-stone-200 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Pending Hold</p>
            <Clock className="w-4 h-4 text-[#B5573A]" />
          </div>
          <p className="text-2xl font-serif font-bold text-[#B5573A] mt-2">
            {formatMoney(pendingInr, "INR")}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">14-day client return window</p>
        </div>

        <div className="p-5 bg-white border border-stone-200 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Total Paid Out</p>
            <CheckCircle2 className="w-4 h-4 text-stone-600" />
          </div>
          <p className="text-2xl font-serif font-bold text-stone-800 mt-2">
            {formatMoney(paidInr, "INR")}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Transferred to your bank/UPI</p>
        </div>

        <div className="p-5 bg-white border border-stone-200 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Total Link Clicks</p>
            <MousePointerClick className="w-4 h-4 text-[#A88A4E]" />
          </div>
          <p className="text-2xl font-serif font-bold text-[#A88A4E] mt-2">
            {totalClicks}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            {referrer.attributions?.length || 0} qualifying orders placed
          </p>
        </div>
      </div>

      {/* Attributed Orders (Zero Buyer PII Leakage) */}
      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-5 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#1F1B16]">
              Your Attributed Commissions
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Client identity and privacy are protected. Commissions become available for payout 14 days after delivery.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                <th className="py-3 px-4">Order Ref</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Commission Earned</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Expected Release</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs font-mono">
              {(!referrer.attributions || referrer.attributions.length === 0) ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-stone-400 font-sans">
                    No orders attributed to your code yet. Share your link to start earning!
                  </td>
                </tr>
              ) : (
                referrer.attributions.map((attr: any) => (
                  <tr key={attr.id} className="hover:bg-stone-50/70 transition-colors">
                    <td className="py-3 px-4 font-bold text-[#1B2A41]">
                      #{attr.order?.orderNumber || attr.id.slice(0, 8)}
                    </td>
                    <td className="py-3 px-4 text-stone-500 font-sans">
                      {new Date(attr.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-emerald-800">
                      {formatMoney(Number(attr.commissionAmount), attr.currency)}
                    </td>
                    <td className="py-3 px-4 text-center font-sans">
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
                        {attr.status === "PENDING" ? "Hold (14d)" : attr.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right text-stone-500 text-[11px] font-sans">
                      {attr.approvalDueDate
                        ? new Date(attr.approvalDueDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })
                        : "Ready"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Curatorial Partner Guide */}
      <div className="p-6 bg-stone-100/70 border border-stone-200 rounded-2xl space-y-3">
        <h4 className="font-serif text-base font-semibold text-[#1F1B16] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#A88A4E]" />
          <span>Curator & Creator Guidelines</span>
        </h4>
        <ul className="text-xs text-stone-600 space-y-1.5 list-disc pl-5">
          <li>Codes apply strictly to standard in-stock hand-knotted and hand-tufted rugs (bespoke custom rugs are excluded by default).</li>
          <li>For high-resolution atelier photography and knot density spec sheets, email <a href="mailto:info@knotiqrugs.com" className="underline text-[#1B2A41]">info@knotiqrugs.com</a>.</li>
          <li>Payouts are processed once approved balance reaches the minimum threshold of ₹1,000.</li>
        </ul>
      </div>
    </div>
  );
}
