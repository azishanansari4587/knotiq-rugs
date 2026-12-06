import React from "react";
import type { Metadata } from "next";
import { validateInviteToken } from "@/actions/trade-invite";
import { TradeInviteAcceptanceClient } from "@/components/trade/TradeInviteAcceptanceClient";

export const metadata: Metadata = {
  title: "Activate Trade Partner Account | Knotiq Rugs Haute Loom Atelier",
  description: "Complete your onboarding, set your confidential password, and activate your B2B trade account privileges.",
  robots: {
    index: false,
    follow: false,
  },
};

interface PageProps {
  searchParams: Promise<{
    token?: string;
  }>;
}

export default async function TradeAcceptInvitePage({ searchParams }: PageProps) {
  const params = (await searchParams) || {};
  const token = params.token || "";

  const initialValidation = await validateInviteToken(token);

  return (
    <TradeInviteAcceptanceClient
      token={token}
      initialValidation={initialValidation}
    />
  );
}
