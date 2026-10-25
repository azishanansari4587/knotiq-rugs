import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireTradeApproved } from "@/lib/trade-auth";
import { getTradeQuoteById } from "@/actions/trade-portal";
import { db, getTradeDb } from "@/lib/db";
import { QuoteDetailClient } from "@/components/trade/QuoteDetailClient";

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  return {
    title: `Quote #${params.id.slice(0, 8)}`,
  };
}

export default async function QuoteDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireTradeApproved("/trade/portal/quotes");
  const account = session.tradeAccount!;
  const params = await props.params;

  let quote: any = null;
  try {
    quote = await getTradeQuoteById(params.id);
  } catch (err) {
    notFound();
  }

  const prisma: any = getTradeDb() || db;
  const savedAddresses = await prisma.tradeAddress.findMany({
    where: { tradeAccountId: account.id },
  });

  return (
    <QuoteDetailClient
      quote={{
        ...quote,
        validUntil: quote.validUntil.toISOString(),
        createdAt: quote.createdAt.toISOString(),
      }}
      account={{
        id: account.id,
        companyName: account.companyName,
        currency: account.currency || "USD",
      }}
      savedAddresses={savedAddresses.map((a: any) => ({
        id: a.id,
        label: a.label,
        recipientName: a.recipientName,
        streetAddress: a.streetAddress,
        city: a.city,
        country: a.country,
      }))}
    />
  );
}
