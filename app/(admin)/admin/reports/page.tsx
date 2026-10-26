import { requireAdmin } from "@/lib/auth-session";
import { getPaymentReports } from "@/actions/admin-reports";
import AdminReportsClient from "@/components/admin/reports/AdminReportsClient";

export const metadata = {
  title: "Payment & Financial Reports | Knotiq Rugs Atelier Admin",
  description: "Multi-currency settlement reports, payment gateway conversions, refund metrics, and webhook audit.",
};

export default async function AdminReportsPage() {
  await requireAdmin();

  const result = await getPaymentReports("30d");

  if (!result.success || !result.data) {
    return (
      <div className="p-8 text-center text-rose-600 bg-white rounded-xl border border-rose-200">
        Failed to load payment reports: {result.error || "Unknown error"}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <AdminReportsClient initialData={result.data} />
    </div>
  );
}
