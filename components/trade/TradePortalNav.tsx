"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  FileSpreadsheet,
  PackageCheck,
  DownloadCloud,
  History,
  Building,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";

interface TradePortalNavProps {
  companyName: string;
  track: string;
  discountPercent: number;
  currency: string;
}

const NAV_ITEMS = [
  { href: "/trade/portal/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/trade/portal/catalog", label: "Trade Catalog", icon: Layers },
  { href: "/trade/portal/rfq", label: "RFQ Quote Basket", icon: FileSpreadsheet },
  { href: "/trade/portal/samples", label: "Material Swatches", icon: PackageCheck },
  { href: "/trade/portal/downloads", label: "Tear Sheets & Docs", icon: DownloadCloud },
  { href: "/trade/portal/history", label: "Order & RFQ History", icon: History },
  { href: "/trade/portal/profile", label: "Company Profile", icon: Building },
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
      <div className="lg:hidden flex items-center justify-between p-4 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-amber-600 dark:text-amber-400 block">
            {track} Partner
          </span>
          <span className="font-serif text-sm font-medium text-stone-900 dark:text-stone-100 truncate block max-w-[200px]">
            {companyName}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300"
          aria-label="Toggle portal menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden p-4 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide transition-colors ${
                  isActive
                    ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900"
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
      <aside className="hidden lg:flex flex-col justify-between w-64 shrink-0 p-6 bg-white dark:bg-stone-900 border-r border-stone-200 dark:border-stone-800 min-h-[calc(100vh-80px)]">
        <div>
          {/* Partner Header Badge */}
          <div className="pb-6 mb-6 border-b border-stone-100 dark:border-stone-800">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 mb-2">
              {track} Track
            </span>
            <h2 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100 truncate">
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
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium tracking-wide transition-colors ${
                    isActive
                      ? "bg-stone-900 text-stone-100 dark:bg-stone-100 dark:text-stone-900 shadow-sm"
                      : "text-stone-600 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/60"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Quick Link to Public Store */}
        <div className="pt-6 border-t border-stone-100 dark:border-stone-800">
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
