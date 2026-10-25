import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { db, getTradeDb } from "@/lib/db";
import { QuickOrderClient } from "@/components/trade/QuickOrderClient";

export const metadata: Metadata = {
  title: "Quick Order",
};

export default async function QuickOrderPage() {
  const session = await requireTradeApproved("/trade/portal/quick-order");
  const account = session.tradeAccount!;
  const prisma: any = getTradeDb() || db;

  // Fetch previous orders for reordering
  const previousOrders = await prisma.tradeOrder.findMany({
    where: { tradeAccountId: account.id },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      items: {
        select: {
          sku: true,
          quantity: true,
          productName: true,
        },
      },
    },
  });

  return (
    <QuickOrderClient
      currency={account.currency || "USD"}
      country={account.country || ""}
      previousOrders={previousOrders.map((o: any) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        createdAt: o.createdAt.toISOString(),
        totalAmount: Number(o.totalAmount),
        items: o.items,
      }))}
    />
  );
}
