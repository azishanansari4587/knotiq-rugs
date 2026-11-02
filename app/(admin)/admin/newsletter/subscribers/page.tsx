import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import NewsletterSubscribersClient, {
  SubscriberRow,
} from "@/components/admin/newsletter/NewsletterSubscribersClient";

export const dynamic = "force-dynamic";

export default async function AdminNewsletterSubscribersPage() {
  await requireAdmin();

  const [subscribers, totalCount, confirmedCount, pendingCount, unsubscribedCount] =
    await Promise.all([
      db.subscriber.findMany({
        orderBy: { createdAt: "desc" },
        take: 200,
        include: {
          consentLogs: {
            orderBy: { createdAt: "desc" },
            take: 3,
          },
        },
      }),
      db.subscriber.count(),
      db.subscriber.count({ where: { status: "SUBSCRIBED" } }),
      db.subscriber.count({ where: { status: "PENDING_CONFIRMATION" } }),
      db.subscriber.count({ where: { status: "UNSUBSCRIBED" } }),
    ]);

  const formatted: SubscriberRow[] = subscribers.map((sub) => ({
    id: sub.id,
    email: sub.email,
    name: sub.name,
    status: sub.status as any,
    type: sub.type as any,
    locale: sub.locale,
    country: sub.country,
    engagementScore: sub.engagementScore || 50,
    tags: Array.isArray(sub.tags) ? (sub.tags as string[]) : [],
    createdAt: new Date(sub.createdAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
    confirmedAt: sub.confirmedAt
      ? new Date(sub.confirmedAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : null,
    consentLogs: sub.consentLogs.map((log) => ({
      action: log.action,
      source: log.source,
      createdAt: new Date(log.createdAt).toLocaleString("en-IN"),
      userAgent: log.userAgent,
    })),
  }));

  return (
    <NewsletterSubscribersClient
      initialSubscribers={formatted}
      counts={{
        total: totalCount,
        confirmed: confirmedCount,
        pending: pendingCount,
        unsubscribed: unsubscribedCount,
      }}
    />
  );
}

