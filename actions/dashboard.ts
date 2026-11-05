"use server";

import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { getUnifiedLeads } from "@/actions/leads";
import { LeadType } from "@/types/leads";
import {
  getLiveFxRates,
  DEFAULT_FALLBACK_RATES,
  convertOrderAmountToINR,
} from "@/lib/currency/fx";

export { convertOrderAmountToINR };

export interface DashboardDateRange {
  rangeKey: string;
  startDate: Date;
  endDate: Date;
  prevStartDate: Date;
  prevEndDate: Date;
  label: string;
  prevLabel: string;
}

export interface KpiMetric {
  value: string | number;
  rawValue: number;
  prevRawValue?: number;
  delta?: {
    value: string;
    type: "increase" | "decrease" | "neutral" | "urgent";
    comparisonLabel?: string;
  };
  subtext?: string;
  badge?: {
    label: string;
    variant: "default" | "warning" | "danger" | "success";
  };
  sparkline?: number[];
  sparklineColor?: string;
  href?: string;
}

export interface DashboardData {
  success: boolean;
  dateRange: {
    rangeKey: string;
    label: string;
    prevLabel: string;
  };
  kpis: {
    newLeads: KpiMetric;
    awaitingReply: KpiMetric;
    quotesSent: KpiMetric;
    orders: KpiMetric;
    revenue: KpiMetric;
    lowStock: KpiMetric;
    tradePending: KpiMetric;
  };
  needsAttention: {
    overdueLeads: {
      id: string;
      name: string;
      email: string;
      type: LeadType;
      title: string;
      hoursOverdue: number;
      createdAt: string;
      href: string;
    }[];
    missingImages: {
      id: string;
      name: string;
      slug: string;
      reason: "no_images" | "missing_alt";
      imageCount: number;
      href: string;
    }[];
    missingSeo: {
      id: string;
      name: string;
      slug: string;
      missingFields: string[];
      href: string;
    }[];
  };
  charts: {
    timeSeries: {
      date: string;
      fullDate: string;
      revenue: number;
      orders: number;
      leads: number;
    }[];
    pipeline: {
      stage: string;
      count: number;
      color: string;
    }[];
  };
  recentOrders: {
    id: string;
    orderNumber: number;
    customer: string;
    email: string;
    amount: string;
    originalAmount?: string;
    status: string;
    date: string;
  }[];
  lowStockProducts: {
    id: string;
    sku: string;
    productName: string;
    productSlug: string;
    size: string;
    color: string;
    stock: number;
  }[];
  // Backward compatibility fields for legacy callers
  stats: {
    totalRevenue: number;
    totalOrders: number;
    totalCustomers: number;
    productsInStock: number;
    revenueChange: string;
    ordersChange: string;
    customersChange: string;
    pendingInquiriesCount: number;
    unreadContactsCount: number;
  };
}

/**
 * Calculates start and end bounds for the specified preset along with
 * an equal-length preceding period window.
 */
function resolveDateRange(rangeKey = "30d"): DashboardDateRange {
  const now = new Date();
  let startDate: Date;
  let endDate = new Date(now);
  let prevStartDate: Date;
  let prevEndDate: Date;

  switch (rangeKey) {
    case "today": {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
      const dayDiffMs = now.getTime() - startDate.getTime();
      prevStartDate = new Date(startDate.getTime() - 24 * 60 * 60 * 1000);
      prevEndDate = new Date(prevStartDate.getTime() + dayDiffMs);
      break;
    }
    case "7d": {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      startDate.setHours(0, 0, 0, 0);
      prevEndDate = new Date(startDate.getTime() - 1);
      prevStartDate = new Date(startDate.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    }
    case "this_month": {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
      const elapsedMs = now.getTime() - startDate.getTime();
      prevStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0);
      prevEndDate = new Date(prevStartDate.getTime() + elapsedMs);
      break;
    }
    case "last_month": {
      startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0);
      endDate = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
      prevStartDate = new Date(now.getFullYear(), now.getMonth() - 2, 1, 0, 0, 0);
      prevEndDate = new Date(now.getFullYear(), now.getMonth() - 1, 0, 23, 59, 59);
      break;
    }
    case "ytd": {
      startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0);
      const elapsedMs = now.getTime() - startDate.getTime();
      prevStartDate = new Date(now.getFullYear() - 1, 0, 1, 0, 0, 0);
      prevEndDate = new Date(prevStartDate.getTime() + elapsedMs);
      break;
    }
    case "30d":
    default: {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      startDate.setHours(0, 0, 0, 0);
      prevEndDate = new Date(startDate.getTime() - 1);
      prevStartDate = new Date(startDate.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    }
  }

  const formatShort = (d: Date) =>
    d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

  const label = `${formatShort(startDate)} – ${formatShort(endDate)}`;
  const prevLabel = `${formatShort(prevStartDate)} – ${formatShort(prevEndDate)}`;

  return {
    rangeKey,
    startDate,
    endDate,
    prevStartDate,
    prevEndDate,
    label,
    prevLabel,
  };
}

