import { Metadata } from "next";
import { getReferralAdminOverview, getReferrersListAction } from "@/actions/referral";
import { ReferralsDashboardClient } from "@/components/admin/referrals/ReferralsDashboardClient";

export const metadata: Metadata = {
  title: "Referral & Influencer Program | Knotiq Rugs Atelier Admin",
  description: "Manage referral promo codes, influencer commissions, ledger balances, and payouts.",
};

export default async function AdminReferralsPage() {
  const [overview, referrersData] = await Promise.all([
    getReferralAdminOverview(),
    getReferrersListAction({ page: 1, limit: 100 }),
  ]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <ReferralsDashboardClient
        overview={overview}
        initialReferrers={referrersData.referrers}
      />
    </div>
  );
}

