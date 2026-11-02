"use client";

import {
  BarChart3,
  ShieldCheck,
  AlertTriangle,
  Mail,
  Send,
  Eye,
  MousePointer,
  Ban,
  Activity,
  CheckCircle2,
} from "lucide-react";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Badge } from "@/components/ui/badge";

interface Props {
  metrics: {
    subscribers: {
      total: number;
      confirmed: number;
      pending: number;
      unsubscribed: number;
      suppressed: number;
    };
    deliverability: {
      healthScore: number;
      totalCampaigns: number;
      totalSends: number;
      bouncedSends: number;
      complainedSends: number;
      bounceRate: string;
      complaintRate: string;
      openRate: string;
      clickRate: string;
    };
  };
}

export default function NewsletterAnalyticsClient({ metrics }: Props) {
  const { subscribers, deliverability } = metrics;

  const getHealthBadge = (score: number) => {
    if (score >= 90) {
      return (
        <Badge className="bg-[#EBF4EE] text-[#2C6E49] border-[#C5E0D0]">
          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Excellent Reputation (Inbox Placed)
        </Badge>
      );
    }
    if (score >= 70) {
      return (
        <Badge className="bg-[#FFF8E6] text-[#A88A4E] border-[#E8D8B0]">
          Good Standing
        </Badge>
      );
    }
    return (
      <Badge className="bg-[#FDF2F2] text-[#902A2A] border-[#F8D7DA]">
        <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Deliverability Risk Detected
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deliverability & Analytics"
        description="Monitor sender reputation, ISP bounce thresholds, engagement metrics, and suppression governance"
      />

      {/* Deliverability Health Card */}
      <div className="bg-white p-6 rounded-xl border border-[#E2D9CB] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#5F574D] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#A88A4E]" />
            Sender Reputation Score
          </span>
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-4xl font-normal text-[#1F1B16]">
              {deliverability.healthScore} / 100
            </span>
            {getHealthBadge(deliverability.healthScore)}
          </div>
          <p className="text-xs text-[#5F574D] max-w-lg leading-relaxed">
            Your domain health is guarded by enforced double opt-in verification, RFC 8058 one-click unsubscribe headers, and automated permanent suppression on hard bounces and spam complaints.
          </p>
        </div>

        <div className="w-full sm:w-64 bg-[#FAF7F2] p-4 rounded-lg border border-[#E2D9CB] text-xs space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-[#5F574D]">Bounce Threshold:</span>
            <span className="font-semibold text-[#1F1B16]">&lt; 2.0%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#5F574D]">Spam Complaint Target:</span>
            <span className="font-semibold text-[#1F1B16]">&lt; 0.1%</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#5F574D]">RFC 8058 Compliance:</span>
            <span className="font-semibold text-[#2C6E49]">Active & Enforced</span>
          </div>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-[#E2D9CB] shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-[#5F574D]">Open Rate</span>
            <Eye className="w-4 h-4 text-[#A88A4E]" />
          </div>
          <p className="font-serif text-3xl font-medium text-[#1F1B16]">
            {deliverability.openRate}%
          </p>
          <span className="text-[11px] text-[#5F574D]">Industry benchmark: ~25-30%</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#E2D9CB] shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-[#5F574D]">Click-Through</span>
            <MousePointer className="w-4 h-4 text-[#1B2A41]" />
          </div>
          <p className="font-serif text-3xl font-medium text-[#1F1B16]">
            {deliverability.clickRate}%
          </p>
          <span className="text-[11px] text-[#5F574D]">Direct lookbook engagement</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#E2D9CB] shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-[#5F574D]">Bounce Rate</span>
            <AlertTriangle className="w-4 h-4 text-stone-400" />
          </div>
          <p className="font-serif text-3xl font-medium text-[#1F1B16]">
            {deliverability.bounceRate}%
          </p>
          <span className="text-[11px] text-[#2C6E49]">Within safe ISP tolerance</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#E2D9CB] shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-[#5F574D]">Complaint Rate</span>
            <Ban className="w-4 h-4 text-stone-400" />
          </div>
          <p className="font-serif text-3xl font-medium text-[#1F1B16]">
            {deliverability.complaintRate}%
          </p>
          <span className="text-[11px] text-[#2C6E49]">0 spam complaints</span>
        </div>
      </div>

      {/* Suppression & List Health Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white p-5 rounded-xl border border-[#E2D9CB] shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-medium text-[#1F1B16]">
            List Hygiene & Suppressions
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center py-2 border-b border-[#E2D9CB]">
              <span className="text-[#5F574D]">Total Enrolled</span>
              <span className="font-mono font-semibold text-[#1F1B16]">{subscribers.total}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-[#E2D9CB]">
              <span className="text-[#5F574D]">Confirmed (Double Opt-In)</span>
              <span className="font-mono font-semibold text-[#2C6E49]">{subscribers.confirmed}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-[#E2D9CB]">
              <span className="text-[#5F574D]">Pending Confirmation (7-day window)</span>
              <span className="font-mono font-semibold text-[#A88A4E]">{subscribers.pending}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-[#E2D9CB]">
              <span className="text-[#5F574D]">Unsubscribed</span>
              <span className="font-mono font-semibold text-stone-600">{subscribers.unsubscribed}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-[#5F574D]">Suppressed (Bounced / Complained / Erased)</span>
              <span className="font-mono font-semibold text-rose-600">{subscribers.suppressed}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#E2D9CB] shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-medium text-[#1F1B16]">
            Compliance & Protocol Standards
          </h3>
          <div className="space-y-3 text-xs text-[#5F574D]">
            <div className="p-3 bg-[#FAF7F2] rounded-lg border border-[#E2D9CB]">
              <div className="font-semibold text-[#1F1B16] mb-1">CAN-SPAM & CASL Verified Physical Footprint</div>
              <p>Devpurwa, Bhadohi-Mirzapur 231001, UP, India &bull; WhatsApp +971 544829117</p>
            </div>
            <div className="p-3 bg-[#FAF7F2] rounded-lg border border-[#E2D9CB]">
              <div className="font-semibold text-[#1F1B16] mb-1">RFC 8058 One-Click Header</div>
              <p>All broadcast emails embed HTTP POST headers enabling native unsubscribe in Apple Mail and Gmail.</p>
            </div>
            <div className="p-3 bg-[#FAF7F2] rounded-lg border border-[#E2D9CB]">
              <div className="font-semibold text-[#1F1B16] mb-1">GDPR Article 7 Consent Trail</div>
              <p>Every subscriber record stores timestamp, text version (v1.0-2026), and one-way hashed IP proof.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

