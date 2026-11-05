import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/require-admin";
import { getAdminQuotationById } from "@/actions/admin-quotations";
import QuotationComposer from "@/components/admin/quotations/QuotationComposer";

export const metadata: Metadata = {
  title: "Edit Quotation | Knotiq Rugs Atelier Admin",
  robots: {
    index: false,
    follow: false,
  },
};

interface EditQuotationPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditQuotationPage({ params }: EditQuotationPageProps) {
  await requireAdmin();
  const { id } = await params;

  const quote = await getAdminQuotationById(id);

  if (!quote) {
    notFound();
  }

  return <QuotationComposer initialData={quote} isNew={false} />;
}

