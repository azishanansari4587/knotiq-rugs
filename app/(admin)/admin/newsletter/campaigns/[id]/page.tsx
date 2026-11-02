import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import NewsletterCampaignComposer from "@/components/admin/newsletter/NewsletterCampaignComposer";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditNewsletterCampaignPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;

  const campaign = await db.newsletterCampaign.findUnique({
    where: { id },
    include: { template: true },
  });

  if (!campaign) {
    notFound();
  }

  return <NewsletterCampaignComposer initialCampaign={campaign} />;
}

