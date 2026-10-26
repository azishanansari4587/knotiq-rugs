"use server";

import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";
import { resolveCountryCode } from "@/lib/incoterms";

export type ReportDateRange = "7d" | "30d" | "90d" | "all";

export interface PaymentReportsData {
  range: ReportDateRange;
  generatedAt: string;
  summary: {
    totalOrders: number;
    paidOrders: number;
    failedOrders: number;
    refundedOrdersCount: number;
    refundRatePercent: number;
    totalRefundedVolumeInr: number;
    totalGrossVolumeInr: number;
    totalNetVolumeInr: number;
    overallAovInr: number;
  };
  revenueByCurrency: {
    currency: string;
    orderCount: number;
    grossVolume: number;
    refundedVolume: number;
    netVolume: number;
    aov: number;
    sharePercent: number;
  }[];
  revenueByProvider: {
    provider: string;
    orderCount: number;
    volumeInr: number;
    sharePercent: number;
    refundCount: number;
    failedAttemptsCount: number;
  }[];
  revenueByCountry: {
    country: string;
    countryName: string;
    orderCount: number;
    volumeInr: number;
    sharePercent: number;
  }[];
  couponPerformance: {
    code: string;
    type: string;
    redemptionsCount: number;
    totalDiscountGiven: number;
    revenueInfluencedInr: number;
  }[];
  failedPaymentReasons: {
    reason: string;
    count: number;
    provider: string;
    lastOccurredAt: string;
  }[];
  webhookActivity: {
    totalEvents: number;
    processedEvents: number;
    duplicateEventsPrevented: number;
    recentEvents: {
      id: string;
      provider: string;
      type: string;
      receivedAt: string;
      processedAt: string | null;
    }[];
  };
}

/**
 * Approximate conversion rates to base INR for aggregate comparative reporting
 */
const CURRENCY_TO_INR: Record<string, number> = {
  INR: 1,
  USD: 87.5,
  EUR: 94.2,
  GBP: 110.8,
  AED: 23.8,
  AUD: 56.4,
  CAD: 63.2,
  SGD: 65.1,
  JPY: 0.58,
};

function convertToInr(amount: number, currency: string): number {
  const rate = CURRENCY_TO_INR[currency.toUpperCase()] || 87.5;
  return amount * rate;
}

const COUNTRY_NAMES: Record<string, string> = {
  IN: "India",
  US: "United States",
  GB: "United Kingdom",
  AE: "United Arab Emirates",
  CA: "Canada",
  AU: "Australia",
  DE: "Germany",
  FR: "France",
  SG: "Singapore",
  SA: "Saudi Arabia",
  CH: "Switzerland",
  IT: "Italy",
  NL: "Netherlands",
  JP: "Japan",
};

/**
 * Fetch comprehensive payment and financial reports for the Admin Hub
 */
