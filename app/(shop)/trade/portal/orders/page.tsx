import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { getTradeOrders } from "@/actions/trade-portal";
import { OrdersListClient } from "@/components/trade/OrdersListClient";

export const metadata: Metadata = {
  title: "Production Orders",
};

export default async function OrdersPage(props: {
  searchParams?: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  const session = await requireTradeApproved("/trade/portal/orders");
  const account = session.tradeAccount!;

  const searchParams = props.searchParams ? await props.searchParams : {};
  const search = searchParams.search;
  const status = searchParams.status;
  const page = searchParams.page ? parseInt(searchParams.page, 10) : 1;

  const data = await getTradeOrders({
    search,
    status,
    page,
    limit: 15,
  });

  return (
    <OrdersListClient
      orders={data.orders.map((o: any) => ({
        ...o,
        createdAt: o.createdAt.toISOString(),
        targetDispatch: o.targetDispatch ? o.targetDispatch.toISOString() : null,
      }))}
      pagination={data.pagination}
      currency={account.currency || "USD"}
    />
  );
}
