import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { db } from "@/lib/db";
import { SITE_URL, getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";
import { getLocalizedPath } from "@/lib/i18n/paths";
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Layers,
  Ruler,
  Clock,
  DollarSign,
  HeartHandshake,
} from "lucide-react";

interface ComparisonPageProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: ComparisonPageProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates(
    "/compare/hand-tufted-vs-hand-knotted-vs-flat-weave",
    locale
  );
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "مقارنة السجاد اليدوي: المعقود يدوياً مقابل المعنقد مقابل المنسوج مسطحاً | Knotiq Rugs"
    : "Hand-Knotted vs Hand-Tufted vs Flat-Weave Rugs: Master Comparison | Knotiq Rugs";

  const description = isAr
    ? "مقارنة معمارية دقيقة بين تقنيات حياكة السجاد في بهادوهي: المتانة، الكثافة، الأسعار، وطريقة التمييز بين السجاد المعقود والمعنقد من الخلف."
    : "An in-depth artisan comparison of hand-knotted, hand-tufted, and flat-weave rugs. Compare durability, construction, tactile feel, care, and pricing tiers.";

  return {
    title,
    description,
    // STRICT CONSTRAINT: Contains TODO_CONFIRM placeholders for price tiers and lead times.
    // MUST stay noindex until business terms are confirmed by the owner.
    robots: {
      index: false,
      follow: false,
    },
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

export const revalidate = 86400; // 24h ISR

export default async function WeaveComparisonPage({ params }: ComparisonPageProps) {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";

  // Fetch sample products from each weave category for server-rendered internal linking
  const sampleProducts = await db.product.findMany({
    where: {
      isArchived: false,
    },
    take: 6,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      images: { take: 1, select: { url: true } },
      category: { select: { name: true, slug: true } },
    },
  });

  const comparisonRows = [
    {
      feature: "Weaving Construction",
      knotted: "Woven knot-by-knot on vertical upright looms without adhesive. Individual warp knots lock each yarn tuft into the foundational cotton structure.",
      tufted: "Mechanized punch tool shoots wool loops into stretched canvas backing. Secondary scrim cloth glued to reverse with liquid latex adhesive.",
      flatweave: "Warp and weft yarns are interlocked horizontally on handlooms without pile knots or glue backing. Both sides are identical and reversible.",
    },
    {
      feature: "Knot Density / Structure",
      knotted: "80 to 400+ KPSI (Knots Per Square Inch). Only genuine hand-knotted rugs possess measurable KPSI metrics.",
      tufted: "N/A (Continuous loops sheared flat; held exclusively by latex glue layer).",
      flatweave: "N/A (Flat surface tension created by shuttle pass count and beat-up density).",
    },
    {
      feature: "Expected Lifespan",
      knotted: "50 to 100+ Years (Authentic multi-generational heirloom; appreciates aesthetically with age).",
      tufted: "7 to 10 Years (Limited by natural oxidation and crumbling of the internal latex rubber adhesive).",
      flatweave: "10 to 20 Years (Durable and fully reversible; flipping doubles practical longevity).",
    },
    {
      feature: "Tactile Feel & Thickness",
      knotted: "Substantial, resilient spring with dense pile recovery. Feels solid, flexible, and grounded underfoot.",
      tufted: "Thick, plush, cushioned surface with soft sink-in comfort initially; stiffer back foundation.",
      flatweave: "Ultra-low profile (4–6mm). Firm, crisp, breathable, and lint-free texture underfoot.",
    },
    {
      feature: "Price Tier (Estimated)",
      knotted: "TODO_CONFIRM: Hand-knotted price tier range per sq ft / sq meter (e.g. $45–$160/sqft depending on KPSI and silk ratio) — awaiting management confirmation.",
      tufted: "TODO_CONFIRM: Hand-tufted price tier range per sq ft / sq meter (e.g. $18–$42/sqft) — awaiting management confirmation.",
      flatweave: "TODO_CONFIRM: Flat-weave price tier range per sq ft / sq meter (e.g. $12–$28/sqft) — awaiting management confirmation.",
      isPlaceholder: true,
    },
    {
      feature: "Production Lead Time",
      knotted: "TODO_CONFIRM: Standard custom weave lead time (e.g. 12–24 weeks depending on size and knot density) — awaiting management confirmation.",
      tufted: "TODO_CONFIRM: Standard custom tufting lead time (e.g. 4–8 weeks) — awaiting management confirmation.",
      flatweave: "TODO_CONFIRM: Standard flat-loom lead time (e.g. 3–6 weeks) — awaiting management confirmation.",
      isPlaceholder: true,
    },
    {
      feature: "Ideal Room Placement",
      knotted: "Living rooms, master suites, formal reception salons, dining areas, and heritage architectural statements.",
      tufted: "Bedrooms, children's nurseries, guest rooms, home offices, and medium-traffic design spaces.",
      flatweave: "Dining rooms (chairs slide effortlessly), entryways, kitchens, covered verandahs, and high-spill zones.",
    },
    {
      feature: "Cleaning & Care Protocol",
      knotted: "Vacuum with suction only (no beater bar). Safe for traditional water immersion and full professional wash every 3–5 years.",
      tufted: "Spot clean only with damp cloth. Never soak in water, as liquid saturation dissolves the latex rubber bond.",
      flatweave: "Vacuum suction; shake outdoors; spot clean with wool detergent. Both sides usable.",
    },
  ];

  const faqItems = [
    {
      q: "What is the single fastest way to identify whether a rug is hand-knotted or hand-tufted?",
      a: "Flip over a corner and examine the reverse side. If the back reveals individual woven knots displaying the exact mirror image of the front pattern with zero glue or cloth, it is hand-knotted. If the back is covered with a glued cotton canvas cloth, it is hand-tufted.",
    },
    {
      q: "Why do hand-tufted rugs develop a powdery residue after several years?",
      a: "Hand-tufted rugs rely on liquid synthetic or natural latex adhesive to anchor wool yarns into the canvas. Over 7 to 10 years, ambient ozone and humidity cause the rubber latex to oxidize, dry out, and turn into white powder, loosening fibers.",
    },
    {
      q: "Can a flat-weave rug be used with floor heating?",
      a: "Yes. Due to their ultra-low 5mm profile and absence of insulating latex backing, flat-weave and dhurrie rugs transfer radiant floor heating more efficiently than deep-pile carpets.",
    },
    {
      q: "Do hand-knotted rugs hold resale or heirloom value?",
      a: "Yes. Authentic hand-knotted oriental and artisan rugs are considered decorative investments that gain character and antique patina over decades. Hand-tufted rugs are disposable furnishings with zero secondary market value.",
    },
  ];

  const canonicalUrl = `${SITE_URL}/compare/hand-tufted-vs-hand-knotted-vs-flat-weave`;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <main className="bg-[#faf9f6] min-h-screen text-stone-900 pt-28 lg:pt-36 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Breadcrumbs */}
          <div className="border-b border-stone-200 pb-3">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "Guides", href: "/blog" },
                { name: "Hand-Knotted vs Hand-Tufted vs Flat-Weave" },
              ]}
              locale={locale}
            />
          </div>

          {/* ADMIN & QUALITY GUARD: Mandatory TODO_CONFIRM Warning Banner */}
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-5 sm:p-6 text-amber-950 flex items-start gap-4 shadow-xs">
            <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="font-bold text-sm sm:text-base uppercase tracking-wider text-amber-900">
                Editorial Draft &amp; Fact Verification Notice (Strictly Noindex)
              </h2>
              <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
                This comparison guide contains <strong>TODO_CONFIRM</strong> placeholders for exact business pricing tiers and manufacturing lead times.
                Per atelier quality standards, this page is automatically configured with{" "}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">noindex, nofollow</code> and excluded from the sitemap until verified with management.
              </p>
            </div>
          </div>

          {/* Header */}
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#8a5a2b] flex items-center gap-1.5">
              <Layers className="w-4 h-4" />
              Artisan Weave Master Guide
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-stone-900 tracking-tight leading-tight">
              Hand-Tufted vs. Hand-Knotted vs. Flat-Weave Rugs: The Definitive Comparison
            </h1>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Understand the physical craftsmanship, knot densities, longevity expectations, and room suitability across India&apos;s master rug-making traditions.
            </p>
          </div>

          {/* Answer-First Executive Summary */}
          <aside
            aria-label="Quick Answer"
            className="p-6 sm:p-8 bg-white rounded-2xl border border-[#e6dfd6] shadow-xs relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-1.5 h-full bg-[#8a5a2b]" />
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-[#8a5a2b]" />
              <span className="text-xs font-bold uppercase tracking-widest text-[#8a5a2b]">
                Quick Answer • At-A-Glance Verdict
              </span>
            </div>
            <p className="font-serif text-base sm:text-lg text-stone-900 leading-relaxed">
              <strong>Hand-knotted rugs</strong> are woven knot-by-knot on vertical looms without glue, lasting 50–100+ years as genuine heirlooms.{" "}
              <strong>Hand-tufted rugs</strong> shoot wool into canvas backed by latex glue, lasting 7–10 years for budget-friendly softness.{" "}
              <strong>Flat-weave rugs</strong> interlock warp and weft for reversible, durable, low-profile performance under high traffic.
            </p>
          </aside>

          {/* Side-by-Side Comparison Table */}
          <section className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8 shadow-xs overflow-hidden">
            <h2 className="font-serif text-xl sm:text-2xl text-stone-900 mb-6 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#8a5a2b]" />
              Side-by-Side Craftsmanship Matrix
            </h2>
            <div className="overflow-x-auto -mx-6 sm:mx-0">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b-2 border-stone-200 bg-stone-50/70 text-stone-900">
                    <th className="p-3.5 sm:p-4 font-serif font-bold w-1/4">Characteristic</th>
                    <th className="p-3.5 sm:p-4 font-serif font-bold w-1/4 text-[#8a5a2b]">Master Hand-Knotted</th>
                    <th className="p-3.5 sm:p-4 font-serif font-bold w-1/4">Artisan Hand-Tufted</th>
                    <th className="p-3.5 sm:p-4 font-serif font-bold w-1/4">Heritage Flat-Weave</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {comparisonRows.map((row, idx) => (
                    <tr
                      key={idx}
                      className={row.isPlaceholder ? "bg-amber-50/40 hover:bg-amber-50/70" : "hover:bg-stone-50/60"}
                    >
                      <td className="p-3.5 sm:p-4 font-semibold text-stone-900 align-top">
                        {row.feature}
                        {row.isPlaceholder && (
                          <span className="block mt-1 text-[10px] uppercase font-bold text-amber-700">
                            [Awaiting Confirmation]
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 sm:p-4 text-stone-700 leading-relaxed align-top">
                        {row.knotted}
                      </td>
                      <td className="p-3.5 sm:p-4 text-stone-700 leading-relaxed align-top">
                        {row.tufted}
                      </td>
                      <td className="p-3.5 sm:p-4 text-stone-700 leading-relaxed align-top">
                        {row.flatweave}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Deep Dive Editorial Sections with Question H2s */}
          <div className="space-y-8">
            <article className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-xl sm:text-2xl text-stone-900">
                What Is the Difference Between Hand-Knotted and Hand-Tufted Rugs?
              </h2>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                The critical difference lies in structural architecture. In a genuine hand-knotted rug, every yarn tuft is a knot hand-tied around vertical warp strings on an upright wooden loom. The knots form both the visual design and the structural backbone. No latex rubber, adhesive, or secondary cloth backing is ever applied.
              </p>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                In contrast, a hand-tufted rug uses a mechanical tufting punch tool to shoot yarn into a pre-woven cotton canvas cloth from behind. Because the tufts are merely pushed through rather than knotted, they must be fixed in place with a heavy coating of liquid latex adhesive, covered by an apron of cotton fabric.
              </p>
            </article>

            <article className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-xl sm:text-2xl text-stone-900">
                How to Check the Backing to Identify Construction in 5 Seconds
              </h2>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                Whenever you evaluate a rug, turn over a corner and examine the back:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                  <h3 className="font-serif font-bold text-stone-900 text-sm mb-1 text-[#8a5a2b]">1. Hand-Knotted Back</h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Clear, distinct knots replicate the exact face pattern. Fringes are the actual exposed loom warps, not sewn-on additions.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                  <h3 className="font-serif font-bold text-stone-900 text-sm mb-1">2. Hand-Tufted Back</h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Covered with a solid cotton scrim fabric. Fringes are stitched or glued on. Rubber smell or powdery glue indicates age.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
                  <h3 className="font-serif font-bold text-stone-900 text-sm mb-1">3. Flat-Weave Back</h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Both sides display the exact same smooth surface. Completely reversible with no backing cloth or latex layer.
                  </p>
                </div>
              </div>
            </article>
          </div>

          {/* FAQ Section */}
          <section className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="font-serif text-xl sm:text-2xl text-stone-900 mb-6 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#8a5a2b]" />
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {faqItems.map((item, idx) => (
                <div key={idx} className="border-b border-stone-100 pb-4 last:border-0 last:pb-0">
                  <h3 className="font-semibold text-stone-900 text-sm sm:text-base mb-1.5">
                    {item.q}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Category Exploration Cross-Links */}
          <section className="bg-stone-100 border border-stone-200 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-stone-500">
                  Artisan Storefront
                </span>
                <h2 className="font-serif text-xl sm:text-2xl text-stone-900 mt-1">
                  Explore Curated Weave Categories
                </h2>
              </div>
              <Link
                href="/rugs"
                className="text-xs font-semibold text-[#8a5a2b] hover:underline"
              >
                Browse all rugs →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: "Hand-Knotted Rugs", slug: "hand-knotted-rugs", desc: "Heirloom 100–300+ KPSI master carpets" },
                { name: "Hand-Tufted Rugs", slug: "hand-tufted-rugs", desc: "Plush, sculpted contemporary wool rugs" },
                { name: "Hand-Loom Rugs", slug: "hand-loom-rugs", desc: "Minimalist pan-loom architectural textures" },
                { name: "Flat-Weave Rugs", slug: "flat-weave-rugs", desc: "Reversible low-profile dhurrie rugs" },
              ].map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className="p-4 bg-white rounded-xl border border-stone-200 hover:border-[#8a5a2b] transition-colors block group"
                >
                  <h3 className="font-serif font-bold text-sm text-stone-900 group-hover:text-[#8a5a2b] transition-colors mb-1">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-stone-500 leading-snug">
                    {cat.desc}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

