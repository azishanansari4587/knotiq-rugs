"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  Zap,
  FileText,
  Package,
  PackageCheck,
  FolderKanban,
  DownloadCloud,
  CreditCard,
  Building2,
  MessageSquare,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { TradeNotificationBell } from "./TradeNotificationBell";

interface TradePortalNavProps {
  companyName: string;
  track: string;
  discountPercent: number;
  currency: string;
}

export const PORTAL_NAV_ITEMS = [
  { href: "/trade/portal/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/trade/portal/catalog", label: "Catalogue", icon: Layers },
  { href: "/trade/portal/quick-order", label: "Quick Order", icon: Zap },
  { href: "/trade/portal/quotes", label: "Quotes", icon: FileText },
  { href: "/trade/portal/orders", label: "Orders", icon: Package },
  { href: "/trade/portal/samples", label: "Samples & Memo", icon: PackageCheck },
  { href: "/trade/portal/projects", label: "Projects", icon: FolderKanban },
  { href: "/trade/portal/downloads", label: "Documents", icon: DownloadCloud },
  { href: "/trade/portal/invoices", label: "Invoices & Payments", icon: CreditCard },
  { href: "/trade/portal/account", label: "Account & Team", icon: Building2 },
  { href: "/trade/portal/messages", label: "Messages", icon: MessageSquare },
];

export function TradePortalNav({
  companyName,
  track,
  discountPercent,
  currency,
}: TradePortalNavProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 sticky top-16 z-30 shadow-xs">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-amber-600 dark:text-amber-400 block">
            {track} Partner
          </span>
          <span className="font-serif text-sm font-medium text-stone-900 dark:text-stone-100 truncate block max-w-[200px]">
            {companyName}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <TradeNotificationBell companyName={companyName} />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            aria-label="Toggle portal menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden p-4 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 space-y-1 shadow-lg max-h-[calc(100vh-140px)] overflow-y-auto">
          {PORTAL_NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/trade/portal/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide transition-colors ${
                  isActive
                    ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 font-semibold"
                    : "text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col justify-between w-64 shrink-0 p-5 bg-white dark:bg-stone-900 border-r border-stone-200 dark:border-stone-800 min-h-[calc(100vh-80px)] sticky top-20 self-start">
        <div>
          {/* Partner Header Badge */}
          <div className="pb-5 mb-5 border-b border-stone-100 dark:border-stone-800">
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                {track} Track
              </span>
              <TradeNotificationBell companyName={companyName} />
            </div>
            <h2 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100 truncate" title={companyName}>
              {companyName}
            </h2>
            <div className="flex items-center gap-2 mt-2 text-[11px] text-stone-500 dark:text-stone-400">
              {discountPercent > 0 && (
                <span className="font-medium text-emerald-600 dark:text-emerald-400">
                  {discountPercent}% Trade Rate
                </span>
              )}
              <span>&bull;</span>
              <span>{currency}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {PORTAL_NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/trade/portal/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium tracking-wide transition-all ${
                    isActive
                      ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 shadow-sm font-semibold translate-x-0.5"
                      : "text-stone-600 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/60 hover:text-stone-900 dark:hover:text-stone-100"
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-amber-400 dark:text-amber-600" : ""}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Quick Link to Public Store */}
        <div className="pt-5 border-t border-stone-100 dark:border-stone-800 mt-6">
          <Link
            href="/rugs"
            className="flex items-center justify-between text-xs text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 transition-colors"
          >
            <span>Public Master Gallery</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>
    </>
  );
}
