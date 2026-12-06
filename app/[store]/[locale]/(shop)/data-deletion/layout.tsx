import type { Metadata } from "next";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface DataDeletionLayoutProps {
  children: React.ReactNode;
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ store?: string; locale?: string }> }): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/data-deletion", locale, store);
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