/**
 * Calculates percentage delta vs previous period
 */
function calculateDelta(
  current: number,
  previous: number,
  reverse = false
): {
  value: string;
  type: "increase" | "decrease" | "neutral" | "urgent";
  comparisonLabel: string;
} {
  if (previous === 0) {
    if (current === 0) {
      return { value: "0%", type: "neutral", comparisonLabel: "vs prev period" };
    }
    return {
      value: "+100%",
      type: reverse ? "urgent" : "increase",
      comparisonLabel: "vs prev period",
    };
  }

  const pct = Math.round(((current - previous) / previous) * 100 * 10) / 10;
  if (pct === 0) {
    return { value: "0%", type: "neutral", comparisonLabel: "vs prev period" };
  }

  if (pct > 0) {
    return {
      value: `+${pct}%`,
      type: reverse ? "urgent" : "increase",
      comparisonLabel: "vs prev period",
    };
  }

  return {
    value: `${pct}%`,
    type: reverse ? "increase" : "decrease",
    comparisonLabel: "vs prev period",
  };
}

export async function getDashboardData(rangeKey = "30d"): Promise<DashboardData> {
  await requireAdmin();

  try {
    const dateRange = resolveDateRange(rangeKey);
    const { startDate, endDate, prevStartDate, prevEndDate } = dateRange;

    // --- Parallel Queries ---
    const [
      // Current period paid orders & revenue
      currentOrders,
      // Previous period paid orders & revenue
      prevOrders,
      // Total orders count in window
      totalOrdersCurrent,
      totalOrdersPrev,
      // Active customers
      totalCustomers,
      // Products in stock count
      productsInStock,
      // Low stock variants (stock <= 5)
      lowStockVariants,
      // Out of stock variants (stock == 0)
      outOfStockCount,
      // Pending trade applications
      pendingTradeAppsCount,
      prevPendingTradeAppsCount,
      // All Unified leads (provides SLA breakdown & pipeline status)
      unifiedLeadsResult,
      // Products for SEO & image asset audit
      activeProducts,
      // Recent orders list
      recentOrders,
      // Live FX rates against base INR
      liveFxRates,
    ] = await Promise.all([
      db.order.findMany({
        where: {
          isPaid: true,
          createdAt: { gte: startDate, lte: endDate },
        },
        select: {
          id: true,
          orderNumber: true,
          totalAmount: true,
          currency: true,
          fxRate: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      }),

      db.order.findMany({
        where: {
          isPaid: true,
          createdAt: { gte: prevStartDate, lte: prevEndDate },
        },
        select: {
          totalAmount: true,
          currency: true,
          fxRate: true,
        },
      }),

      db.order.count({
        where: { createdAt: { gte: startDate, lte: endDate } },
      }),

      db.order.count({
        where: { createdAt: { gte: prevStartDate, lte: prevEndDate } },
      }),

      db.user.count({ where: { role: "CUSTOMER" } }),

      db.product.count({ where: { isArchived: false } }),

      db.productVariant.findMany({
        where: { stock: { lte: 5 } },
        take: 8,
        orderBy: { stock: "asc" },
        select: {
          id: true,
          sku: true,
          size: true,
          color: true,
          stock: true,
          product: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
      }),

      db.productVariant.count({
        where: { stock: { equals: 0 } },
      }),

      db.tradeApplication.count({
        where: { status: "PENDING" },
      }),

      db.tradeApplication.count({
        where: {
          status: "PENDING",
          createdAt: { gte: prevStartDate, lte: prevEndDate },
        },
      }),

      getUnifiedLeads(),

      db.product.findMany({
        where: { isArchived: false },
        select: {
          id: true,
          name: true,
          slug: true,
          metaTitle: true,
          metaDesc: true,
          images: {
            select: {
              id: true,
              url: true,
              altText: true,
            },
          },
        },
      }),

      db.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          totalAmount: true,
          currency: true,
          fxRate: true,
          status: true,
          createdAt: true,
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      }),

      getLiveFxRates().catch(() => DEFAULT_FALLBACK_RATES),
    ]);

    // 1. REVENUE CALCULATION (All currencies converted to base INR)
    const currentRevenueTotal = currentOrders.reduce(
      (acc, o) => acc + convertOrderAmountToINR(o, liveFxRates),
      0
    );
    const prevRevenueTotal = prevOrders.reduce(
      (acc, o) => acc + convertOrderAmountToINR(o, liveFxRates),
      0
    );
    const revenueDelta = calculateDelta(currentRevenueTotal, prevRevenueTotal);

    // 2. ORDERS CALCULATION
    const ordersDelta = calculateDelta(totalOrdersCurrent, totalOrdersPrev);

    // 3. LEADS & SLA PROCESSING
    const allLeads = unifiedLeadsResult.leads;

    const leadsInCurrentRange = allLeads.filter((l) => {
      const d = new Date(l.createdAt);
      return d >= startDate && d <= endDate;
    });

    const leadsInPrevRange = allLeads.filter((l) => {
      const d = new Date(l.createdAt);
      return d >= prevStartDate && d <= prevEndDate;
    });

    const newLeadsDelta = calculateDelta(
      leadsInCurrentRange.length,
      leadsInPrevRange.length
    );

    // Unreplied SLA leads
    const unrepliedLeads = allLeads.filter((l) => !l.firstRepliedAt && l.stage !== "WON" && l.stage !== "LOST");
    const overdueLeadsList = unrepliedLeads.filter((l) => l.slaStatus === "BREACHED");
    const warningLeadsList = unrepliedLeads.filter((l) => l.slaStatus === "WARNING");

    // 4. QUOTES SENT
    const quotedLeadsCurrent = allLeads.filter((l) => {
      const d = new Date(l.createdAt);
      return l.stage === "QUOTED" && d >= startDate && d <= endDate;
    });

    const quotedLeadsPrev = allLeads.filter((l) => {
      const d = new Date(l.createdAt);
      return l.stage === "QUOTED" && d >= prevStartDate && d <= prevEndDate;
    });

    const quotesDelta = calculateDelta(
      quotedLeadsCurrent.length,
      quotedLeadsPrev.length
    );

    // 5. TRADE PENDING DELTA
    const tradeDelta = calculateDelta(
      pendingTradeAppsCount,
      prevPendingTradeAppsCount,
      true
    );

    // --- TIME-SERIES AGGREGATOR FOR CHARTS & SPARKLINES ---
    const dayMap = new Map<
      string,
      { fullDate: string; revenue: number; orders: number; leads: number }
    >();

    // Generate buckets for each day in range
    const loopDate = new Date(startDate);
    while (loopDate <= endDate) {
      const dateKey = loopDate.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      });
      const fullDate = loopDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      dayMap.set(dateKey, { fullDate, revenue: 0, orders: 0, leads: 0 });
      loopDate.setDate(loopDate.getDate() + 1);
    }

    // Populate revenue & orders into buckets
    for (const order of currentOrders) {
      const d = new Date(order.createdAt);
      const dateKey = d.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      });
      const bucket = dayMap.get(dateKey);
      if (bucket) {
        bucket.revenue += convertOrderAmountToINR(order, liveFxRates);
        bucket.orders += 1;
      }
    }

    // Populate leads into buckets
    for (const lead of leadsInCurrentRange) {
      const d = new Date(lead.createdAt);
      const dateKey = d.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      });
      const bucket = dayMap.get(dateKey);
      if (bucket) {
        bucket.leads += 1;
      }
    }

    const timeSeriesChartData = Array.from(dayMap.entries()).map(
      ([date, vals]) => ({
        date,
        fullDate: vals.fullDate,
        revenue: Math.round(vals.revenue),
        orders: vals.orders,
        leads: vals.leads,
      })
    );

    const revenueSparkline = timeSeriesChartData.map((d) => d.revenue);
    const ordersSparkline = timeSeriesChartData.map((d) => d.orders);
    const leadsSparkline = timeSeriesChartData.map((d) => d.leads);

    // --- PIPELINE STAGE DISTRIBUTION ---
    const pipelineData = [
      {
        stage: "New",
        count: allLeads.filter((l) => l.stage === "NEW").length,
        color: "#1B2A41",
      },
      {
        stage: "Contacted",
        count: allLeads.filter((l) => l.stage === "CONTACTED").length,
        color: "#1D5FA8",
      },
      {
        stage: "Quoted",
        count: allLeads.filter((l) => l.stage === "QUOTED").length,
        color: "#B7791F",
      },
      {
        stage: "Sample",
        count: allLeads.filter((l) => l.stage === "SAMPLE").length,
        color: "#8B5CF6",
      },
      {
        stage: "Won",
        count: allLeads.filter((l) => l.stage === "WON").length,
        color: "#2F7D4F",
      },
    ];

    // --- "NEEDS ATTENTION" AUDIT PROCESSING ---
    // 1. Overdue Replies (> 24h)
    const overdueLeads = overdueLeadsList.slice(0, 8).map((l) => ({
      id: l.id,
      name: l.contactName,
      email: l.contactEmail,
      type: l.type,
      title: l.title,
      hoursOverdue: Math.max(1, Math.round(l.hoursSinceCreated - 24)),
      createdAt: l.createdAt,
      href: `/admin/leads/${l.id}?type=${l.type}`,
    }));

    // 2. Missing Images or Missing Alt Text
    const missingImages: DashboardData["needsAttention"]["missingImages"] = [];
    for (const prod of activeProducts) {
      if (!prod.images || prod.images.length === 0) {
        missingImages.push({
          id: prod.id,
          name: prod.name,
          slug: prod.slug,
          reason: "no_images",
          imageCount: 0,
          href: `/admin/products/${prod.id}`,
        });
      } else if (prod.images.some((img) => !img.altText || !img.altText.trim())) {
        missingImages.push({
          id: prod.id,
          name: prod.name,
          slug: prod.slug,
          reason: "missing_alt",
          imageCount: prod.images.length,
          href: `/admin/products/${prod.id}`,
        });
      }
      if (missingImages.length >= 8) break;
    }

    // 3. Missing SEO (Meta Title / Description)
    const missingSeo: DashboardData["needsAttention"]["missingSeo"] = [];
    for (const prod of activeProducts) {
      const missingFields: string[] = [];
      if (!prod.metaTitle || !prod.metaTitle.trim()) missingFields.push("Meta Title");
      if (!prod.metaDesc || !prod.metaDesc.trim()) missingFields.push("Meta Description");

      if (missingFields.length > 0) {
        missingSeo.push({
          id: prod.id,
          name: prod.name,
          slug: prod.slug,
          missingFields,
          href: `/admin/products/${prod.id}`,
        });
      }
      if (missingSeo.length >= 8) break;
    }

    return {
      success: true,
      dateRange: {
        rangeKey: dateRange.rangeKey,
        label: dateRange.label,
        prevLabel: dateRange.prevLabel,
      },
      kpis: {
        newLeads: {
          value: leadsInCurrentRange.length,
          rawValue: leadsInCurrentRange.length,
          prevRawValue: leadsInPrevRange.length,
          delta: newLeadsDelta,
          sparkline: leadsSparkline,
          sparklineColor: "#2F7D4F",
          href: "/admin/leads",
        },
        awaitingReply: {
          value: unrepliedLeads.length,
          rawValue: unrepliedLeads.length,
          subtext: `${overdueLeadsList.length} overdue (>24h), ${warningLeadsList.length} due soon`,
          badge: overdueLeadsList.length > 0
            ? { label: `${overdueLeadsList.length} Overdue`, variant: "danger" }
            : warningLeadsList.length > 0
            ? { label: `${warningLeadsList.length} Due Soon`, variant: "warning" }
            : { label: "SLA Healthy", variant: "success" },
          href: "/admin/leads?sla=BREACHED",
        },
        quotesSent: {
          value: quotedLeadsCurrent.length,
          rawValue: quotedLeadsCurrent.length,
          prevRawValue: quotedLeadsPrev.length,
          delta: quotesDelta,
          sparkline: timeSeriesChartData.map((d) => (d.orders > 0 ? 1 : 0)),
          sparklineColor: "#B7791F",
          href: "/admin/leads?stage=QUOTED",
        },
        orders: {
          value: totalOrdersCurrent,
          rawValue: totalOrdersCurrent,
          prevRawValue: totalOrdersPrev,
          delta: ordersDelta,
          sparkline: ordersSparkline,
          sparklineColor: "#B5573A",
          href: "/admin/orders",
        },
        revenue: {
          value: `₹${Math.round(currentRevenueTotal).toLocaleString("en-IN")}`,
          rawValue: Math.round(currentRevenueTotal),
          prevRawValue: Math.round(prevRevenueTotal),
          delta: revenueDelta,
          sparkline: revenueSparkline,
          sparklineColor: "#1B2A41",
          href: "/admin/orders",
          subtext: "Converted to INR (₹) at locked/live FX",
        },
        lowStock: {
          value: lowStockVariants.length,
          rawValue: lowStockVariants.length,
          subtext: outOfStockCount > 0 ? `${outOfStockCount} zero-stock items` : "Stock threshold ≤ 5",
          badge: outOfStockCount > 0
            ? { label: `${outOfStockCount} Stockout`, variant: "danger" }
            : lowStockVariants.length > 0
            ? { label: "Low Stock", variant: "warning" }
            : { label: "In Stock", variant: "success" },
          href: "/admin/inventory",
        },
        tradePending: {
          value: pendingTradeAppsCount,
          rawValue: pendingTradeAppsCount,
          prevRawValue: prevPendingTradeAppsCount,
          delta: tradeDelta,
          subtext: `${pendingTradeAppsCount} pending verification`,
          badge: pendingTradeAppsCount > 0 ? { label: "Review Req", variant: "warning" } : undefined,
          href: "/admin/trade",
        },
      },
      needsAttention: {
        overdueLeads,
        missingImages,
        missingSeo,
      },
      charts: {
        timeSeries: timeSeriesChartData,
        pipeline: pipelineData,
      },
      recentOrders: recentOrders.map((o) => {
        const inrAmount = convertOrderAmountToINR(o, liveFxRates);
        const isNonInr = o.currency && o.currency.toUpperCase() !== "INR";
        return {
          id: o.id,
          orderNumber: o.orderNumber,
          customer: `${o.user?.firstName || "Customer"} ${o.user?.lastName || ""}`.trim(),
          email: o.user?.email || "No email",
          amount: `₹${Math.round(inrAmount).toLocaleString("en-IN")}`,
          originalAmount: isNonInr
            ? `${(o.currency || "").toUpperCase()} ${Number(o.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            : undefined,
          status: o.status,
          date: new Date(o.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          }),
        };
      }),
      lowStockProducts: lowStockVariants.map((v) => ({
        id: v.id,
        sku: v.sku,
        productName: v.product.name,
        productSlug: v.product.slug,
        size: v.size,
        color: v.color || "Standard",
        stock: v.stock,
      })),
      // Legacy backward compatibility fields
      stats: {
        totalRevenue: currentRevenueTotal,
        totalOrders: totalOrdersCurrent,
        totalCustomers,
        productsInStock,
        revenueChange: revenueDelta.value,
        ordersChange: ordersDelta.value,
        customersChange: "+0%",
        pendingInquiriesCount: allLeads.filter((l) => l.stage === "NEW").length,
        unreadContactsCount: overdueLeadsList.length,
      },
    };
  } catch (err) {
    console.error("getDashboardData error:", err);
    return {
      success: false,
      dateRange: {
        rangeKey,
        label: "Selected Period",
        prevLabel: "Previous Period",
      },
      kpis: {
        newLeads: { value: 0, rawValue: 0 },
        awaitingReply: { value: 0, rawValue: 0 },
        quotesSent: { value: 0, rawValue: 0 },
        orders: { value: 0, rawValue: 0 },
        revenue: { value: "₹0", rawValue: 0 },
        lowStock: { value: 0, rawValue: 0 },
        tradePending: { value: 0, rawValue: 0 },
      },
      needsAttention: {
        overdueLeads: [],
        missingImages: [],
        missingSeo: [],
      },
      charts: {
        timeSeries: [],
        pipeline: [],
      },
      recentOrders: [],
      lowStockProducts: [],
      stats: {
        totalRevenue: 0,
        totalOrders: 0,
        totalCustomers: 0,
        productsInStock: 0,
        revenueChange: "0%",
        ordersChange: "0%",
        customersChange: "0%",
        pendingInquiriesCount: 0,
        unreadContactsCount: 0,
      },
    };
  }
}
