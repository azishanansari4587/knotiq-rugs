"use client";

import React, { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Clock,
  Image as ImageIcon,
  FileSearch,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeadTypeBadge } from "@/components/admin/leads/LeadTypeBadge";
import { LeadType } from "@/types/leads";

export interface OverdueLeadItem {
  id: string;
  name: string;
  email: string;
  type: LeadType;
  title: string;
  hoursOverdue: number;
  createdAt: string;
  href: string;
}

export interface MissingImageItem {
  id: string;
  name: string;
  slug: string;
  reason: "no_images" | "missing_alt";
  imageCount: number;
  href: string;
}

export interface MissingSeoItem {
  id: string;
  name: string;
  slug: string;
  missingFields: string[];
  href: string;
}

export interface NeedsAttentionProps {
  overdueLeads: OverdueLeadItem[];
  missingImages: MissingImageItem[];
  missingSeo: MissingSeoItem[];
  className?: string;
}

export function NeedsAttentionList({
  overdueLeads,
  missingImages,
  missingSeo,
  className,
}: NeedsAttentionProps) {
  const [activeTab, setActiveTab] = useState<"all" | "replies" | "images" | "seo">("all");

  const totalCount = overdueLeads.length + missingImages.length + missingSeo.length;

  return (
    <div
      className={cn(
        "bg-card border border-border rounded-[var(--radius-card,0.5rem)] overflow-hidden shadow-none flex flex-col",
        className
      )}
    >
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-md bg-amber-500/10 text-amber-700">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-foreground tracking-tight">
                Needs Attention
              </h2>
              {totalCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-700 border border-rose-500/20 num">
                  {totalCount} urgent
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
                  All clear
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Action queue: SLA breaches, missing image assets, and SEO gaps
            </p>
          </div>
        </div>

        {/* Tab Filters */}
        {totalCount > 0 && (
          <div className="flex items-center gap-1 overflow-x-auto text-xs bg-muted/50 p-1 rounded-md self-start sm:self-auto">
            <button
              onClick={() => setActiveTab("all")}
              className={cn(
                "px-2.5 py-1 rounded transition-colors whitespace-nowrap",
                activeTab === "all"
                  ? "bg-card font-semibold text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              All ({totalCount})
            </button>
            <button
              onClick={() => setActiveTab("replies")}
              className={cn(
                "px-2.5 py-1 rounded transition-colors whitespace-nowrap flex items-center gap-1",
                activeTab === "replies"
                  ? "bg-card font-semibold text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>Overdue Replies</span>
              <span className="text-[10px] num opacity-70">({overdueLeads.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("images")}
              className={cn(
                "px-2.5 py-1 rounded transition-colors whitespace-nowrap flex items-center gap-1",
                activeTab === "images"
                  ? "bg-card font-semibold text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>Media / Alt</span>
              <span className="text-[10px] num opacity-70">({missingImages.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("seo")}
              className={cn(
                "px-2.5 py-1 rounded transition-colors whitespace-nowrap flex items-center gap-1",
                activeTab === "seo"
                  ? "bg-card font-semibold text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>SEO</span>
              <span className="text-[10px] num opacity-70">({missingSeo.length})</span>
            </button>
          </div>
        )}
      </div>

      {/* List Content */}
      <div className="divide-y divide-border overflow-y-auto max-h-[380px] custom-scrollbar">
        {totalCount === 0 ? (
          <div className="p-8 text-center flex flex-col items-center justify-center">
            <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-600 mb-2">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-foreground">
              All caught up!
            </p>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
              Zero overdue first-reply SLAs, and all active products have images, descriptive alt text, and SEO metadata.
            </p>
          </div>
        ) : (
          <>
            {/* 1. OVERDUE REPLIES */}
            {(activeTab === "all" || activeTab === "replies") &&
              overdueLeads.map((lead) => (
                <div
                  key={`lead-${lead.id}`}
                  className="p-3.5 sm:p-4 hover:bg-muted/20 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-foreground text-sm truncate">
                        {lead.name}
                      </span>
                      <LeadTypeBadge type={lead.type} showIcon={false} />
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded num">
                        <Clock className="w-3 h-3" />
                        {lead.hoursOverdue}h Overdue
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {lead.title} · {lead.email}
                    </p>
                  </div>

                  <Button size="sm" variant="outline" asChild className="h-8 text-xs gap-1.5 shrink-0">
                    <Link href={lead.href}>
                      <MessageCircle className="w-3.5 h-3.5 text-primary" />
                      <span>Reply Now</span>
                    </Link>
                  </Button>
                </div>
              ))}

            {/* 2. MISSING IMAGES / ALT TEXT */}
            {(activeTab === "all" || activeTab === "images") &&
              missingImages.map((prod) => (
                <div
                  key={`img-${prod.id}`}
                  className="p-3.5 sm:p-4 hover:bg-muted/20 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-foreground text-sm truncate">
                        {prod.name}
                      </span>
                      {prod.reason === "no_images" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-700 bg-rose-500/10 border border-rose-500/20 px-1.5 py-0.5 rounded">
                          <ImageIcon className="w-3 h-3" />
                          Zero images uploaded
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded">
                          <ImageIcon className="w-3 h-3" />
                          Missing Alt Text for SEO/A11y
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground font-mono truncate">
                      /product/{prod.slug}
                    </p>
                  </div>

                  <Button size="sm" variant="ghost" asChild className="h-8 text-xs gap-1 text-muted-foreground hover:text-foreground shrink-0">
                    <Link href={prod.href}>
                      <span>Fix in Catalog</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                </div>
              ))}

            {/* 3. MISSING SEO */}
            {(activeTab === "all" || activeTab === "seo") &&
              missingSeo.map((prod) => (
                <div
                  key={`seo-${prod.id}`}
                  className="p-3.5 sm:p-4 hover:bg-muted/20 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-foreground text-sm truncate">
                        {prod.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded">
                        <FileSearch className="w-3 h-3" />
                        Missing: {prod.missingFields.join(", ")}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground font-mono truncate">
                      /product/{prod.slug}
                    </p>
                  </div>

                  <Button size="sm" variant="ghost" asChild className="h-8 text-xs gap-1 text-muted-foreground hover:text-foreground shrink-0">
                    <Link href={prod.href}>
                      <span>Add SEO Tags</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                </div>
              ))}
          </>
        )}
      </div>
    </div>
  );
}
