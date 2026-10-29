import React from "react";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { COMPANY_FACTS, getFactRobots, hasUnconfirmedFacts } from "@/lib/company-facts";
import { SITE_URL, getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";
import {
  Tag,
  Shield,
  Building,
  PackageCheck,
  FileCheck2,
  CheckCircle2,
  ArrowRight,
  HelpCircle,
  Sparkles,
  Lock,
  Layers,
  AlertTriangle,
} from "lucide-react";

interface PrivateLabelPageProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: PrivateLabelPageProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/private-label", locale);
  const ogLocales = getOpenGraphLocales(locale);
  const robots = getFactRobots("wholesale");

  const title = isAr
    ? "تصنيع سجاد بعلامة تجارية خاصة (Private Label): للمصممين والفنادق | Knotiq Rugs"
    : "Private Label Rug Manufacturer & OEM Collections | Knotiq Rugs";

  const description = isAr
    ? "خدمات تصنيع السجاد الحصرية بالعلامة التجارية الخاصة (OEM): بطاقات منسوجة مخصصة، تغليف احترافي، سرية التصاميم (NDA)، وتسليم مباشر للمشاريع."
    : "Private-label and white-label artisan rug manufacturing for luxury interior design studios, boutique retail brands, and hotel chains. Custom woven labels, exclusive designs, and complete NDA protection.";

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

export default async function PrivateLabelPage({ params }: PrivateLabelPageProps) {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const hasUnconfirmed = hasUnconfirmedFacts("wholesale");

  const breadcrumbItems = [
    { name: isAr ? "الرئيسية" : "Home", href: "/" },
    { name: isAr ? "تجارة وجملة" : "Trade & B2B", href: "/trade" },
    { name: isAr ? "علامة تجارية خاصة" : "Private Label & OEM" },
  ];

  const faqs = [
    {
      q: "What custom branding options are available for private-label collections?",
      a: "We offer custom-branded woven jacquard fabric labels, blind-debossed leather corner patches, branded hang tags, custom care instruction brochures, and client-branded polywrap and export cartons.",
    },
    {
      q: "Do you sign Non-Disclosure Agreements (NDA) for proprietary designs?",
      a: "Yes. Every private-label commission is backed by a legally binding Non-Disclosure Agreement (NDA). Your CAD artwork, custom dye formulas, and proprietary weave structures remain strictly confidential and will never be shared, cataloged, or marketed to third parties.",
    },
    {
      q: "What is the Minimum Order Quantity (MOQ) for private-label branding?",
      a: "Our private-label branding can be implemented starting from small curated capsules (5–10 rugs) up to full seasonal retail collections. Woven label and hangtag setup fees are nominal and absorbed on volume purchase orders.",
    },
    {
      q: "Can you drop-ship directly to our retail clients or hospitality job sites?",
      a: "Yes. We offer blind drop-shipping where orders are air-expressed directly from our Bhadohi atelier to your client's address with your company's name and packing slip, completely masking manufacturing origins.",
    },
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
            name: "Trade",
            item: `${SITE_URL}/trade`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Private Label & OEM",
            item: `${SITE_URL}/private-label`,
          },
        ],
      },
      {
        "@type": "Service",
        name: "Private Label Rug Manufacturing & OEM Production",
        serviceType: "OEM Carpet Production",
        provider: {
          "@type": "Organization",
          name: COMPANY_FACTS.identity.tradeName,
          url: SITE_URL,
        },
        audience: {
          "@type": "BusinessAudience",
          audienceType: "Interior Designers, Retail Brands, and Hotel Procurement Groups",
        },
        termsOfService: `${SITE_URL}/terms`,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-bg text-ink selection:bg-surface-raised">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="pt-28 md:pt-36" />

      {/* Breadcrumbs */}
      <div className="max-w-6xl mx-auto px-6 mb-6">
        <Breadcrumbs items={breadcrumbItems} />
      </div>

      {/* Admin Notice */}
      {hasUnconfirmed && (
        <div className="max-w-6xl mx-auto px-6 mb-8">
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xs flex items-center justify-between text-xs text-amber-900">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>
                <strong>Admin Fact Notice:</strong> This page is marked <code>noindex</code> until private label MOQ and branding fee terms are confirmed in <code>docs/facts-needed.md</code>.
              </span>
            </div>
            <span className="uppercase tracking-widest text-[10px] font-medium bg-amber-200/50 px-2 py-0.5 rounded-xs">
              Needs Facts
            </span>
          </div>
        </div>
      )}

      {/* 1. Answer-First Hero Header */}
      <section className="max-w-6xl mx-auto px-6 pb-12 sm:pb-16">
        <div className="max-w-3xl">
          <span className="text-eyebrow text-accent-terracotta block mb-2 font-sans">
            OEM &amp; White-Label Atelier
          </span>
          <h1 className="text-display-1 font-serif text-ink tracking-tight font-medium">
            Private-Label Artisan Rug Manufacturing
          </h1>

          {/* Quick Answer */}
          <div className="mt-5 p-5 bg-surface border-l-2 border-accent-terracotta rounded-r-xs">
            <span className="text-[11px] uppercase tracking-wider text-accent-terracotta font-sans font-medium block mb-1">
              Quick Answer / Partnership Summary
            </span>
            <p className="text-sm sm:text-base text-ink font-serif leading-relaxed italic">
              Knotiq provides complete turnkey private-label and OEM manufacturing for luxury retail furniture brands, interior design ateliers, and hospitality groups. We fabricate your proprietary rug designs with bespoke woven branding, custom packaging, and strict intellectual property NDA protection directly from our Bhadohi looms.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-8 pt-2">
            <Link
              href="/wholesale#inquiry-form"
              className="px-7 py-3 bg-ink text-bg font-sans text-xs uppercase tracking-widest hover:bg-accent-terracotta transition-colors duration-200 rounded-xs font-medium"
            >
              Request OEM Consultation
            </Link>
            <Link
              href="/trade/apply"
              className="px-7 py-3 bg-surface border border-line text-ink font-sans text-xs uppercase tracking-widest hover:border-ink transition-colors duration-200 rounded-xs font-medium flex items-center gap-2"
            >
              <span>Apply for Trade Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Three Pillars of Private Label */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-line">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 sm:p-8 bg-surface border border-line rounded-xs">
            <Tag className="w-6 h-6 text-accent-terracotta mb-4" />
            <h3 className="font-serif text-xl text-ink font-medium mb-2">
              Bespoke Branding &amp; Packaging
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed mb-4">
              Your brand identity presented seamlessly across every client touchpoint.
            </p>
            <ul className="text-xs text-ink space-y-2 font-light">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Custom woven jacquard cloth corner labels</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Blind-debossed genuine leather logo patches</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Custom branded hangtags and care booklets</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Barcode, SKU, and carton export labeling</span>
              </li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 bg-surface border border-line rounded-xs">
            <Lock className="w-6 h-6 text-accent-terracotta mb-4" />
            <h3 className="font-serif text-xl text-ink font-medium mb-2">
              Design Confidentiality &amp; NDA
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed mb-4">
              Strict protection for proprietary patterns and architectural concepts.
            </p>
            <ul className="text-xs text-ink space-y-2 font-light">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Signed bilateral Non-Disclosure Agreements</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Exclusive territorial weave distribution rights</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Zero public marketing of client proprietary designs</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Confidential CAD cartoon storage and archive locks</span>
              </li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 bg-surface border border-line rounded-xs">
            <PackageCheck className="w-6 h-6 text-accent-terracotta mb-4" />
            <h3 className="font-serif text-xl text-ink font-medium mb-2">
              Flexible Sourcing &amp; Blind Shipping
            </h3>
            <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed mb-4">
              Direct delivery to distribution centers or end-client project sites.
            </p>
            <ul className="text-xs text-ink space-y-2 font-light">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Accessible MOQs for capsule collection launches</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Blind international express drop-shipping</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Consolidated container freight for high-volume retailers</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-accent-sage flex-shrink-0" />
                <span>Door-to-door insurance with tracking API integration</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Who We Serve */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-line">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-eyebrow text-accent-terracotta block mb-1">
            Industry Partners
          </span>
          <h2 className="text-heading-2 font-serif text-ink tracking-tight">
            Tailored for Commercial &amp; Design Leaders
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-ink">
          <div className="p-6 bg-surface border border-line rounded-xs">
            <h4 className="font-serif text-lg font-medium mb-2">Boutique Retail Brands</h4>
            <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed">
              Expand your home decor catalog with bespoke rug collections carrying your brand's unique design language and labels.
            </p>
          </div>
          <div className="p-6 bg-surface border border-line rounded-xs">
            <h4 className="font-serif text-lg font-medium mb-2">Interior Design Ateliers</h4>
            <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed">
              Specify signature rugs for private client residences with exclusive colorways and custom woven studio insignias.
            </p>
          </div>
          <div className="p-6 bg-surface border border-line rounded-xs">
            <h4 className="font-serif text-lg font-medium mb-2">Hospitality &amp; Luxury Hotels</h4>
            <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed">
              Equip guest suites, executive lobbies, and presidential residences with high-traffic hand-knotted wool rugs built to contract standards.
            </p>
          </div>
        </div>
      </section>

      {/* 4. CTA Banner */}
      <section className="max-w-4xl mx-auto px-6 py-14">
        <div className="p-8 sm:p-12 bg-surface border border-line rounded-xs text-center space-y-4">
          <span className="text-eyebrow text-accent-terracotta block">
            Start Your Private Label
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-ink">
            Launch Your Branded Collection
          </h3>
          <p className="text-sm text-ink-muted max-w-lg mx-auto font-light leading-relaxed">
            Submit your private-label project specifications. Our export team coordinates yarn strikes, branding proofs, and container logistics.
          </p>
          <div className="pt-2">
            <Link
              href="/wholesale#inquiry-form"
              className="inline-block px-8 py-3.5 bg-ink text-bg font-sans text-xs uppercase tracking-widest hover:bg-accent-terracotta transition-colors duration-200 rounded-xs font-medium"
            >
              Submit Private-Label Inquiry
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Visible FAQs */}
      <section className="max-w-4xl mx-auto px-6 py-12 border-t border-line">
        <div className="text-center mb-10">
          <span className="text-eyebrow text-accent-terracotta block mb-1">
            Common Inquiries
          </span>
          <h2 className="text-heading-2 font-serif text-ink tracking-tight font-medium">
            Frequently Asked Private Label Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="p-6 bg-surface border border-line rounded-xs">
              <h3 className="font-serif text-base sm:text-lg text-ink font-medium flex items-start gap-3">
                <HelpCircle className="w-4 h-4 text-accent-terracotta flex-shrink-0 mt-1" />
                <span>{faq.q}</span>
              </h3>
              <p className="text-sm text-ink-muted mt-2 font-light leading-relaxed pl-7">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

