import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { getTradeQuotes } from "@/actions/trade-portal";
import { QuotesListClient } from "@/components/trade/QuotesListClient";

export const metadata: Metadata = {
  title: "Quotes & RFQs",
};

export default async function QuotesPage(props: {
  searchParams?: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  const session = await requireTradeApproved("/trade/portal/quotes");
  const account = session.tradeAccount!;

  const searchParams = props.searchParams ? await props.searchParams : {};
  const search = searchParams.search;
  const status = searchParams.status;
  const page = searchParams.page ? parseInt(searchParams.page, 10) : 1;

  const data = await getTradeQuotes({
    search,
    status,
    page,
    limit: 15,
  });

  return (
    <QuotesListClient
      quotes={data.quotes.map((q: any) => ({
        ...q,
        validUntil: q.validUntil.toISOString(),
        createdAt: q.createdAt.toISOString(),
      }))}
      pagination={data.pagination}
      currency={account.currency || "USD"}
      country={account.country || ""}
    />
  );
}
