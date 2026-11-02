import { requireAdmin } from "@/lib/require-admin";
import { getNewsletterSettingsAdmin } from "@/actions/admin-newsletter";
import NewsletterSettingsClient from "@/components/admin/newsletter/NewsletterSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterSettingsPage() {
  await requireAdmin();

  const settings = await getNewsletterSettingsAdmin();

  return <NewsletterSettingsClient initialSettings={settings} />;
}

