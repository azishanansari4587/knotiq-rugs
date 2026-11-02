import { requireAdmin } from "@/lib/require-admin";
import NewsletterCampaignComposer from "@/components/admin/newsletter/NewsletterCampaignComposer";

export const dynamic = "force-dynamic";

export default async function NewNewsletterCampaignPage() {
  await requireAdmin();

  return <NewsletterCampaignComposer />;
}

