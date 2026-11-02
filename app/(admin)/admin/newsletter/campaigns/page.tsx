import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import NewsletterCampaignsClient, {
  CampaignSummary,
} from "@/components/admin/newsletter/NewsletterCampaignsClient";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterCampaignsPage() {
  await requireAdmin();

  const campaigns = await db.newsletterCampaign.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      template: true,
      _count: {
        select: { sends: true },
      },
    },
  });

  const formatted: CampaignSummary[] = campaigns.map((c) => ({
    id: c.id,
    name: c.name,
    subject: c.subject,
    status: c.status as any,
    scheduledAt: c.scheduledAt
      ? new Date(c.scheduledAt).toLocaleString("en-IN")
      : null,
    sentAt: c.sentAt ? new Date(c.sentAt).toLocaleString("en-IN") : null,
    createdAt: new Date(c.createdAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    recipientCount: c._count.sends,
    templateName: c.template?.name || null,
  }));

  return <NewsletterCampaignsClient campaigns={formatted} />;
}

