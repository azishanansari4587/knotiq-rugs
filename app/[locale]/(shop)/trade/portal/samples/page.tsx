import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { getTradeSamplesAndMemos } from "@/actions/trade-portal";
import { SamplesAndMemoClient } from "@/components/trade/SamplesAndMemoClient";

export const metadata: Metadata = {
  title: "Samples & Memo Loans",
};

export default async function TradeSamplesPage() {
  const session = await requireTradeApproved("/trade/portal/samples");
  const account = session.tradeAccount!;

  const data = await getTradeSamplesAndMemos();

  return (
    <SamplesAndMemoClient
      companyName={account.companyName}
      sampleRequests={data.sampleRequests.map((s: any) => ({
        ...s,
        createdAt: s.createdAt.toISOString(),
      }))}
      memos={data.memos.map((m: any) => ({
        ...m,
        dispatchDate: m.dispatchDate.toISOString(),
        returnDueDate: m.returnDueDate.toISOString(),
        returnedDate: m.returnedDate ? m.returnedDate.toISOString() : null,
      }))}
      holds={data.holds.map((h: any) => ({
        ...h,
        expiresAt: h.expiresAt.toISOString(),
        createdAt: h.createdAt.toISOString(),
      }))}
    />
  );
}
