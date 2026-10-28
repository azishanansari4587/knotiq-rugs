import type { Metadata } from "next";
import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

interface DataDeletionLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale?: string }> }): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/data-deletion", locale);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "طلب حذف البيانات الشخصية | حقوق الخصوصية | نوتيك راجز Knotiq Rugs"
    : "Request Personal Data Deletion | Privacy Rights | Knotiq Rugs";

  const description = isAr
    ? "نموذج تقديم طلبات محو وحذف البيانات الشخصية وفقاً للائحة العامة لحماية البيانات (GDPR) وقوانين حماية الخصوصية الرقمية."
    : "Exercise your right to be forgotten under GDPR, CCPA, and DPDP. Submit your verified personal data erasure request to Knotiq Rugs.";

  return {
    title,
    description,
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      ...ogLocales,
    },
  };
}

export default function DataDeletionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

