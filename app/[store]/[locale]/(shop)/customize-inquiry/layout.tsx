import type { Metadata } from "next";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

export async function generateMetadata({ params }: { params: Promise<{ store?: string; locale?: string }> }): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/customize-inquiry", locale, store);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "تفصيل سجاد يدوي حسب الطلب | تفصيل معماري خاص | نوتيك راجز Knotiq Rugs"
    : "Custom Rug Design | Bespoke Made to Order | Knotiq Rugs";

  const description = isAr
    ? "صمم سجادتك اليدوية الخاصة بمقاسات وألوان ونقوش مخصصة لمشروعك السكني أو التجاري. حياكة حصرية بأنوال بهادوهي مع شحن دولي مؤمن."
    : "Create custom handmade rugs tailored to your exact size, colors, and pattern vision. Work with expert weavers for residential and trade projects.";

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

export default function CustomInquiryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
