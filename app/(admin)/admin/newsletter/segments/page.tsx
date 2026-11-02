import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import NewsletterSegmentsClient from "@/components/admin/newsletter/NewsletterSegmentsClient";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterSegmentsPage() {
  await requireAdmin();

  const [
    retailCount,
    tradeCount,
    arabicCount,
    engagedCount,
    pendingCount,
    atRiskCount,
  ] = await Promise.all([
    db.subscriber.count({ where: { type: "RETAIL", status: "SUBSCRIBED" } }),
    db.subscriber.count({
      where: { type: { in: ["TRADE", "DESIGNER"] }, status: "SUBSCRIBED" },
    }),
    db.subscriber.count({ where: { locale: "ar", status: "SUBSCRIBED" } }),
    db.subscriber.count({
      where: { engagementScore: { gte: 80 }, status: "SUBSCRIBED" },
    }),
    db.subscriber.count({ where: { status: "PENDING_CONFIRMATION" } }),
    db.subscriber.count({
      where: { engagementScore: { lt: 30 }, status: "SUBSCRIBED" },
    }),
  ]);

  const segments = [
    {
      id: "retail_collectors",
      name: "Retail Collectors",
      description: "Individual homeowners and rug connoisseurs purchasing directly for residence spaces.",
      count: retailCount,
      iconName: "retail",
      filterQuery: "type=RETAIL",
      badgeText: "B2C",
    },
    {
      id: "trade_designers",
      name: "Trade & Interior Designers",
      description: "Architects, interior design studios, and hospitality firms looking for custom commissions.",
      count: tradeCount,
      iconName: "trade",
      filterQuery: "type=TRADE",
      badgeText: "B2B",
    },
    {
      id: "arabic_readers",
      name: "Arabic Language Readers (العربية)",
      description: "Subscribers in UAE, GCC, and Saudi Arabia who receive localized Arabic dispatches.",
      count: arabicCount,
      iconName: "arabic",
      filterQuery: "locale=ar",
      badgeText: "MENA",
    },
    {
      id: "highly_engaged",
      name: "VIP / Highly Engaged",
      description: "Subscribers with an engagement score of 80+ who regularly open and click lookbooks.",
      count: engagedCount,
      iconName: "engaged",
      filterQuery: "status=SUBSCRIBED",
      badgeText: "Score 80+",
    },
    {
      id: "pending_confirmation",
      name: "Pending Double Opt-In",
      description: "Subscribers who signed up recently but have not yet clicked their 7-day verification link.",
      count: pendingCount,
      iconName: "pending",
      filterQuery: "status=PENDING_CONFIRMATION",
      badgeText: "Action Needed",
    },
    {
      id: "at_risk",
      name: "At-Risk / Win-Back",
      description: "Subscribers who have not engaged in over 90 days. Ideal for gentle re-engagement notes.",
      count: atRiskCount,
      iconName: "at_risk",
      filterQuery: "status=SUBSCRIBED",
      badgeText: "Low Score",
    },
  ];

  return <NewsletterSegmentsClient segments={segments} />;
}

