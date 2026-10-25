import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireTradeApproved } from "@/lib/trade-auth";
import { getTradeOrderById } from "@/actions/trade-portal";
import { OrderDetailClient } from "@/components/trade/OrderDetailClient";

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  return {
    title: `Order #${params.id.slice(0, 8)}`,
  };
}

export default async function OrderDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireTradeApproved("/trade/portal/orders");
  const account = session.tradeAccount!;
  const params = await props.params;

  let order: any = null;
  try {
    order = await getTradeOrderById(params.id);
  } catch (err) {
    notFound();
  }

  return (
    <OrderDetailClient
      order={{
        ...order,
        confirmedAt: order.confirmedAt.toISOString(),
        createdAt: order.createdAt.toISOString(),
        targetDispatch: order.targetDispatch ? order.targetDispatch.toISOString() : null,
        milestones: order.milestones.map((m: any) => ({
          ...m,
          createdAt: m.createdAt.toISOString(),
          completedAt: m.completedAt ? m.completedAt.toISOString() : null,
        })),
        shipments: order.shipments.map((s: any) => ({
          ...s,
          dispatchedAt: s.dispatchedAt.toISOString(),
          estimatedArrival: s.estimatedArrival ? s.estimatedArrival.toISOString() : null,
          deliveredAt: s.deliveredAt ? s.deliveredAt.toISOString() : null,
        })),
        invoices: order.invoices.map((inv: any) => ({
          ...inv,
          dueDate: inv.dueDate.toISOString(),
        })),
      }}
      account={{
        id: account.id,
        companyName: account.companyName,
        currency: account.currency || "USD",
      }}
    />
  );
}
