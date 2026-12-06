import { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth-session";
import { db } from "@/lib/db";
import { getReferrerBalance } from "@/lib/referral/service";
import { ReferrerPortalClient } from "@/components/referral/ReferrerPortalClient";

export const metadata: Metadata = {
  title: "Partner & Influencer Portal | Knotiq Rugs",
  description: "Track your referral earnings, copy your bespoke promo code and link, and view real-time commission status.",
};

export default async function ReferrerPortalPage({
  searchParams,
}: {
  searchParams?: Promise<{ code?: string; email?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const session = await getCurrentSession();

  let referrer = null;
  let balance = null;

  // 1. Try finding by logged-in user id
  if (session?.userId) {
    referrer = await db.referrer.findFirst({
      where: { userId: session.userId },
      include: {
        codes: {
          include: {
            _count: { select: { clicks: true, attributions: true } },
          },
        },
        attributions: {
          take: 20,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            orderId: true,
            discountAmount: true,
            commissionAmount: true,
            commissionAmountInr: true,
            currency: true,
            status: true,
            approvalDueDate: true,
            createdAt: true,
            order: {
              select: {
                orderNumber: true,
              },
            },
          },
        },
        payouts: {
          take: 10,
          orderBy: { paidAt: "desc" },
        },
      },
    });
  }

  // 2. Fallback: Search by code if provided in query params (for quick preview from email links)
  if (!referrer && resolvedParams?.code) {
    const cleanCode = resolvedParams.code.trim().toUpperCase();
    referrer = await db.referrer.findFirst({
      where: {
        codes: { some: { code: cleanCode } },
      },
      include: {
        codes: {
          include: {
            _count: { select: { clicks: true, attributions: true } },
          },
        },
        attributions: {
          take: 20,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            orderId: true,
            discountAmount: true,
            commissionAmount: true,
            commissionAmountInr: true,
            currency: true,
            status: true,
            approvalDueDate: true,
            createdAt: true,
            order: {
              select: {
                orderNumber: true,
              },
            },
          },
        },
        payouts: {
          take: 10,
          orderBy: { paidAt: "desc" },
        },
      },
    });
  }

  if (referrer) {
    balance = await getReferrerBalance(referrer.id);
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1B16] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <ReferrerPortalClient
          referrer={referrer}
          balance={balance}
          userEmail={null}
        />
      </div>
    </div>
  );
}
