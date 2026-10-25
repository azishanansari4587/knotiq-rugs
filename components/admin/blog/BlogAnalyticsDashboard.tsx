"use client";

import React from "react";
import Link from "next/link";
import {
  Eye,
  ShoppingBag,
  Mail,
  MessageSquareQuote,
  TrendingUp,
  Share2,
  ExternalLink,
  Sparkles,
} from "lucide-react";

export interface BlogAnalyticsData {
  totalViews: number;
  totalProductClicks: number;
  totalPosts: number;
  topPosts: Array<{
    id: string;
    title: string;
    slug: string;
    viewCount: number;
    productClicks: number;
    publishedAt: string;
  }>;
  utmByPlatform: Record<string, number>;
  distributions: Array<{
    platform: string;
    utm?: string | null;
    clicks: number;
    post?: { title: string; slug: string } | null;
  }>;
  newsletterTotalFromBlog: number;
  newsletterRecentFromBlog: Array<{
    id: string;
    email: string;
    source?: string | null;
    createdAt: string;
  }>;
  inquiryTotalFromBlog: number;
  inquiryRecentFromBlog: Array<{
    id: string;
    name: string;
    email: string;
    clientType: string;
    source?: string | null;
    createdAt: string;
  }>;
}

export default function BlogAnalyticsDashboard({ data }: { data: BlogAnalyticsData }) {
  const avgViews = data.totalPosts > 0 ? Math.round(data.totalViews / data.totalPosts) : 0;
  const ctr = data.totalViews > 0 ? ((data.totalProductClicks / data.totalViews) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-6">
      {/* ── Metric Summary Cards ────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Views */}
        <div className="bg-white border border-stone-200/80 rounded-xl p-5 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Total Views
            </span>
            <span className="p-2 bg-stone-100 text-stone-700 rounded-lg">
              <Eye className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="font-serif text-3xl font-bold text-stone-900 tracking-tight">
              {data.totalViews.toLocaleString()}
            </span>
            <p className="text-xs text-stone-500 mt-1">
              ~{avgViews.toLocaleString()} avg per article ({data.totalPosts} posts)
            </p>
          </div>
        </div>

        {/* Product Click-Throughs */}
        <div className="bg-white border border-stone-200/80 rounded-xl p-5 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Product Clicks
            </span>
            <span className="p-2 bg-[#B5573A]/10 text-[#B5573A] rounded-lg">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="font-serif text-3xl font-bold text-stone-900 tracking-tight">
              {data.totalProductClicks.toLocaleString()}
            </span>
            <p className="text-xs text-stone-500 mt-1">
              {ctr}% post-to-shop click-through rate
            </p>
          </div>
        </div>

        {/* Newsletter Signups */}
        <div className="bg-white border border-stone-200/80 rounded-xl p-5 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Blog Subscribers
            </span>
            <span className="p-2 bg-amber-50 text-amber-700 rounded-lg">
              <Mail className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="font-serif text-3xl font-bold text-stone-900 tracking-tight">
              {data.newsletterTotalFromBlog.toLocaleString()}
            </span>
            <p className="text-xs text-stone-500 mt-1">
              Signed up directly via article CTAs
            </p>
          </div>
        </div>

        {/* Inquiries / RFQ Attribution */}
        <div className="bg-white border border-stone-200/80 rounded-xl p-5 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Attributed Quotes
            </span>
            <span className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
              <MessageSquareQuote className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <span className="font-serif text-3xl font-bold text-stone-900 tracking-tight">
              {data.inquiryTotalFromBlog.toLocaleString()}
            </span>
            <p className="text-xs text-stone-500 mt-1">
              High-intent custom rug inquiries
            </p>
          </div>
        </div>
      </div>

      {/* ── Two Column Insights ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Posts by Views */}
        <div className="bg-white border border-stone-200/80 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#B5573A]" />
              <h3 className="font-serif text-base font-semibold text-stone-900">
                Top Performing Articles
              </h3>
            </div>
            <span className="text-xs text-stone-400">By reader views</span>
          </div>

          {data.topPosts.length === 0 ? (
            <p className="text-xs text-stone-400 py-6 text-center">
              No published articles with view records yet.
            </p>
          ) : (
            <div className="divide-y divide-stone-100">
              {data.topPosts.map((post, idx) => (
                <div
                  key={post.id}
                  className="py-3 flex items-center justify-between gap-4 group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-stone-100 text-stone-600 font-mono text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        className="text-xs font-medium text-stone-900 hover:text-[#B5573A] transition truncate block"
                      >
                        {post.title}
                        <ExternalLink className="w-3 h-3 inline ml-1 opacity-0 group-hover:opacity-100 transition" />
                      </Link>
                      <p className="text-[11px] text-stone-400 font-mono mt-0.5">
                        /blog/{post.slug}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-semibold text-stone-900 block font-mono">
                      {post.viewCount.toLocaleString()} views
                    </span>
                    <span className="text-[11px] text-stone-500 font-mono">
                      {post.productClicks} product clicks
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Traffic by UTM Source / Channel */}
        <div className="bg-white border border-stone-200/80 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-[#B5573A]" />
              <h3 className="font-serif text-base font-semibold text-stone-900">
                Traffic by UTM Distribution Channel
              </h3>
            </div>
            <Link
              href="/admin/blog/distribution"
              className="text-xs text-[#B5573A] hover:underline"
            >
              Distribution Hub →
            </Link>
          </div>

          {Object.keys(data.utmByPlatform).length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <p className="text-xs text-stone-400">
                No outbound distribution clicks recorded yet.
              </p>
              <p className="text-[11px] text-stone-400 max-w-sm mx-auto">
                Tracked clicks will populate here whenever readers arrive with UTM parameters generated in the Distribution Hub.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {Object.entries(data.utmByPlatform).map(([platform, clicks]) => {
                const max = Math.max(...Object.values(data.utmByPlatform), 1);
                const pct = Math.round((clicks / max) * 100);
                return (
                  <div key={platform} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-stone-800">{platform}</span>
                      <span className="font-mono text-stone-500 font-medium">
                        {clicks} clicks
                      </span>
                    </div>
                    <div className="w-full bg-stone-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-[#B5573A] h-2 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Conversion Attribution Tables ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Custom Inquiries Attributed to Blog */}
        <div className="bg-white border border-stone-200/80 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-stone-100">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
              Recent Attributed Inquiries
            </h4>
            <span className="text-[11px] text-stone-400">Source: Blog</span>
          </div>

          {data.inquiryRecentFromBlog.length === 0 ? (
            <p className="text-xs text-stone-400 py-4 text-center">
              No inquiries attributed to blog articles yet.
            </p>
          ) : (
            <div className="divide-y divide-stone-100">
              {data.inquiryRecentFromBlog.map((inq) => (
                <div key={inq.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-medium text-stone-900 block">{inq.name}</span>
                    <span className="text-[11px] text-stone-500 font-mono">{inq.email}</span>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {inq.source || "BLOG"}
                    </span>
                    <span className="text-[10px] text-stone-400 block mt-0.5">
                      {new Date(inq.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Newsletter Signups Attributed to Blog */}
        <div className="bg-white border border-stone-200/80 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-stone-100">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
              Recent Blog Newsletter Signups
            </h4>
            <span className="text-[11px] text-stone-400">CTA Subscriptions</span>
          </div>

          {data.newsletterRecentFromBlog.length === 0 ? (
            <p className="text-xs text-stone-400 py-4 text-center">
              No blog newsletter signups yet.
            </p>
          ) : (
            <div className="divide-y divide-stone-100">
              {data.newsletterRecentFromBlog.map((sub) => (
                <div key={sub.id} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-stone-900 font-mono">{sub.email}</span>
                  <div className="text-right">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-amber-50 text-amber-700 border border-amber-200">
                      {sub.source || "BLOG"}
                    </span>
                    <span className="text-[10px] text-stone-400 block mt-0.5">
                      {new Date(sub.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
