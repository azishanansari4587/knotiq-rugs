import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getReferrerDetailAction } from "@/actions/referral";
import { ReferrerDetailClient } from "@/components/admin/referrals/ReferrerDetailClient";

export const metadata: Metadata = {
  title: "Partner Details | Knotiq Rugs Admin",
};

export default async function AdminReferrerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  try {
    const referrer = await getReferrerDetailAction(id);
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
        <ReferrerDetailClient referrer={referrer} />
      </div>
    );
  } catch (error) {
    notFound();
  }
}

