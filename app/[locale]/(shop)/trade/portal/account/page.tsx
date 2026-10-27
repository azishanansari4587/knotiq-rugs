import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { getTradeAccountProfile } from "@/actions/trade-portal";
import { AccountClient } from "@/components/trade/AccountClient";

export const metadata: Metadata = {
  title: "Account & Team",
};

export default async function TradeAccountPage() {
  const session = await requireTradeApproved("/trade/portal/account");
  const data = await getTradeAccountProfile();

  return (
    <AccountClient
      account={{
        ...data.account,
        agreementAcceptedAt: data.account.agreementAcceptedAt
          ? data.account.agreementAcceptedAt.toISOString()
          : null,
      }}
      addresses={data.addresses}
      members={data.members.map((m: any) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
      }))}
    />
  );
}
