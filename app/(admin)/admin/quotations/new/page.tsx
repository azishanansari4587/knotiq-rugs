import React from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/require-admin";
import { db } from "@/lib/db";
import QuotationComposer from "@/components/admin/quotations/QuotationComposer";

export const metadata: Metadata = {
  title: "New Quotation | Knotiq Rugs Atelier Admin",
  robots: {
    index: false,
    follow: false,
  },
};

interface NewQuotationPageProps {
  searchParams: Promise<{
    from?: string;
    id?: string;
  }>;
}

export default async function NewQuotationPage({ searchParams }: NewQuotationPageProps) {
  await requireAdmin();
  const resolvedParams = await searchParams;

  let initialData: any = null;

  if (resolvedParams.from && resolvedParams.id) {
    const { from, id } = resolvedParams;

    try {
      if (from === "custom_inquiry" || from === "custom_order") {
        const inq = await db.customInquiry.findUnique({ where: { id } });
        if (inq) {
          let firstInspirationImage: string | null = null;
          if (Array.isArray(inq.inspirationImages) && inq.inspirationImages.length > 0) {
            const first = inq.inspirationImages[0];
            firstInspirationImage = typeof first === "string" ? first : (first as any)?.url || null;
          } else if (typeof inq.inspirationImages === "string") {
            try {
              const parsed = JSON.parse(inq.inspirationImages);
              if (Array.isArray(parsed) && parsed.length > 0) {
                firstInspirationImage = typeof parsed[0] === "string" ? parsed[0] : parsed[0]?.url || null;
              } else {
                firstInspirationImage = inq.inspirationImages;
              }
            } catch {
              firstInspirationImage = inq.inspirationImages;
            }
          }

          initialData = {
            buyerName: inq.name,
            buyerEmail: inq.email,
            buyerPhone: inq.phone,
            buyerCountry: "US",
            projectName: "Bespoke Custom Rug Project",
            sourceType: "CustomInquiry",
            sourceId: inq.id,
            items: [
              {
                productName: inq.patternVision || "Custom Hand-Knotted Rug",
                imageUrl: firstInspirationImage,
                craft: "Hand-Knotted",
                quality: "300+ KPSI",
                size: inq.standardSize || '8\' x 10\' (240 x 300 cm)',
                color: inq.colors || "Custom Palette",
                material: "New Zealand Wool & Mulberry Silk",
                isCustom: true,
                quantity: 1,
                unitPrice: Number(inq.quotedPrice || 3200),
                unitPriceBaseINR: Number(inq.quotedPrice || 3200) * 83,
                leadTimeWeeks: "12-14 Weeks",
                notes: `Client pattern vision: ${inq.patternVision || "None"}`,
              },
            ],
          };
        }
      } else if (from === "trade") {
        const trade = await (db as any).tradeAccount?.findUnique({ where: { id } });
        if (trade) {
          initialData = {
            buyerName: trade.contactName || trade.companyName,
            buyerCompany: trade.companyName,
            buyerEmail: trade.contactEmail,
            buyerPhone: trade.phone,
            buyerCountry: trade.country || "US",
            buyerTaxId: trade.vatNumber,
            buyerType: trade.businessType === "INTERIOR_DESIGN" ? "INTERIOR_DESIGNER" : "WHOLESALE",
            tradeAccountId: trade.id,
            sourceType: "TradeAccount",
            sourceId: trade.id,
          };
        }
      } else if (from === "contact" || from === "inquiry") {
        const contact = await db.contactInquiry.findUnique({ where: { id } });
        if (contact) {
          initialData = {
            buyerName: `${contact.firstName || ""} ${contact.lastName || ""}`.trim(),
            buyerEmail: contact.email,
            buyerPhone: contact.phone,
            projectName: contact.inquiryType || "Rug Inquiry",
            sourceType: "ContactInquiry",
            sourceId: contact.id,
          };
        }
      } else if (from === "wholesale") {
        const ws = await db.wholesaleInquiry.findUnique({ where: { id } });
        if (ws) {
          const userObj = ws.userInfo && typeof ws.userInfo === "object" ? (ws.userInfo as any) : {};
          initialData = {
            buyerName: userObj.name || userObj.contactName || "Wholesale Partner",
            buyerCompany: userObj.companyName || userObj.company || null,
            buyerEmail: userObj.email || "",
            buyerPhone: userObj.phone || null,
            buyerCountry: userObj.country || "US",
            buyerTaxId: userObj.taxId || null,
            buyerType: "WHOLESALE",
            sourceType: "WholesaleInquiry",
            sourceId: ws.id,
          };
        }
      }
    } catch (e) {
      console.warn("Could not load prepopulated inquiry data for quotation:", e);
    }
  }

  return <QuotationComposer initialData={initialData} isNew={true} />;
}
