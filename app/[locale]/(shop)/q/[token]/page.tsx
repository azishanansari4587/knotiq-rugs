import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicQuotation } from "@/actions/public-quotations";
import PublicQuotationClient from "@/components/shop/PublicQuotationClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const res = await getPublicQuotation(token);

  if (!res.success || !res.quote) {
    return {
      title: "Quotation Not Found | Knotiq Rugs",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `Quotation ${res.quote.quoteNumber} | Knotiq Rugs Bespoke Atelier`,
    description: `Official quotation proposal for ${res.quote.buyerName} from Knotiq Rugs Atelier.`,
    robots: { index: false, follow: false },
  };
}

export default async function PublicQuotationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const res = await getPublicQuotation(token);

  if (!res.success || !res.quote) {
    notFound();
  }

  return <PublicQuotationClient quote={res.quote} />;
}

