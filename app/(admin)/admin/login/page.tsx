import type { Metadata } from "next";
import AdminLoginForm from "@/components/admin/auth/AdminLoginForm";

export const metadata: Metadata = {
  title: "Staff Authentication | Knotiq Rugs Admin",
  description: "Secure staff entrance for the Knotiq Rugs administration panel.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const resolvedParams = await searchParams;
  const callbackUrl = resolvedParams.callbackUrl || "/admin/dashboard";

  return (
    <div className="w-full max-w-md mx-auto p-4 sm:p-6">
      <div className="bg-white rounded-xl shadow-lg border border-stone-200 overflow-hidden">
        {/* Header */}
        <div className="px-8 pt-8 pb-6 border-b border-stone-100 text-center bg-stone-50/50">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-stone-900 text-stone-100 font-bold text-lg mb-3 shadow-sm">
            K
          </div>
          <h1 className="text-xl font-bold tracking-tight text-stone-900">
            Knotiq Rugs Staff Portal
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Restricted administrative area. All activities are monitored and logged.
          </p>
        </div>

        {/* Login Form Component */}
        <div className="p-8">
          <AdminLoginForm callbackUrl={callbackUrl} />
        </div>

        {/* Security Notice Footer */}
        <div className="px-8 py-3 bg-stone-50 border-t border-stone-100 text-center text-[11px] text-stone-400">
          TLS 1.3 Encrypted &bull; 12h Session Auto-expiry &bull; IP-gated
        </div>
      </div>
    </div>
  );
}
