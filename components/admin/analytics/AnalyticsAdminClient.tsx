"use client";

import React, { useState } from "react";
import {
  Users,
  Eye,
  Activity,
  UserCheck,
  TrendingUp,
  Globe,
  Compass,
  Monitor,
  Download,
  Filter,
  Search,
  ChevronRight,
  ShieldCheck,
  Ruler,
  Layers,
  ArrowUpRight,
} from "lucide-react";

interface AnalyticsAdminClientProps {
  initialOverview: any;
  initialFunnel: any[];
  initialProducts: any[];
  initialSizeGuide: any;
  initialLeads: any[];
}

export default function AnalyticsAdminClient({
  initialOverview,
  initialFunnel,
  initialProducts,
  initialSizeGuide,
  initialLeads,
}: AnalyticsAdminClientProps) {
  const [activeTab, setActiveTab] = useState<
    "overview" | "funnel" | "products" | "journey" | "leads" | "sizeGuide"
  >("overview");

  const [dateRange, setDateRange] = useState<string>("7d");
  const [searchVisitorId, setSearchVisitorId] = useState<string>("");

  const overview = initialOverview;
  const funnel = initialFunnel;
  const products = initialProducts;
  const sizeGuide = initialSizeGuide;
  const leads = initialLeads;

  // CSV Export utility
  const handleExportCsv = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    if (activeTab === "products") {
      csvContent += "Product ID,Name,Views,Wishlists,Quote Clicks,WhatsApp Clicks,Enquiries,Conversion Rate\n";
      products.forEach((p) => {
        csvContent += `"${p.productId}","${p.name}",${p.views},${p.wishlists},${p.quoteClicks},${p.whatsappClicks},${p.enquiries},"${p.viewToEnquiryRate}"\n`;
      });
    } else if (activeTab === "funnel") {
      csvContent += "Step,Name,Sessions,Conversion Rate,Dropoff Rate\n";
      funnel.forEach((f) => {
        csvContent += `${f.step},"${f.name}",${f.count},"${f.conversionRate}%","${f.dropoffRate}%"\n`;
      });
    } else {
      csvContent += "Channel,Count\n";
      overview.channels.forEach((c: any) => {
        csvContent += `"${c.name}",${c.count}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `knotiq_analytics_${activeTab}_${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "overview", label: "Overview" },
            { id: "funnel", label: "Conversion Funnel" },
            { id: "products", label: "Product Performance" },
            { id: "leads", label: "Lead Attribution" },
            { id: "sizeGuide", label: "Size Guide Insights" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-stone-900 text-white shadow-xs"
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-900"
          >
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="all">All Time</option>
          </select>

          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:border-stone-300 text-xs font-medium text-stone-700 shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Metric Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-500 font-medium uppercase tracking-wider">Total Visitors</span>
                <Users className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="mt-3 text-2xl font-serif font-bold text-stone-900">
                {overview.stats.totalVisitors.toLocaleString()}
              </div>
              <div className="mt-1 text-[11px] text-stone-400">
                {overview.stats.newVisitors.toLocaleString()} new • {overview.stats.returningVisitors.toLocaleString()} returning
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-500 font-medium uppercase tracking-wider">Total Sessions</span>
                <Eye className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="mt-3 text-2xl font-serif font-bold text-stone-900">
                {overview.stats.totalSessions.toLocaleString()}
              </div>
              <div className="mt-1 text-[11px] text-stone-400">30-min rolling sessions</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-500 font-medium uppercase tracking-wider">Active Now</span>
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
              </div>
              <div className="mt-3 text-2xl font-serif font-bold text-emerald-600">
                {overview.stats.activeNow}
              </div>
              <div className="mt-1 text-[11px] text-stone-400">Last 5 minutes</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-500 font-medium uppercase tracking-wider">Consent Rate</span>
                <ShieldCheck className="w-4 h-4 text-amber-600" />
              </div>
              <div className="mt-3 text-2xl font-serif font-bold text-stone-900">
                {overview.stats.consentRate}%
              </div>
              <div className="mt-1 text-[11px] text-stone-400">Analytics opted-in</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-500 font-medium uppercase tracking-wider">Today&apos;s Traffic</span>
                <Activity className="w-4 h-4 text-rose-600" />
              </div>
              <div className="mt-3 text-2xl font-serif font-bold text-stone-900">
                {overview.stats.todayVisitors.toLocaleString()}
              </div>
              <div className="mt-1 text-[11px] text-stone-400">Unique daily visitors</div>
            </div>
          </div>

          {/* Channels & Countries Split */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Traffic Channels */}
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-base font-semibold text-stone-900">Traffic Acquisition Channels</h3>
                <Compass className="w-4 h-4 text-stone-400" />
              </div>
              <div className="space-y-3">
                {overview.channels.map((ch: any) => {
                  const maxCount = Math.max(...overview.channels.map((c: any) => c.count), 1);
                  const pct = Math.round((ch.count / maxCount) * 100);
                  return (
                    <div key={ch.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="capitalize font-medium text-stone-700">
                          {ch.name === "ai_assistant" ? "AI Assistants (ChatGPT / Perplexity)" : ch.name}
                        </span>
                        <span className="text-stone-500 font-mono">{ch.count}</span>
                      </div>
                      <div className="h-2 w-full bg-stone-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-stone-900 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* UAE Emirates & Top Countries */}
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-base font-semibold text-stone-900">UAE Emirates Breakdown</h3>
                <span className="text-[11px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                  UAE Focus
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {overview.uaeEmirates.map((em: any) => (
                  <div key={em.emirate} className="p-3 bg-stone-50 border border-stone-200/80 rounded-xl">
                    <span className="text-[11px] text-stone-500 block truncate">{em.emirate}</span>
                    <span className="text-base font-serif font-bold text-stone-900 mt-0.5 block">{em.count}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-stone-200">
                <h4 className="text-xs font-semibold text-stone-600 uppercase tracking-wider mb-2">Global Countries</h4>
                <div className="flex flex-wrap gap-2">
                  {overview.countries.map((c: any) => (
                    <span key={c.country} className="text-xs bg-stone-100 px-2.5 py-1 rounded-lg text-stone-700 font-medium">
                      {c.country}: <strong className="text-stone-900">{c.count}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Landing Pages & Devices */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
              <h3 className="font-serif text-base font-semibold text-stone-900 mb-3">Top Landing Pages</h3>
              <div className="divide-y divide-stone-100">
                {overview.topLandingPages.map((lp: any) => (
                  <div key={lp.path} className="py-2.5 flex items-center justify-between text-xs">
                    <span className="font-mono text-stone-700 truncate max-w-[280px]">{lp.path}</span>
                    <span className="font-medium text-stone-900">{lp.count} visits</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
              <h3 className="font-serif text-base font-semibold text-stone-900 mb-3">Device Breakdown</h3>
              <div className="grid grid-cols-3 gap-3">
                {overview.devices.map((d: any) => (
                  <div key={d.device} className="p-4 bg-stone-50 border border-stone-200 rounded-xl text-center">
                    <Monitor className="w-5 h-5 mx-auto text-stone-500 mb-1" />
                    <span className="text-xs text-stone-500 block">{d.device}</span>
                    <span className="text-lg font-serif font-bold text-stone-900">{d.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CONVERSION FUNNEL */}
      {activeTab === "funnel" && (
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-6">
          <div>
            <h3 className="font-serif text-xl font-bold text-stone-900">Visitor-to-Enquiry Conversion Funnel</h3>
            <p className="text-xs text-stone-500 mt-1">
              Drop-off tracking from initial landing page visit to completed bespoke enquiry or quote submission.
            </p>
          </div>

          <div className="space-y-4">
            {funnel.map((step) => (
              <div key={step.step} className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-stone-900 text-white text-xs font-bold flex items-center justify-center">
                      {step.step}
                    </span>
                    <span className="font-serif text-sm font-semibold text-stone-900">{step.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-mono font-bold text-stone-900">{step.count} sessions</span>
                    <span className="text-xs text-stone-500 block">({step.conversionRate}% conversion)</span>
                  </div>
                </div>

                <div className="h-3 w-full bg-stone-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(step.conversionRate, 4)}%` }}
                  />
                </div>

                {step.dropoffRate > 0 && (
                  <div className="text-[11px] text-rose-600 font-medium">
                    ⚠️ {step.dropoffRate}% drop-off from previous milestone
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PRODUCT PERFORMANCE */}
      {activeTab === "products" && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-stone-200">
            <h3 className="font-serif text-lg font-bold text-stone-900">Catalog &amp; Rug Performance</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Individual product views, wishlist additions, quote clicks, and view-to-enquiry conversion velocity.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-600 uppercase tracking-wider font-semibold border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4 text-center">Views</th>
                  <th className="py-3 px-4 text-center">Wishlists</th>
                  <th className="py-3 px-4 text-center">Quote Clicks</th>
                  <th className="py-3 px-4 text-center">WhatsApp Clicks</th>
                  <th className="py-3 px-4 text-center">Enquiries</th>
                  <th className="py-3 px-4 text-right">View-to-Enquiry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-stone-400">
                      No product tracking events logged yet in selected range.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.productId} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3 px-4 font-medium text-stone-900 max-w-[220px] truncate">{p.name}</td>
                      <td className="py-3 px-4 text-center font-mono text-stone-700">{p.views}</td>
                      <td className="py-3 px-4 text-center font-mono text-stone-700">{p.wishlists}</td>
                      <td className="py-3 px-4 text-center font-mono text-stone-700">{p.quoteClicks}</td>
                      <td className="py-3 px-4 text-center font-mono text-stone-700">{p.whatsappClicks}</td>
                      <td className="py-3 px-4 text-center font-mono text-stone-700">{p.enquiries}</td>
                      <td className="py-3 px-4 text-right font-semibold text-emerald-700">{p.viewToEnquiryRate}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: LEAD ATTRIBUTION */}
      {activeTab === "leads" && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-stone-200">
            <h3 className="font-serif text-lg font-bold text-stone-900">Lead &amp; Enquiry Attribution</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Full-funnel attribution: First-touch acquisition channel, last-touch conversion channel, and products browsed before inquiring.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 text-stone-600 uppercase tracking-wider font-semibold border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Enquiry Type</th>
                  <th className="py-3 px-4">First-Touch</th>
                  <th className="py-3 px-4">Last-Touch</th>
                  <th className="py-3 px-4">Landing Page</th>
                  <th className="py-3 px-4">Products Viewed Prior</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {leads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-stone-400">
                      No enquiries captured yet in this timeframe.
                    </td>
                  </tr>
                ) : (
                  leads.map((lead) => (
                    <tr key={lead.eventId} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3 px-4 text-stone-500 whitespace-nowrap">
                        {new Date(lead.timestamp).toLocaleDateString()} {new Date(lead.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-3 px-4 font-medium text-stone-900">{lead.type}</td>
                      <td className="py-3 px-4 capitalize font-semibold text-indigo-700">{lead.firstTouchChannel}</td>
                      <td className="py-3 px-4 capitalize font-semibold text-emerald-700">{lead.lastTouchChannel}</td>
                      <td className="py-3 px-4 font-mono text-stone-600 truncate max-w-[180px]">{lead.landingPage}</td>
                      <td className="py-3 px-4 text-stone-600">
                        {lead.productsViewedBefore.length > 0
                          ? lead.productsViewedBefore.join(", ")
                          : "Direct Enquiry"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: SIZE GUIDE DEMAND INSIGHTS */}
      {activeTab === "sizeGuide" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-stone-500 uppercase tracking-wider font-medium">Unmet Size Demand</span>
                <Ruler className="w-4 h-4 text-rose-600" />
              </div>
              <div className="mt-3 text-2xl font-serif font-bold text-rose-600">{sizeGuide.noFitOccurrences}</div>
              <div className="mt-1 text-xs text-stone-400">&quot;No standard size fits&quot; triggers</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <span className="text-xs text-stone-500 uppercase tracking-wider font-medium block">Top Requested Room</span>
              <div className="mt-3 text-xl font-serif font-bold text-stone-900 truncate">
                {sizeGuide.topRoomTypes[0]?.room || "Living room"}
              </div>
              <div className="mt-1 text-xs text-stone-400">
                {sizeGuide.topRoomTypes[0]?.count || 0} measurements entered
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <span className="text-xs text-stone-500 uppercase tracking-wider font-medium block">Top Recommended Rug Size</span>
              <div className="mt-3 text-xl font-serif font-bold text-stone-900 truncate">
                {sizeGuide.topRecommendedSizes[0]?.size || "8x10 ft (240x300 cm)"}
              </div>
              <div className="mt-1 text-xs text-stone-400">
                {sizeGuide.topRecommendedSizes[0]?.count || 0} times suggested
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
              <h4 className="font-serif text-base font-semibold text-stone-900 mb-3">Room Type Distribution</h4>
              <div className="space-y-2">
                {sizeGuide.topRoomTypes.map((rt: any) => (
                  <div key={rt.room} className="flex justify-between py-1.5 border-b border-stone-100 text-xs">
                    <span className="font-medium text-stone-700">{rt.room}</span>
                    <span className="font-mono text-stone-900">{rt.count} inquiries</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
              <h4 className="font-serif text-base font-semibold text-stone-900 mb-3">Recent Custom Room Dimensions</h4>
              <div className="space-y-2">
                {sizeGuide.recentRoomDimensions.length === 0 ? (
                  <p className="text-xs text-stone-400 py-4">No custom dimensions entered yet.</p>
                ) : (
                  sizeGuide.recentRoomDimensions.map((dim: any, idx: number) => (
                    <div key={idx} className="flex justify-between py-1.5 border-b border-stone-100 text-xs">
                      <span className="text-stone-700">{dim.roomType}</span>
                      <span className="font-mono font-medium text-stone-900">
                        {dim.length} x {dim.width} cm
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
