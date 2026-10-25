"use client";

import React, { useState } from "react";
import { TradeApplicationsAdminClient, TradeAppAdminItem } from "./TradeApplicationsAdminClient";
import { TradeAccountsAdminClient, TradeAccountItem } from "./TradeAccountsAdminClient";
import { Inbox, Building2, Users, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { exportTradeApplicationsCSV } from "@/actions/trade-admin";
import { toast } from "sonner";

interface TradeAdminTabsProps {
  initialApplications: TradeAppAdminItem[];
  initialAccounts: TradeAccountItem[];
  tiers: Array<{ id: string; name: string; track: string; discountPercent: any }>;
}

export function TradeAdminTabs({
  initialApplications,
  initialAccounts,
  tiers,
}: TradeAdminTabsProps) {
  const [activeTab, setActiveTab] = useState<"APPLICATIONS" | "ACCOUNTS">("APPLICATIONS");

  const pendingAppsCount = initialApplications.filter(
    (a) => a.status === "PENDING" || a.appStatus === "INFO_REQUESTED"
  ).length;

  const handleExportCSV = async () => {
    try {
      const csv = await exportTradeApplicationsCSV();
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `knotiq-trade-applications-${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Trade applications CSV downloaded.");
    } catch {
      toast.error("Failed to export CSV.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Tab Switcher & Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 pb-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("APPLICATIONS")}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
              activeTab === "APPLICATIONS"
                ? "bg-stone-900 text-white shadow-xs"
                : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Applications Queue</span>
            {pendingAppsCount > 0 && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  activeTab === "APPLICATIONS"
                    ? "bg-amber-400 text-stone-900"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {pendingAppsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ACCOUNTS")}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors ${
              activeTab === "ACCOUNTS"
                ? "bg-stone-900 text-white shadow-xs"
                : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Verified Trade Accounts</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === "ACCOUNTS"
                  ? "bg-stone-700 text-white"
                  : "bg-stone-200 text-stone-700"
              }`}
            >
              {initialAccounts.length}
            </span>
          </button>
        </div>

        <Button
          size="sm"
          variant="outline"
          onClick={handleExportCSV}
          className="text-xs gap-1.5 h-8 bg-white border-stone-200 hover:bg-stone-50"
        >
          <Download className="w-3.5 h-3.5 text-stone-500" />
          <span>Export Applications (CSV)</span>
        </Button>
      </div>

      {/* Tab Panels */}
      {activeTab === "APPLICATIONS" ? (
        <TradeApplicationsAdminClient
          initialApplications={initialApplications}
          tiers={tiers}
        />
      ) : (
        <TradeAccountsAdminClient
          initialAccounts={initialAccounts}
          tiers={tiers}
        />
      )}
    </div>
  );
}
