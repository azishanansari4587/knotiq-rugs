import { requireAdmin } from "@/lib/require-admin";
import { getNewsletterAnalyticsSummaryAdmin } from "@/actions/admin-newsletter";
import NewsletterAnalyticsClient from "@/components/admin/newsletter/NewsletterAnalyticsClient";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterAnalyticsPage() {
  await requireAdmin();

  const summary = await getNewsletterAnalyticsSummaryAdmin();

  return <NewsletterAnalyticsClient metrics={summary} />;
}

