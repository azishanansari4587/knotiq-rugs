import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-session";
import { getAdminOrderDetails } from "@/actions/admin-orders";
import AdminOrderDetailsClient from "@/components/admin/orders/AdminOrderDetailsClient";

export default async function AdminOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }> | { id: string };
}) {
  const resolvedParams = await Promise.resolve(params);
  const { id } = resolvedParams;

  // Cryptographically enforced admin session check
  await requireAdmin();

  const result = await getAdminOrderDetails(id);

  if (!result.success || !result.order) {
    notFound();
  }

  return <AdminOrderDetailsClient initialOrder={result.order as any} />;
}
