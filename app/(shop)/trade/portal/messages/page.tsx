import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { getTradeMessages, getBuyerDashboardData } from "@/actions/trade-portal";
import { db, getTradeDb } from "@/lib/db";
import { MessagesClient } from "@/components/trade/MessagesClient";

export const metadata: Metadata = {
  title: "Trade Messages",
};

export default async function TradeMessagesPage(props: {
  searchParams?: Promise<{ quoteId?: string; orderId?: string }>;
}) {
  const session = await requireTradeApproved("/trade/portal/messages");
  const account = session.tradeAccount!;
  const prisma: any = getTradeDb() || db;

  const searchParams = props.searchParams ? await props.searchParams : {};
  const [messages, dashboardData, quotes, orders] = await Promise.all([
    getTradeMessages({
      quoteId: searchParams.quoteId,
      orderId: searchParams.orderId,
    }),
    getBuyerDashboardData(),
    prisma.quote.findMany({
      where: { tradeAccountId: account.id },
      select: { id: true, quoteNumber: true },
    }),
    prisma.tradeOrder.findMany({
      where: { tradeAccountId: account.id },
      select: { id: true, orderNumber: true },
    }),
  ]);

  return (
    <MessagesClient
      messages={messages.map((m: any) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
      }))}
      accountManager={{
        ...dashboardData.accountManager,
        phone: dashboardData.accountManager.phone || "+971 58 254 9695",
      }}
      quotes={quotes}
      orders={orders}
      initialQuoteId={searchParams.quoteId}
      initialOrderId={searchParams.orderId}
    />
  );
}
