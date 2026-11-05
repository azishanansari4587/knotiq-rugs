import React from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/require-admin";
import { getAdminQuotations } from "@/actions/admin-quotations";
import QuotationsListClient from "@/components/admin/quotations/QuotationsListClient";

export const metadata: Metadata = {
  title: "Quotations & Proformas | Knotiq Rugs Atelier Admin",
  robots: {
    index: false,
    follow: false,
  },
};

interface QuotationsPageProps {
  searchParams: Promise<{
    status?: string;
    currency?: string;
    buyerType?: string;
    search?: string;
    page?: string;
  }>;
}

export default async function QuotationsPage({ searchParams }: QuotationsPageProps) {
  await requireAdmin();
  const resolvedParams = await searchParams;

  const page = parseInt(resolvedParams.page || "1", 10);
  const status = resolvedParams.status as any;
  const currency = resolvedParams.currency;
  const buyerType = resolvedParams.buyerType as any;
  const search = resolvedParams.search;

  const data = await getAdminQuotations({
    status,
    currency,
    buyerType,
    search,
    page,
    limit: 25,
  });

  return (
    <QuotationsListClient
      initialQuotes={data.quotes}
      kpi={data.kpi}
      pagination={data.pagination}
      filters={{
        status,
        currency,
        buyerType,
        search,
      }}
    />
  );
}

