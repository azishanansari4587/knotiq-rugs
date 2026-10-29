import React from "react";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { COMPANY_FACTS, getFactRobots, hasUnconfirmedFacts } from "@/lib/company-facts";
import { SITE_URL, getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";
import {
  RotateCcw,
  ShieldAlert,
  Camera,
  Truck,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
  FileText,
  Clock,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

interface RefundProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: RefundProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/refund-policy", locale);
  const ogLocales = getOpenGraphLocales(locale);
  const robots = getFactRobots("returns");

  const title = isAr
    ? "سياسة الاسترجاع والاسترداد وضمان الجودة | نوتيك راجز Knotiq Rugs"
    : "Return, Refund & Transit Damage Policy | Knotiq Rugs";

  const description = isAr
    ? "تعرف على شروط استرجاع السجاد الجاهز، مهلة الإبلاغ عن أضرار الشحن، سياسة السجاد المخصص، وخطوات استرداد المبالغ بأعلى درجات الشفافية."
    : "Transparent return and refund terms from Knotiq Rugs. Learn about transit damage claim procedures, standard rug return windows, custom rug terms, and refund processing timelines.";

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
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const hasUnconfirmed = hasUnconfirmedFacts("returns");

  const breadcrumbItems = [
    { name: isAr ? "الرئيسية" : "Home", href: "/" },
    { name: isAr ? "خدمة العملاء" : "Client Care", href: "/faq" },
    { name: isAr ? "سياسة الاسترجاع والاسترداد" : "Return & Refund Policy" },
  ];

  const returnRules = [
    {
      category: "Catalog In-Stock Rugs",
      window: COMPANY_FACTS.returns.standardReturnWindowDays
        ? `${COMPANY_FACTS.returns.standardReturnWindowDays} Calendar Days`
        : "14 Calendar Days (TODO_CONFIRM)",
      condition: "Unused, unwashed, original tags attached, in original protective packaging.",
      shippingCost: "Customer covers return express shipping to Bhadohi atelier unless item arrived damaged.",
      refundMethod: "100% refund credited to original payment method upon passing quality inspection.",
    },
    {
      category: "Transit Damaged / Defective Rugs",
      window: COMPANY_FACTS.returns.damageClaimWindowHours
        ? `${COMPANY_FACTS.returns.damageClaimWindowHours / 24} Days of Delivery`
        : "48 Hours of Delivery (TODO_CONFIRM)",
      condition: "Photographic proof of damaged outer packaging, courier shipping label, and affected pile.",
      shippingCost: "100% covered by Knotiq Rugs under full door-to-door transit insurance.",
      refundMethod: "Immediate complimentary repair, re-weaving replacement, or full 100% refund.",
    },
    {
      category: "Bespoke & Custom Commission Rugs",
      window: "Final Sale",
      condition: "Manufactured to individual scale, custom dye formulas, or personalized monograms.",
      shippingCost: "Non-returnable for change-of-mind. Covered only for verifiable structural defects.",
      refundMethod: "Defective custom pieces are repaired or re-woven under our master artisan guarantee.",
    },
  ];

  const faqs = [
    {
      q: "What should I do if my package arrives visibly damaged by the courier?",
      a: "Inspect the outer burlap/poly wrap before signing with the courier driver. If visible punctures or tears are present, note 'Received Damaged' on the courier receipt, take 3 clear photographs of the exterior packaging and shipping label, and email them to info@knotiqrugs.com within 48 hours.",
    },
    {
      q: "How long does it take for my refund to be processed?",
      a: "Once your returned rug arrives at our Bhadohi depot and passes physical inspection for unwashed, unused condition (typically within 2 business days), your refund is initiated immediately. Financial institutions generally take 5 to 7 business days to reflect the credit.",
    },
    {
      q: "Where do returned items need to be shipped?",
      a: "All returns must be consigned to our certified quality depot in Bhadohi, Uttar Pradesh, India. Please contact support@knotiqrugs.com prior to dispatch to receive formal Return Merchandise Authorization (RMA) documentation and export labels.",
    },
    {
      q: "Are shipping fees refundable on standard returns?",
      a: "For standard change-of-mind returns on catalog items, the original outward shipping cost incurred by Knotiq is deducted from the refund total, and the customer is responsible for return courier transit.",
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

      {/* Admin Notice */}
      {hasUnconfirmed && (
        <div className="max-w-5xl mx-auto px-6 mb-8">
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xs flex items-center justify-between text-xs text-amber-900">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>
                <strong>Admin Fact Notice:</strong> This policy page contains unconfirmed return windows and damage claim hours. Marked <code>noindex</code> until confirmed in <code>docs/facts-needed.md</code>.
              </span>
            </div>
            <span className="uppercase tracking-widest text-[10px] font-medium bg-amber-200/50 px-2 py-0.5 rounded-xs">
              Needs Facts
            </span>
          </div>
        </div>
      )}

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
            Standard ready-to-ship catalog rugs may be returned within 14 calendar days of delivery in unused, original condition. Transit damage or courier loss must be reported with photos within 48 hours of delivery for full insurance replacement or 100% refund. Bespoke and custom-sized rugs are strictly Final Sale unless structurally defective.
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
                Step-by-Step Transit Damage Claim Protocol
              </h3>
              <p className="text-xs sm:text-sm text-ink-muted font-light mt-0.5">
                All shipments are 100% insured. Follow these 3 steps to validate an insurance claim:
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
                Before signing with the DHL/FedEx driver, examine the outer canvas packaging. If torn or damp, sign as &quot;Damaged Package&quot;.
              </p>
            </div>

            <div className="p-5 bg-bg border border-line rounded-xs space-y-2">
              <span className="w-6 h-6 rounded-full bg-ink text-bg font-sans text-xs flex items-center justify-center font-medium">
                2
              </span>
              <h4 className="font-serif text-base font-medium text-ink">Photograph Evidence</h4>
              <p className="text-xs text-ink-muted font-light leading-relaxed">
                Take 3 clear photos: 1 of the outer box/canvas, 1 of the courier tracking label, and 1 of the affected rug pile area.
              </p>
            </div>

            <div className="p-5 bg-bg border border-line rounded-xs space-y-2">
              <span className="w-6 h-6 rounded-full bg-ink text-bg font-sans text-xs flex items-center justify-center font-medium">
                3
              </span>
              <h4 className="font-serif text-base font-medium text-ink">Notify Within 48 Hours</h4>
              <p className="text-xs text-ink-muted font-light leading-relaxed">
                Email photos and your order number to <a href="mailto:info@knotiqrugs.com" className="underline">info@knotiqrugs.com</a>. Our claims team responds within 24 hours.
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
