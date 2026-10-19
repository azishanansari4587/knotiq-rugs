import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { tradeConfig } from "@/lib/tradeConfig";
import { Building, ShieldCheck, Mail, Phone, Globe, Calendar, CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Company Profile",
};

export default async function TradeProfilePage() {
  const session = await requireTradeApproved("/trade/portal/profile");
  const account = session.tradeAccount!;

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="pb-4 border-b border-stone-200/80 dark:border-stone-800">
        <span className="text-xs uppercase font-bold tracking-widest text-amber-600 dark:text-amber-400 block mb-1">
          Account Credentials
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
          Company Profile &amp; Commercial Terms
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
          Verified business details, trade discount terms, and billing configurations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Business Credentials Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
            <Building className="w-5 h-5 text-amber-600" />
            <h2 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100">
              Corporate Details
            </h2>
          </div>

          <div className="space-y-3 text-xs sm:text-sm">
            <div>
              <span className="text-stone-400 uppercase text-[10px] tracking-wider block">Company Legal Name</span>
              <span className="font-semibold text-stone-900 dark:text-stone-100">{account.companyName}</span>
            </div>
            <div>
              <span className="text-stone-400 uppercase text-[10px] tracking-wider block">Classification</span>
              <span className="text-stone-700 dark:text-stone-300">{account.businessType}</span>
            </div>
            <div>
              <span className="text-stone-400 uppercase text-[10px] tracking-wider block">Territory &amp; City</span>
              <span className="text-stone-700 dark:text-stone-300">{account.city}, {account.country}</span>
            </div>
            {account.taxId && (
              <div>
                <span className="text-stone-400 uppercase text-[10px] tracking-wider block">Tax ID / VAT Registration</span>
                <span className="font-mono text-stone-900 dark:text-stone-100">{account.taxId}</span>
              </div>
            )}
            {account.website && (
              <div>
                <span className="text-stone-400 uppercase text-[10px] tracking-wider block">Portfolio / Website</span>
                <a href={account.website} target="_blank" rel="noopener noreferrer" className="text-amber-600 underline">
                  {account.website}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Trade Commercial Structure Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="font-serif text-lg font-medium text-stone-900 dark:text-stone-100">
              Commercial Structure
            </h2>
          </div>

          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex justify-between items-center pb-2 border-b border-stone-100 dark:border-stone-800">
              <span className="text-stone-500">Assigned Track:</span>
              <span className="font-bold text-amber-600 dark:text-amber-400 uppercase">{account.track} Track</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-stone-100 dark:border-stone-800">
              <span className="text-stone-500">Trade Discount:</span>
              <span className="font-semibold text-emerald-600">{account.discountPercent}% off MSRP</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-stone-100 dark:border-stone-800">
              <span className="text-stone-500">Invoicing Currency:</span>
              <span className="font-mono font-bold text-stone-900 dark:text-stone-100">{account.currency}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-stone-100 dark:border-stone-800">
              <span className="text-stone-500">Status:</span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                {account.tradeStatus}
              </span>
            </div>
            <div className="flex justify-between items-center pt-1">
              <span className="text-stone-500">Assigned Liaison:</span>
              <span className="text-stone-700 dark:text-stone-300">{account.assignedManager || "Bhadohi Master Atelier"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Commercial Policy Disclaimers */}
      <div className="p-6 rounded-2xl bg-stone-100/70 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-xs text-stone-500 dark:text-stone-400 space-y-2">
        <p className="font-semibold text-stone-800 dark:text-stone-200">
          Commercial Confidentiality &amp; Terms
        </p>
        <p className="leading-relaxed">
          {tradeConfig.commercialTerms.paymentTermsText}
        </p>
        <p className="text-[11px] text-stone-400 dark:text-stone-500 pt-2 border-t border-stone-200/60 dark:border-stone-750">
          {tradeConfig.dataRetentionNote}
        </p>
      </div>
    </div>
  );
}
