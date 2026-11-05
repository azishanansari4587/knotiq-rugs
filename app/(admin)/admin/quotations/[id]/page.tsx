import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { getAdminQuotationById } from "@/actions/admin-quotations";
import QuotationDetailClient from "@/components/admin/quotations/QuotationDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Quotation Details | Knotiq Rugs Admin`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function QuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const quote = await getAdminQuotationById(id);

  if (!quote) {
    notFound();
  }

  return <QuotationDetailClient quote={quote} />;
}

