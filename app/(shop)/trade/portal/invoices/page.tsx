import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { getTradeInvoices } from "@/actions/trade-portal";
import { InvoicesClient } from "@/components/trade/InvoicesClient";

export const metadata: Metadata = {
  title: "Invoices & Payments",
};

export default async function TradeInvoicesPage(props: {
  searchParams?: Promise<{ status?: string }>;
}) {
  const session = await requireTradeApproved("/trade/portal/invoices");
  const account = session.tradeAccount!;

  const searchParams = props.searchParams ? await props.searchParams : {};
  const data = await getTradeInvoices({ status: searchParams.status });

  return (
    <InvoicesClient
      invoices={data.invoices.map((inv: any) => ({
        ...inv,
        dueDate: inv.dueDate.toISOString(),
        issuedDate: inv.issuedDate.toISOString(),
        payments: inv.payments.map((p: any) => ({
          ...p,
          createdAt: p.createdAt.toISOString(),
        })),
      }))}
      totalOutstanding={data.totalOutstanding}
      currency={account.currency || "USD"}
      creditLimit={data.creditLimit}
      availableCredit={data.availableCredit}
    />
  );
}
