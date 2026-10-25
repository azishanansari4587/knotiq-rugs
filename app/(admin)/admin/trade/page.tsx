import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-session";
import {
  getTradeApplications,
  getTradeAccounts,
  getTradeTiersList,
} from "@/actions/trade-admin";
import { TradeAdminTabs } from "@/components/admin/trade/TradeAdminTabs";
import { Sparkles, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/ui/PageHeader";

export const metadata: Metadata = {
  title: "B2B Trade Administration | Knotiq Rugs Haute Loom Atelier",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminTradePage() {
  await requireAdmin();

  const [applications, accounts, tiers] = await Promise.all([
    getTradeApplications(),
    getTradeAccounts(),
    getTradeTiersList(),
  ]);

  const pendingCount = applications.filter((a: any) => a.status === "PENDING").length;
  const activeAccountsCount = accounts.filter((a: any) => a.tradeStatus === "APPROVED").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Trade Program Administration"
        description="Review wholesale, boutique, and designer applicants, calibrate commercial discount terms, dispatch encrypted invites, and manage verified trade accounts."
        badge={
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider bg-amber-500/10 text-amber-700 border border-amber-500/20">
            <Sparkles className="w-3 h-3" />
            B2B Admin
          </span>
        }
        primaryAction={
          <div className="flex items-center gap-2.5">
            <Button size="sm" variant="outline" asChild className="text-xs gap-1.5 h-9 bg-white">
              <Link href="/admin/leads?type=trade_application">
                <Inbox className="w-3.5 h-3.5 text-stone-600" />
                <span>View in Leads CRM</span>
              </Link>
            </Button>
            <div className="px-3 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-xs">
              <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Pending Review</span>
              <span className="font-bold text-sm text-amber-700 font-mono">{pendingCount}</span>
            </div>
            <div className="px-3 py-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-xs">
              <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Active Accounts</span>
              <span className="font-bold text-sm text-emerald-700 font-mono">{activeAccountsCount}</span>
            </div>
          </div>
        }
      />

      <TradeAdminTabs
        initialApplications={applications}
        initialAccounts={accounts}
        tiers={tiers}
      />
    </div>
  );
}
