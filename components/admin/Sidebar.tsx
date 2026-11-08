"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  Activity,
  ShoppingBag,
  Tags,
  Layers,
  SlidersHorizontal,
  Package,
  BookOpen,
  ShoppingCart,
  Users,
  Inbox,
  Mail,
  Paintbrush,
  Building2,
  Handshake,
  FileText,
  Bell,
  UserCheck,
  Briefcase,
  Settings,
  CreditCard,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  ExternalLink,
  Newspaper,
  FolderTree,
  Hash,
  PenTool,
  Share2,
  Ticket,
  Sparkles,
  Truck,
  Receipt,
} from "lucide-react";

export interface NavGroup {
  title: string;
  items: {
    label: string;
    icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
    href: string;
  }[];
}

export const navigationGroups: NavGroup[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, href: "/admin/dashboard" },
      { label: "Analytics", icon: BarChart3, href: "/admin/analytics" },
      { label: "Clarity", icon: Activity, href: "/admin/clarity" },
    ],
  },
  {
    title: "Catalog",
    items: [
      { label: "Products", icon: ShoppingBag, href: "/admin/products" },
      { label: "Categories", icon: Tags, href: "/admin/categories" },
      { label: "Collections", icon: Layers, href: "/admin/collections" },
      { label: "Colors / Sizes", icon: SlidersHorizontal, href: "/admin/variants" },
      { label: "Inventory", icon: Package, href: "/admin/inventory" },
      { label: "Catalogues", icon: BookOpen, href: "/admin/catalogues" },
    ],
  },
  {
    title: "Sales",
    items: [
      { label: "Orders", icon: ShoppingCart, href: "/admin/orders" },
      { label: "Quotations", icon: FileText, href: "/admin/quotations" },
      { label: "Room Previews ($2)", icon: Sparkles, href: "/admin/room-previews" },
      { label: "Customers", icon: Users, href: "/admin/customers" },
      { label: "Payment Reports", icon: Receipt, href: "/admin/reports" },
    ],
  },
  {
    title: "Marketing",
    items: [
      { label: "Coupons", icon: Ticket, href: "/admin/marketing/coupons" },
      { label: "Offers & Promos", icon: Sparkles, href: "/admin/marketing/offers" },
      { label: "Referrals & Influencers", icon: Users, href: "/admin/referrals" },
    ],
  },
  {
    title: "Newsletter",
    items: [
      { label: "Subscribers", icon: Users, href: "/admin/newsletter/subscribers" },
      { label: "Campaigns", icon: Mail, href: "/admin/newsletter/campaigns" },
      { label: "Templates", icon: FileText, href: "/admin/newsletter/templates" },
      { label: "Segments", icon: Layers, href: "/admin/newsletter/segments" },
      { label: "Automations", icon: Sparkles, href: "/admin/newsletter/automations" },
      { label: "Deliverability", icon: BarChart3, href: "/admin/newsletter/analytics" },
      { label: "Settings", icon: Settings, href: "/admin/newsletter/settings" },
    ],
  },
  {
    title: "Leads",
    items: [
      { label: "Inbox (CRM)", icon: Inbox, href: "/admin/leads" },
      { label: "Inquiries", icon: Mail, href: "/admin/leads?type=inquiry" },
      { label: "Custom orders", icon: Paintbrush, href: "/admin/leads?type=custom_order" },
      { label: "Wholesale", icon: Building2, href: "/admin/leads?type=wholesale" },
      { label: "Trade program", icon: Handshake, href: "/admin/trade" },
      { label: "Catalogue requests", icon: FileText, href: "/admin/leads?type=catalogue_request" },
      { label: "Subscribers", icon: Bell, href: "/admin/subscribers" },
    ],
  },
  {
    title: "Blog",
    items: [
      { label: "Posts", icon: Newspaper, href: "/admin/blog" },
      { label: "Categories", icon: FolderTree, href: "/admin/blog/categories" },
      { label: "Tags", icon: Hash, href: "/admin/blog/tags" },
      { label: "Authors", icon: PenTool, href: "/admin/blog/authors" },
      { label: "Distribution", icon: Share2, href: "/admin/blog/distribution" },
    ],
  },
  {
    title: "Content",
    items: [
      { label: "Artisans", icon: UserCheck, href: "/admin/artisans" },
      { label: "Projects", icon: Briefcase, href: "/admin/projects" },
    ],
  },
  {
    title: "Settings",
    items: [
      { label: "General", icon: Settings, href: "/admin/settings" },
      { label: "Payments", icon: CreditCard, href: "/admin/settings/payment" },
      { label: "Shipping & Delivery", icon: Truck, href: "/admin/settings/shipping" },
      { label: "Tax Rules & GST", icon: Receipt, href: "/admin/settings/tax" },
    ],
  },
];

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export default function Sidebar({
  isMobileOpen,
  onCloseMobile,
  isCollapsed,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();
  const [tradePendingCount, setTradePendingCount] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;
    async function checkPending() {
      try {
        const res = await fetch("/api/admin/trade/pending-count");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && typeof data.pendingCount === "number") {
            setTradePendingCount(data.pendingCount);
          }
        }
      } catch {
        // Ignore network failure
      }
    }
    checkPending();
    return () => {
      isMounted = false;
    };
  }, [pathname]);

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          aria-hidden="true"
          className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        />
      )}

      {/* Sidebar Container */}
      <aside
        aria-label="Admin Navigation"
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col bg-[var(--sidebar)] text-[var(--sidebar-foreground)] border-r border-[var(--sidebar-border)] transition-all duration-300 ease-in-out
          ${/* Mobile Drawer positioning */ ""}
          ${isMobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"}
          ${/* Desktop Collapsible Width */ ""}
          ${isCollapsed ? "md:w-16" : "md:w-64"}
          w-72
        `}
      >
        {/* Brand Header */}
        <div className="h-16 px-3.5 flex items-center justify-between border-b border-[var(--sidebar-border)] bg-black/10">
          <Link
            href="/admin/dashboard"
            onClick={onCloseMobile}
            className="flex items-center gap-3 min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] p-1"
            title="Knotiq Rugs Atelier Admin"
          >
            {/* <div className="relative h-8 w-8 shrink-0 rounded-md overflow-hidden bg-white/10 p-0.5 border border-white/15">
              <Image
                src="/icon.png"
                alt="Knotiq Rugs Logo"
                width={32}
                height={32}
                className="h-full w-full object-contain"
                priority
              />
            </div> */}
            {!isCollapsed && (
              <div className="flex flex-col min-w-0 overflow-hidden text-left">
                <span className="text-sm font-semibold tracking-wide text-white leading-none truncate">
                  Knotiq Rugs
                </span>
                <span className="text-[10px] text-[#A5ACB8] uppercase tracking-wider font-medium mt-1">
                  Atelier Admin
                </span>
              </div>
            )}
          </Link>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close administrative navigation drawer"
            className="md:hidden p-1.5 rounded-md text-[#A5ACB8] hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Desktop Collapse Toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar navigation" : "Collapse sidebar navigation to icons only"}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden md:inline-flex p-1.5 rounded-md text-[#A5ACB8] hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] transition-colors"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Scrollable Navigation Groups */}
        <nav
          className="flex-1 px-2.5 py-3 space-y-4 overflow-y-auto custom-scrollbar"
          aria-label="Sidebar Sections"
        >
          {navigationGroups.map((group) => (
            <div key={group.title} className="space-y-0.5">
              {/* Group Heading (Hidden when collapsed on desktop) */}
              {!isCollapsed ? (
                <div className="px-2 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7B8494]">
                  {group.title}
                </div>
              ) : (
                <div
                  className="hidden md:block my-2 mx-1 border-t border-[var(--sidebar-border)]/60"
                  aria-hidden="true"
                />
              )}

              {/* Group Items */}
              {group.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/admin/dashboard" && pathname.startsWith(item.href + "/"));
                const IconComponent = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onCloseMobile}
                    aria-current={isActive ? "page" : undefined}
                    title={isCollapsed ? item.label : undefined}
                    className={`
                      group relative flex items-center gap-x-3 rounded-md text-[13px] font-medium transition-colors
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]
                      ${isCollapsed ? "justify-center p-2.5" : "px-3 py-2"}
                      ${
                        isActive
                          ? "bg-[var(--sidebar-accent)] text-white shadow-xs font-semibold"
                          : "text-[#A5ACB8] hover:text-white hover:bg-white/5"
                      }
                    `}
                  >
                    <IconComponent
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive ? "text-white" : "text-[#7B8494] group-hover:text-white"
                      }`}
                      aria-hidden="true"
                    />

                    {!isCollapsed && <span className="truncate">{item.label}</span>}

                    {/* In-app Notification Badge for Trade Program */}
                    {item.href === "/admin/trade" && tradePendingCount > 0 && (
                      <>
                        {!isCollapsed ? (
                          <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            {tradePendingCount}
                          </span>
                        ) : (
                          <span
                            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400 ring-2 ring-stone-900 animate-pulse"
                            title={`${tradePendingCount} pending applications`}
                          />
                        )}
                      </>
                    )}

                    {/* Active Indicator bar */}
                    {isActive && (
                      <span
                        className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-[var(--sidebar-primary)] rounded-r"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer Quick Link: View Storefront */}
        <div className="p-2.5 border-t border-[var(--sidebar-border)] bg-black/15">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title="View live storefront in new tab"
            className={`
              flex items-center gap-2 rounded-md text-xs font-medium text-[#A5ACB8] hover:text-white hover:bg-white/5 transition-colors
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]
              ${isCollapsed ? "justify-center p-2" : "px-3 py-2"}
            `}
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!isCollapsed && <span>View storefront</span>}
          </Link>
        </div>
      </aside>
    </>
  );
}