export async function getPaymentReports(
  range: ReportDateRange = "30d"
): Promise<{ success: boolean; data?: PaymentReportsData; error?: string }> {
  try {
    await requireAdmin();

    let startDate: Date | null = null;
    const now = new Date();

    if (range === "7d") {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (range === "30d") {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (range === "90d") {
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    }

    const whereOrder: any = startDate ? { createdAt: { gte: startDate } } : {};

    // 1. Fetch Orders with Payments, Refunds, and Redemptions
    const orders = (await (db.order.findMany as any)({
      where: whereOrder,
      include: {
        payments: true,
        refunds: true,
        events: true,
      },
      orderBy: { createdAt: "desc" },
    })) as any[];

    // 2. Fetch Coupon Redemptions in Date Range
    const whereRedemption: any = startDate ? { createdAt: { gte: startDate } } : {};
    let redemptions: any[] = [];
    try {
      redemptions = await (db as any).couponRedemption.findMany({
        where: whereRedemption,
        include: {
          coupon: true,
          order: { select: { id: true, totalAmount: true, currency: true } },
        },
      });
    } catch {
      // In case table is empty or loading
    }

    // 3. Fetch Webhook Events in Date Range
    const whereWebhook: any = startDate ? { receivedAt: { gte: startDate } } : {};
    let webhookEvents: any[] = [];
    try {
      webhookEvents = await (db as any).webhookEvent.findMany({
        where: whereWebhook,
        orderBy: { receivedAt: "desc" },
        take: 50,
      });
    } catch {
      // Fallback
    }

    // --- AGGREGATE CALCULATIONS ---
    let totalGrossInr = 0;
    let totalRefundedInr = 0;
    let paidOrdersCount = 0;
    let refundedOrdersCount = 0;

    const currencyMap: Record<
      string,
      { count: number; gross: number; refunded: number }
    > = {};
    const providerMap: Record<
      string,
      { count: number; volumeInr: number; refundCount: number; failedCount: number }
    > = {};
    const countryMap: Record<string, { count: number; volumeInr: number }> = {};
    const failedReasonsMap: Record<
      string,
      { count: number; provider: string; lastOccurred: Date }
    > = {};

    for (const order of orders) {
      const currency = (order.currency || "INR").toUpperCase();
      const amount = Number(order.totalAmount || 0);
      const isPaid = order.isPaid || ["PAID", "PARTIALLY_REFUNDED"].includes(order.paymentStatus);
      const isRefunded =
        order.paymentStatus === "REFUNDED" ||
        order.paymentStatus === "PARTIALLY_REFUNDED" ||
        (order.refunds && order.refunds.length > 0);

      // Provider
      const provider = (order.paymentProvider || "UNKNOWN").toUpperCase();
      if (!providerMap[provider]) {
        providerMap[provider] = { count: 0, volumeInr: 0, refundCount: 0, failedCount: 0 };
      }

      // Check payment attempts for failures
      if (order.payments && Array.isArray(order.payments)) {
        for (const p of order.payments) {
          if (p.status === "FAILED") {
            providerMap[provider].failedCount += 1;
            const reasonKey = p.errorMessage || p.errorCode || "Payment Declined";
            if (!failedReasonsMap[reasonKey]) {
              failedReasonsMap[reasonKey] = {
                count: 0,
                provider: p.provider || provider,
                lastOccurred: p.createdAt || order.createdAt,
              };
            }
            failedReasonsMap[reasonKey].count += 1;
            if (p.createdAt && p.createdAt > failedReasonsMap[reasonKey].lastOccurred) {
              failedReasonsMap[reasonKey].lastOccurred = p.createdAt;
            }
          }
        }
      }

      if (isPaid) {
        paidOrdersCount += 1;
        const volumeInr = convertToInr(amount, currency);
        totalGrossInr += volumeInr;

        providerMap[provider].count += 1;
        providerMap[provider].volumeInr += volumeInr;

        // Currency Breakdown
        if (!currencyMap[currency]) {
          currencyMap[currency] = { count: 0, gross: 0, refunded: 0 };
        }
        currencyMap[currency].count += 1;
        currencyMap[currency].gross += amount;

        // Country Breakdown
        let countryCode = "IN";
        try {
          if (order.shippingAddressJson && typeof order.shippingAddressJson === "object") {
            countryCode = resolveCountryCode(order.shippingAddressJson.country || "IN");
          } else if (order.shippingAddress) {
            const parsed = JSON.parse(order.shippingAddress);
            countryCode = resolveCountryCode(parsed.country || "IN");
          }
        } catch {
          countryCode = "IN";
        }

        if (!countryMap[countryCode]) {
          countryMap[countryCode] = { count: 0, volumeInr: 0 };
        }
        countryMap[countryCode].count += 1;
        countryMap[countryCode].volumeInr += volumeInr;
      }

      // Refunds calculation
      if (isRefunded) {
        refundedOrdersCount += 1;
        providerMap[provider].refundCount += 1;

        let orderRefundTotal = 0;
        if (order.refunds && order.refunds.length > 0) {
          for (const ref of order.refunds) {
            orderRefundTotal += Number(ref.amount || 0);
          }
        } else if (order.paymentStatus === "REFUNDED") {
          orderRefundTotal = amount;
        }

        const refundInr = convertToInr(orderRefundTotal, currency);
        totalRefundedInr += refundInr;

        if (currencyMap[currency]) {
          currencyMap[currency].refunded += orderRefundTotal;
        }
      }
    }

    const totalNetInr = Math.max(0, totalGrossInr - totalRefundedInr);
    const overallAovInr = paidOrdersCount > 0 ? totalGrossInr / paidOrdersCount : 0;
    const refundRatePercent =
      paidOrdersCount > 0 ? (refundedOrdersCount / paidOrdersCount) * 100 : 0;

    // Build revenueByCurrency list
    const revenueByCurrency = Object.entries(currencyMap)
      .map(([curr, stat]) => {
        const net = Math.max(0, stat.gross - stat.refunded);
        const aov = stat.count > 0 ? stat.gross / stat.count : 0;
        const inrEquivalent = convertToInr(stat.gross, curr);
        const sharePercent = totalGrossInr > 0 ? (inrEquivalent / totalGrossInr) * 100 : 0;
        return {
          currency: curr,
          orderCount: stat.count,
          grossVolume: stat.gross,
          refundedVolume: stat.refunded,
          netVolume: net,
          aov,
          sharePercent: Number(sharePercent.toFixed(1)),
        };
      })
      .sort((a, b) => b.grossVolume - a.grossVolume);

    // Build revenueByProvider list
    const revenueByProvider = Object.entries(providerMap)
      .map(([prov, stat]) => {
        const sharePercent = totalGrossInr > 0 ? (stat.volumeInr / totalGrossInr) * 100 : 0;
        return {
          provider: prov,
          orderCount: stat.count,
          volumeInr: stat.volumeInr,
          sharePercent: Number(sharePercent.toFixed(1)),
          refundCount: stat.refundCount,
          failedAttemptsCount: stat.failedCount,
        };
      })
      .sort((a, b) => b.volumeInr - a.volumeInr);

    // Build revenueByCountry list
    const revenueByCountry = Object.entries(countryMap)
      .map(([code, stat]) => {
        const sharePercent = totalGrossInr > 0 ? (stat.volumeInr / totalGrossInr) * 100 : 0;
        return {
          country: code,
          countryName: COUNTRY_NAMES[code] || code,
          orderCount: stat.count,
          volumeInr: stat.volumeInr,
          sharePercent: Number(sharePercent.toFixed(1)),
        };
      })
      .sort((a, b) => b.volumeInr - a.volumeInr);

    // Build couponPerformance list
    const couponMap: Record<
      string,
      { type: string; count: number; discount: number; revenueInfluenced: number }
    > = {};

    for (const r of redemptions) {
      const code = r.coupon?.code || "PROMO";
      if (!couponMap[code]) {
        couponMap[code] = {
          type: r.coupon?.type || "PERCENT",
          count: 0,
          discount: 0,
          revenueInfluenced: 0,
        };
      }
      couponMap[code].count += 1;
      couponMap[code].discount += Number(r.amount || 0);
      if (r.order) {
        const orderInr = convertToInr(
          Number(r.order.totalAmount || 0),
          r.order.currency || "INR"
        );
        couponMap[code].revenueInfluenced += orderInr;
      }
    }

    const couponPerformance = Object.entries(couponMap)
      .map(([code, stat]) => ({
        code,
        type: stat.type,
        redemptionsCount: stat.count,
        totalDiscountGiven: stat.discount,
        revenueInfluencedInr: stat.revenueInfluenced,
      }))
      .sort((a, b) => b.revenueInfluencedInr - a.revenueInfluencedInr);

    // Build failedPaymentReasons list
    const failedPaymentReasons = Object.entries(failedReasonsMap)
      .map(([reason, stat]) => ({
        reason,
        count: stat.count,
        provider: stat.provider,
        lastOccurredAt: stat.lastOccurred.toISOString(),
      }))
      .sort((a, b) => b.count - a.count);

    // Build webhookActivity
    const processedEvents = webhookEvents.filter((e) => e.processedAt !== null).length;
    const webhookActivity = {
      totalEvents: webhookEvents.length,
      processedEvents,
      duplicateEventsPrevented: webhookEvents.length - processedEvents,
      recentEvents: webhookEvents.slice(0, 15).map((e) => ({
        id: e.id,
        provider: e.provider,
        type: e.type,
        receivedAt: e.receivedAt ? e.receivedAt.toISOString() : new Date().toISOString(),
        processedAt: e.processedAt ? e.processedAt.toISOString() : null,
      })),
    };

    return {
      success: true,
      data: {
        range,
        generatedAt: now.toISOString(),
        summary: {
          totalOrders: orders.length,
          paidOrders: paidOrdersCount,
          failedOrders: orders.length - paidOrdersCount,
          refundedOrdersCount,
          refundRatePercent: Number(refundRatePercent.toFixed(1)),
          totalRefundedVolumeInr: Math.round(totalRefundedInr),
          totalGrossVolumeInr: Math.round(totalGrossInr),
          totalNetVolumeInr: Math.round(totalNetInr),
          overallAovInr: Math.round(overallAovInr),
        },
        revenueByCurrency,
        revenueByProvider,
        revenueByCountry,
        couponPerformance,
        failedPaymentReasons,
        webhookActivity,
      },
    };
  } catch (error: any) {
    console.error("Error generating payment reports:", error);
    return { success: false, error: error.message || "Failed to generate payment reports" };
  }
}

/**
 * Export payment reports summary to CSV format
 */
export async function exportPaymentReportsCsv(range: ReportDateRange = "30d") {
  const result = await getPaymentReports(range);
  if (!result.success || !result.data) {
    throw new Error(result.error || "Failed to generate report CSV");
  }

  const { data } = result;

  const lines: string[] = [];
  lines.push(`Knotiq Rugs - Financial & Payment Report (${range.toUpperCase()})`);
  lines.push(`Generated At,${data.generatedAt}`);
  lines.push("");

  // Summary
  lines.push("--- SUMMARY (INR Base Equivalent) ---");
  lines.push("Metric,Value");
  lines.push(`Total Orders,${data.summary.totalOrders}`);
  lines.push(`Paid Orders,${data.summary.paidOrders}`);
  lines.push(`Gross Volume (INR),${data.summary.totalGrossVolumeInr}`);
  lines.push(`Total Refunded (INR),${data.summary.totalRefundedVolumeInr}`);
  lines.push(`Net Volume (INR),${data.summary.totalNetVolumeInr}`);
  lines.push(`Average Order Value (INR),${data.summary.overallAovInr}`);
  lines.push(`Refund Rate (%),${data.summary.refundRatePercent}%`);
  lines.push("");

  // Currency
  lines.push("--- REVENUE BY CURRENCY ---");
  lines.push("Currency,Orders Count,Gross Volume,Refunded,Net Volume,AOV,Share (%)");
  for (const c of data.revenueByCurrency) {
    lines.push(
      `${c.currency},${c.orderCount},${c.grossVolume.toFixed(2)},${c.refundedVolume.toFixed(2)},${c.netVolume.toFixed(2)},${c.aov.toFixed(2)},${c.sharePercent}%`
    );
  }
  lines.push("");

  // Provider
  lines.push("--- REVENUE BY PAYMENT PROVIDER ---");
  lines.push("Provider,Paid Orders,Volume (INR),Share (%),Refunds Count,Failed Attempts");
  for (const p of data.revenueByProvider) {
    lines.push(
      `${p.provider},${p.orderCount},${p.volumeInr.toFixed(2)},${p.sharePercent}%,${p.refundCount},${p.failedAttemptsCount}`
    );
  }
  lines.push("");

  // Country
  lines.push("--- REVENUE BY DESTINATION COUNTRY ---");
  lines.push("Country Code,Country Name,Orders,Volume (INR),Share (%)");
  for (const co of data.revenueByCountry) {
    lines.push(
      `${co.country},"${co.countryName}",${co.orderCount},${co.volumeInr.toFixed(2)},${co.sharePercent}%`
    );
  }
  lines.push("");

  // Coupons
  lines.push("--- COUPON PERFORMANCE ---");
  lines.push("Coupon Code,Type,Redemptions,Total Discount Given,Revenue Influenced (INR)");
  for (const cp of data.couponPerformance) {
    lines.push(
      `"${cp.code}",${cp.type},${cp.redemptionsCount},${cp.totalDiscountGiven.toFixed(2)},${cp.revenueInfluencedInr.toFixed(2)}`
    );
  }

  const csvContent = lines.join("\n");
  const filename = `knotiq-payments-report-${range}-${new Date().toISOString().split("T")[0]}.csv`;

  return { success: true, csv: csvContent, filename };
}
