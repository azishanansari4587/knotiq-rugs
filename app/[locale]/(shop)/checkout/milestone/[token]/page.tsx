import { notFound } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ShieldAlert } from "lucide-react";
import { getMilestoneInstallmentDetails } from "@/actions/milestone-payment";
import MilestonePaymentClient from "@/components/checkout/MilestonePaymentClient";

export const dynamic = "force-dynamic";

interface MilestoneCheckoutPageProps {
  params: Promise<{ token: string; locale?: string }> | { token: string; locale?: string };
}

export default async function MilestoneCheckoutPage({ params }: MilestoneCheckoutPageProps) {
  const resolvedParams = await Promise.resolve(params);
  const token = resolvedParams.token;

  if (!token) {
    notFound();
  }

  const result = await getMilestoneInstallmentDetails(token);

  if (!result.success && result.isExpired) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#1F1B16] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E2D9CB] rounded-md p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl font-medium text-[#1F1B16]">
            Milestone Link Expired
          </h1>
          <p className="text-xs text-[#5F574D] leading-relaxed">
            This secure payment link has expired for security reasons. A fresh payment link has been dispatched to your email, or you may reach our atelier concierge directly.
          </p>
          <div className="pt-3">
            <Link
              href="/"
              className="inline-block px-5 py-2.5 bg-[#1F1B16] text-[#FAF7F2] text-xs uppercase tracking-wider font-medium rounded-md hover:bg-[#111C2E] transition-colors"
            >
              Return to Gallery
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!result.success || !result.installment || !result.order) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#1F1B16] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E2D9CB] rounded-md p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-2xl font-medium text-[#1F1B16]">
            Invalid Payment Link
          </h1>
          <p className="text-xs text-[#5F574D] leading-relaxed">
            {result.error || "The requested milestone payment link could not be verified."}
          </p>
          <div className="pt-3">
            <Link
              href="/"
              className="inline-block px-5 py-2.5 bg-[#1F1B16] text-[#FAF7F2] text-xs uppercase tracking-wider font-medium rounded-md hover:bg-[#111C2E] transition-colors"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MilestonePaymentClient
      token={token}
      installment={result.installment}
      order={result.order}
      stagesSummary={result.stagesSummary || []}
    />
  );
}

