import React from "react";
import type { Metadata } from "next";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import AboutClient from "@/components/about/AboutClient";
import { COMPANY_FACTS, getFactRobots } from "@/lib/company-facts";
import { SITE_URL, getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

interface AboutProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: AboutProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/about", locale);
  const ogLocales = getOpenGraphLocales(locale);
  const robots = getFactRobots("identity");

  const title = isAr
    ? "عن نوتيك راجز: قصة الحرفة والأنوال المتوارثة في بهادوهي | Knotiq Rugs"
    : "About Knotiq Rugs | Bhadohi Loom Heritage & Atelier Story";

  const description = isAr
    ? "تعرف على تاريخ نوتيك راجز العائلي بأنوال بهادوهي، التزامنا برفاهية الحرفيين، وتصنيع السجاد المعقود يدوياً من الصوف النيوزيلندي والحرير الفاخر."
    : "Discover the generational weaving heritage of Knotiq Rugs. Handcrafted luxury carpets woven on traditional Bhadohi timber looms with direct atelier provenance.";

  return {
    title,
    description,
    robots,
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

export default async function AboutPage({ params }: AboutProps) {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";

  const breadcrumbItems = [
    { label: isAr ? "الرئيسية" : "Home", href: "/" },
    { label: isAr ? "عن الشركة" : "About Knotiq" },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "About Us",
            item: `${SITE_URL}/about`,
          },
        ],
      },
      {
        "@type": "Organization",
        name: COMPANY_FACTS.identity.tradeName,
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        contactPoint: {
          "@type": "ContactPoint",
          telephone: COMPANY_FACTS.identity.supportPhone,
          contactType: "Customer Support and Trade Inquiries",
          email: COMPANY_FACTS.identity.supportEmail,
          areaServed: "Worldwide",
          availableLanguage: ["English", "Arabic", "Hindi"],
        },
      },
      {
        "@type": "LocalBusiness",
        name: COMPANY_FACTS.identity.tradeName,
        url: SITE_URL,
        telephone: COMPANY_FACTS.identity.supportPhone,
        email: COMPANY_FACTS.identity.supportEmail,
        address: {
          "@type": "PostalAddress",
          streetAddress: COMPANY_FACTS.identity.workshopAddress.street,
          addressLocality: COMPANY_FACTS.identity.workshopAddress.city,
          addressRegion: COMPANY_FACTS.identity.workshopAddress.state,
          postalCode: COMPANY_FACTS.identity.workshopAddress.postalCode,
          addressCountry: COMPANY_FACTS.identity.workshopAddress.country,
        },
        priceRange: "$$$$",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-bg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Client Component with Interactive Storytelling */}
      <AboutClient />
    </div>
  );
}
