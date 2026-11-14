"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Users,
  MousePointerClick,
  ShoppingBag,
  TrendingUp,
  Clock,
  CheckCircle2,
  Copy,
  ExternalLink,
  Search,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreateReferrerDialog } from "./CreateReferrerDialog";
import { formatMoney } from "@/lib/currency/fx";

interface ReferralsDashboardClientProps {
  overview: {
    totalReferrers: number;
    activeReferrers: number;
    totalClicks: number;
    totalAttributedOrders: number;
    conversionRate: string;
    totalGmvInr: number;
    totalPendingCommissionInr: number;
    totalApprovedCommissionInr: number;
    totalPaidCommissionInr: number;
  };
  initialReferrers: any[];
}

export function ReferralsDashboardClient({
  overview,
  initialReferrers,
}: ReferralsDashboardClientProps) {
  const [referrers, setReferrers] = useState(initialReferrers);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const filtered = referrers.filter((ref) => {
    const matchesSearch =
      !searchTerm.trim() ||
      ref.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ref.codes.some((c: any) => c.code.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === "ALL" || ref.status === statusFilter;
    const matchesType = typeFilter === "ALL" || ref.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header & Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F1B16]">
            Referral & Influencer Program
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Manage brand advocates, influencer promo codes, ledger commissions, and payouts.
          </p>
        </div>

        <CreateReferrerDialog onSuccess={() => window.location.reload()} />
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Active Partners</p>
            <Users className="w-4 h-4 text-[#A88A4E]" />
          </div>
          <p className="text-xl font-serif font-bold text-[#1F1B16] mt-2">
            {overview.activeReferrers}{" "}
            <span className="text-xs font-normal text-stone-400">/ {overview.totalReferrers}</span>
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Creators & Affiliates</p>
        </div>

        <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Clicks & Conversion</p>
            <MousePointerClick className="w-4 h-4 text-[#1B2A41]" />
          </div>
          <p className="text-xl font-serif font-bold text-[#1F1B16] mt-2">
            {overview.totalClicks}{" "}
            <span className="text-xs font-semibold text-emerald-600">({overview.conversionRate})</span>
          </p>
          <p className="text-[11px] text-stone-500 mt-1">{overview.totalAttributedOrders} orders placed</p>
        </div>

        <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Referred GMV</p>
            <TrendingUp className="w-4 h-4 text-[#A88A4E]" />
          </div>
          <p className="text-xl font-serif font-bold text-[#1F1B16] mt-2">
            {formatMoney(overview.totalGmvInr, "INR")}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Net merchandise value</p>
        </div>

        <div className="p-4 bg-white border border-stone-200 rounded-xl shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-stone-500">Pending Hold (14d)</p>
            <Clock className="w-4 h-4 text-[#B5573A]" />
          </div>
          <p className="text-xl font-serif font-bold text-[#B5573A] mt-2">
            {formatMoney(overview.totalPendingCommissionInr, "INR")}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">Return window hold</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-white border border-stone-200 rounded-xl">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <Input
            placeholder="Search by name, email, code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 bg-stone-50 border-stone-200 text-xs h-9"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="text-xs h-9 w-36 bg-stone-50 border-stone-200">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Types</SelectItem>
              <SelectItem value="INFLUENCER">Influencers</SelectItem>
              <SelectItem value="DESIGNER">Designers</SelectItem>
              <SelectItem value="PARTNER">Trade Partners</SelectItem>
              <SelectItem value="CUSTOMER">Customers</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="text-xs h-9 w-32 bg-stone-50 border-stone-200">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="PAUSED">Paused</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="TERMINATED">Terminated</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Referrers Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                <th className="py-3 px-4">Partner</th>
                <th className="py-3 px-4">Promo Code & Link</th>
                <th className="py-3 px-4 text-center">Discount / Comm.</th>
                <th className="py-3 px-4 text-center">Orders / Clicks</th>
                <th className="py-3 px-4 text-right">Available Balance</th>
                <th className="py-3 px-4 text-right">Pending Hold</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-400">
                    No partners found matching criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((ref) => {
                  const primaryCode = ref.codes[0];
                  const codeStr = primaryCode?.code || "N/A";
                  const linkUrl = `https://www.knotiqrugs.com/r/${codeStr}`;
                  const availableInr = ref.balance?.availableBalanceInr || 0;
                  const pendingInr = ref.balance?.pendingBalanceInr || 0;

                  return (
                    <tr key={ref.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/admin/referrals/${ref.id}`}
                          className="font-medium text-[#1F1B16] hover:text-[#A88A4E] hover:underline"
                        >
                          {ref.name}
                        </Link>
                        <div className="text-[11px] text-stone-500 font-mono">{ref.email}</div>
                        <Badge
                          variant="outline"
                          className="mt-1 text-[10px] uppercase font-semibold text-stone-600 border-stone-300"
                        >
                          {ref.type}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 font-mono">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-[#1B2A41] bg-stone-100 px-2 py-0.5 rounded text-xs">
                            {codeStr}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(linkUrl, "Referral link")}
                            className="p-1 text-stone-400 hover:text-stone-700 rounded hover:bg-stone-100"
                            title="Copy referral link"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-[10px] text-stone-400">/r/{codeStr}</span>
                      </td>

                      <td className="py-3.5 px-4 text-center font-semibold">
                        <span className="text-emerald-700">
                          {primaryCode ? `${primaryCode.buyerDiscountPct}%` : "10%"}
                        </span>
                        <span className="text-stone-300 mx-1">/</span>
                        <span className="text-[#A88A4E]">
                          {primaryCode ? `${primaryCode.commissionPct}%` : "15%"}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="font-semibold text-stone-800">{ref._count.attributions}</span>
                        <span className="text-stone-400 text-[11px]"> / {ref.totalClicks} clicks</span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-800">
                        {formatMoney(availableInr, "INR")}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono text-stone-600">
                        {formatMoney(pendingInr, "INR")}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <Badge
                          className={`text-[10px] font-medium ${
                            ref.status === "ACTIVE"
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100"
                              : ref.status === "PAUSED"
                              ? "bg-amber-100 text-amber-800 hover:bg-amber-100"
                              : "bg-stone-100 text-stone-700 hover:bg-stone-100"
                          }`}
                        >
                          {ref.status}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <Link href={`/admin/referrals/${ref.id}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-xs text-[#1B2A41] hover:text-[#A88A4E] gap-1"
                          >
                            <span>Manage</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
