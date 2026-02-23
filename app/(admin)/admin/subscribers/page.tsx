import { db } from "@/lib/db";
import SubscribersClient from "@/components/admin/subscribers/SubscribersClient";

export default async function SubscribersPage() {
  const subscribers = await db.subscriber.findMany({
    orderBy: { createdAt: "desc" },
  });

  const formattedSubscribers = subscribers.map((sub) => ({
    id: sub.id,
    email: sub.email,
    createdAt: new Date(sub.createdAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  }));

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <SubscribersClient data={formattedSubscribers} />
    </div>
  );
}