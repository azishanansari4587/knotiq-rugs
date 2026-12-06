import React from "react";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { COMPANY_FACTS, getFactRobots } from "@/lib/company-facts";
import { SITE_URL, buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import {
  ShieldAlert,
  Truck,
  HelpCircle,
  ArrowRight,
} from "lucide-react";

interface RefundProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: RefundProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/refund-policy", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const robots = getFactRobots("returns");

  const title = isAr
    ? "سياسة الاسترجاع والاسترداد وضمان الجودة | نوتيك راجز Knotiq Rugs"
    : "Return, Refund & Transit Damage Policy | Knotiq Rugs";

  const description = isAr
    ? "تعرف على شروط استرجاع السجاد الجاهز، مهلة الـ 48 ساعة للإبلاغ عن أضرار الشحن، سياسة السجاد المخصص، وخطوات استرداد المبالغ بأعلى درجات الشفافية."
    : "Transparent return and refund terms from Knotiq Rugs. Learn about our 48-hour transit damage claim window, 14-day standard return window, bespoke rug terms, and refund processing timelines.";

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

export default async function RefundPolicyPage({ params }: RefundProps) {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";

  const breadcrumbItems = [
    { name: isAr ? "الرئيسية" : "Home", href: "/" },
    { name: isAr ? "خدمة العملاء" : "Client Care", href: "/faq" },
    { name: isAr ? "سياسة الاسترجاع والاسترداد" : "Return & Refund Policy" },
  ];

  const returnRules = [
    {
      category: "Catalog In-Stock Rugs",
      window: `${COMPANY_FACTS.returns.standardReturnWindowDays} Calendar Days`,
      condition: COMPANY_FACTS.returns.conditionRequirements,
      shippingCost: "Change of mind: customer pays return shipping and return customs charges.",
      refundMethod: "Refund issued within 5–10 business days after inspection passes at authorized depot (0% restocking fee).",
    },
    {
      category: "Transit Damaged / Defective Rugs",
      window: `${COMPANY_FACTS.returns.damageClaimWindowHours} Hours of Delivery`,
      condition: "Clear photos of outer packaging, courier label with tracking number, inner wrap, full rug, and damaged area.",
      shippingCost: "Arranged or covered by Knotiq Rugs after photographic verification, subject to applicable law.",
      refundMethod: "Complimentary repair, replacement weaving, or full refund.",
    },
    {
      category: "Bespoke & Custom Commission Rugs",
      window: "Final Sale",
      condition: "Woven to custom dimensions, bespoke color codes, or individualized specifications.",
      shippingCost: "Non-returnable for change of mind. Valid manufacturing defects handled under warranty and consumer law.",
      refundMethod: "Manufacturing defect correction or replacement.",
    },
  ];

  const faqs = [
    {
      q: "What should I do if my package arrives visibly damaged by the courier?",
      a: "Inspect the outer packaging upon delivery. If visible damage is present, note 'Received Damaged' with the courier, take clear photos of the packaging, shipping label, and affected pile, and email info@knotiqrugs.com within 48 hours of delivery.",
    },
    {
      q: "How long does it take for my refund to be processed?",
      a: "Refunds are processed within 5 to 10 business days after the returned product is received and successfully passes physical inspection. Exact bank or payment provider credit timing depends on your financial institution.",
    },
    {
      q: "Where do returned items need to be shipped?",
      a: "Returns are accepted only after prior written authorization from Knotiq Rugs. The specific return depot address and customs return instructions are shared individually upon RMA issuance. Do not send products to the Bhadohi workshop or any other location without written authorization.",
    },
    {
      q: "Are shipping fees refundable on standard returns?",
      a: "For change-of-mind returns on eligible standard catalog items, the customer is responsible for return international courier costs and any return customs duties. Eligible catalog items have a 0% restocking fee.",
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
            name: "Return & Refund Policy",
            item: `${SITE_URL}/refund-policy`,
          },
        ],
      },
      {
        "@type": "WebPage",
        name: "Return, Refund & Transit Damage Policy",
        url: `${SITE_URL}/refund-policy`,
        description: "Official policy on returns, damage claims, custom rug exclusions, and refund timelines.",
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
      <div className="max-w-5xl mx-auto px-6 mb-6">
        <Breadcrumbs items={breadcrumbItems} />
      </div>

      {/* 1. Header & Answer-First Summary */}
      <section className="max-w-5xl mx-auto px-6 pb-10">
        <span className="text-eyebrow text-accent-terracotta block mb-2 font-sans">
          Fair &amp; Transparent Standards
        </span>
        <h1 className="text-display-1 font-serif text-ink tracking-tight font-medium">
          Returns, Refunds &amp; Damage Claims
        </h1>

        {/* Quick Answer */}
        <div className="mt-5 p-5 bg-surface border-l-2 border-accent-terracotta rounded-r-xs">
          <span className="text-[11px] uppercase tracking-wider text-accent-terracotta font-sans font-medium block mb-1">
            Quick Answer / Policy Summary
          </span>
          <p className="text-sm sm:text-base text-ink font-serif leading-relaxed italic">
            Standard ready-to-ship catalog rugs may be requested for return within 14 calendar days of delivery in unused, original condition. Transit damage, discrepancies, or courier loss must be reported with photographic evidence within 48 hours of delivery. Bespoke and custom-sized rugs are strictly Final Sale unless structurally defective.
          </p>
        </div>
      </section>

      {/* 2. Unified "Shipping & Returns" Summary Hub Card */}
      <section className="max-w-5xl mx-auto px-6 pb-12">
        <div className="p-6 bg-surface border border-line rounded-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-accent-terracotta flex-shrink-0" />
            <div>
              <h3 className="font-serif text-base text-ink font-medium">
                Need Courier Timelines, Customs or Shipping Terms?
              </h3>
              <p className="text-xs text-ink-muted font-light mt-0.5">
                Review our international air express schedules, Incoterms (DAP), and packaging standards.
              </p>
            </div>
          </div>
          <Link
            href="/shipping"
            className="px-5 py-2.5 bg-ink text-bg font-sans text-xs uppercase tracking-widest hover:bg-accent-terracotta transition-colors duration-200 rounded-xs font-medium whitespace-nowrap flex items-center gap-2"
          >
            <span>View Shipping Policy</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* 3. Return & Damage Matrix Table */}
      <section className="max-w-5xl mx-auto px-6 py-10 border-t border-line">
        <div className="mb-8">
          <span className="text-eyebrow text-accent-terracotta block mb-1">
            Policy Terms Matrix
          </span>
          <h2 className="text-heading-2 font-serif text-ink tracking-tight">
            Order Return Categories &amp; Requirements
          </h2>
        </div>

        <div className="overflow-x-auto border border-line rounded-xs bg-surface">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-bg border-b border-line text-ink-muted font-sans uppercase tracking-wider text-[11px]">
                <th className="p-4 sm:p-5">Order Classification</th>
                <th className="p-4 sm:p-5">Claim Window</th>
                <th className="p-4 sm:p-5">Required Item Condition</th>
                <th className="p-4 sm:p-5">Courier Cost Responsibility</th>
                <th className="p-4 sm:p-5">Refund / Resolution Protocol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line font-light text-ink">
              {returnRules.map((rule, idx) => (
                <tr key={idx}>
                  <td className="p-4 sm:p-5 font-medium font-serif">{rule.category}</td>
                  <td className="p-4 sm:p-5 text-accent-terracotta font-medium font-sans whitespace-nowrap">
                    {rule.window}
                  </td>
                  <td className="p-4 sm:p-5 text-xs text-ink-muted leading-relaxed font-sans">
                    {rule.condition}
                  </td>
                  <td className="p-4 sm:p-5 text-xs text-ink-muted leading-relaxed font-sans">
                    {rule.shippingCost}
                  </td>
                  <td className="p-4 sm:p-5 text-xs text-ink font-medium leading-relaxed font-sans">
                    {rule.refundMethod}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Transit Damage Protocol */}
      <section className="max-w-5xl mx-auto px-6 py-10 border-t border-line">
        <div className="bg-surface border border-line p-6 sm:p-10 rounded-xs space-y-6">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 text-accent-terracotta flex-shrink-0" />
            <div>
              <h3 className="font-serif text-xl sm:text-2xl text-ink font-medium">
                Step-by-Step Delivery Damage &amp; Discrepancy Protocol
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted font-light mt-0.5">
                Report transit damage or discrepancies within 48 hours of delivery:
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-5 bg-bg border border-line rounded-xs space-y-2">
              <span className="w-6 h-6 rounded-full bg-ink text-bg font-sans text-xs flex items-center justify-center font-medium">
                1
              </span>
              <h4 className="font-serif text-base font-medium text-ink">Inspect Upon Delivery</h4>
              <p className="text-xs text-ink-muted font-light leading-relaxed">
                Before signing with the courier driver, examine outer packaging. If torn, punctured, or damp, note &quot;Damaged Package&quot; on the receipt.
              </p>
            </div>

            <div className="p-5 bg-bg border border-line rounded-xs space-y-2">
              <span className="w-6 h-6 rounded-full bg-ink text-bg font-sans text-xs flex items-center justify-center font-medium">
                2
              </span>
              <h4 className="font-serif text-base font-medium text-ink">Photograph Evidence</h4>
              <p className="text-xs text-ink-muted font-light leading-relaxed">
                Take clear photos of outer packaging, courier label with tracking number, inner packaging, the full rug, and damaged areas. Keep all original packaging until resolved.
              </p>
            </div>

            <div className="p-5 bg-bg border border-line rounded-xs space-y-2">
              <span className="w-6 h-6 rounded-full bg-ink text-bg font-sans text-xs flex items-center justify-center font-medium">
                3
              </span>
              <h4 className="font-serif text-base font-medium text-ink">Notify Within 48 Hours</h4>
              <p className="text-xs text-ink-muted font-light leading-relaxed">
                Email photos and your order number to <a href="mailto:info@knotiqrugs.com" className="underline">info@knotiqrugs.com</a>. Our client care team responds within 24 hours.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FAQs */}
      <section className="max-w-5xl mx-auto px-6 py-12 border-t border-line">
        <div className="mb-8">
          <span className="text-eyebrow text-accent-terracotta block mb-1">
            Common Inquiries
          </span>
          <h2 className="text-heading-2 font-serif text-ink tracking-tight font-medium">
            Frequently Asked Return Questions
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
