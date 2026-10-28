import React from "react";
import type { Metadata } from "next";
import { Link } from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { RUG_SIZES, ALL_SHAPES, Shape } from "@/lib/rug-sizes";
import { SITE_URL, getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";
import {
  Ruler,
  AlertTriangle,
  Home,
  Bed,
  Utensils,
  Footprints,
  Compass,
  Sparkles,
  HelpCircle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

interface SizeGuideProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: SizeGuideProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/size-guide", locale);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "دليل مقاسات السجاد ومخطط القياسات الهندسية (أقدام وسنتيمتر) | Knotiq Rugs"
    : "Rug Size Chart & Architectural Placement Guide (Ft & Cm) | Knotiq Rugs";

  const description = isAr
    ? "مخطط مقاسات السجاد الشامل لغرف المعيشة، غرف النوم، طاولات الطعام، والممرات. قياسات دقيقة بالأقدام والسنتيمتر مع إرشادات التوزيع المعماري."
    : "Comprehensive rug size chart across metric and imperial dimensions (ft & cm). Placement rules for living rooms, bedrooms, dining tables, runners, and custom sizing.";

  return {
    title,
    description,
    // STRICT CONSTRAINT: Contains TODO_CONFIRM for custom dimensional limits.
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

export default async function RugSizeGuidePage({ params }: SizeGuideProps) {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";

  const roomPlacementGuides = [
    {
      title: "Living Room Placement",
      icon: Home,
      recommendation: "Standard sizes: 8x10 ft (240x300 cm), 9x12 ft (270x360 cm), 10x14 ft (300x420 cm)",
      rules: [
        "All Legs On: The rug accommodates all seating (sofas and armchairs) completely on the pile, establishing a unified architectural conversation island.",
        "Front Legs On: Position sofa and club chair front legs 6–8 inches onto the rug while back legs remain on bare flooring. Ideal for medium-sized living rooms.",
        "Coffee Table Only: In compact layouts (5x8 ft / 150x240 cm), float the rug under the central table leaving at least 18 inches of bare floor border around perimeter.",
      ],
    },
    {
      title: "Bedroom Placement",
      icon: Bed,
      recommendation: "Queen Bed: 8x10 ft (240x300 cm) | King Bed: 9x12 ft (270x360 cm) or 10x14 ft",
      rules: [
        "The 24-Inch Border Rule: The rug should extend at least 18–24 inches past both sides of the mattress and footboard to ensure a warm, cushioned landing step.",
        "Placement Options: Stop the rug just in front of nightstands (2/3 under bed) so bedside tables sit stably on bare flooring.",
        "Alternative: Two identical 2.5x8 ft (75x240 cm) runners flanking each side of the bed for a minimalist, economical aesthetic.",
      ],
    },
    {
      title: "Dining Room Placement",
      icon: Utensils,
      recommendation: "6-Seat Table: 8x10 ft (240x300 cm) | 8–10 Seat Table: 9x12 ft (270x360 cm)",
      rules: [
        "The 24-Inch Pull-Out Rule: Measure your dining table and add at least 24 to 30 inches to all four sides. When guests pull back their chairs to stand, the rear legs must remain firmly on the rug.",
        "Shape Coordination: Match table geometry — rectangular rugs under rectangular or oval tables; round rugs (8x8 ft / 240x240 cm) under circular dining suites.",
        "Pile Height: Prefer flat-weave or low-profile hand-knotted rugs (under 8mm) to allow dining chairs to slide effortlessly without catching.",
      ],
    },
    {
      title: "Hallway & Gallery Runners",
      icon: Footprints,
      recommendation: "Standard widths: 2.5 ft (75 cm) or 3 ft (90 cm) | Lengths: 8 to 20 ft (240 to 600 cm)",
      rules: [
        "The 4–6 Inch Breathing Room: Runners should never touch side baseboards. Allow 4 to 6 inches of revealed hardwood or stone on either flank for optical symmetry.",
        "Door Clearance: Check swing height of entry and closet doors before selecting pile depth.",
        "Safety: Always anchor runners with a dedicated dual-surface rubber-felt rug pad to prevent lateral slippage.",
      ],
    },
  ];

  const sizeFaq = [
    {
      q: "How do I convert rug dimensions between feet and centimeters?",
      a: "1 foot equals exactly 30.48 centimeters. In the rug trade, standard nominal sizes are rounded to the nearest 10 or 30 cm (e.g., 5x8 ft is nominally 150x240 cm, 8x10 ft is nominally 240x300 cm, and 9x12 ft is nominally 270x360 cm).",
    },
    {
      q: "Can I commission a custom size rug that is not listed on this chart?",
      a: "Yes. Knotiq crafts bespoke architectural rugs to your exact centimeter measurements. We can weave oversized seamless room rugs up to our maximum continuous loom span.",
    },
    {
      q: "What should I do if my room dimensions fall between two standard rug sizes?",
      a: "Always choose the larger size when in doubt. A rug that is slightly too large can be anchored under furniture, whereas a rug that is too small visually fragments the room, making it appear smaller.",
    },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: sizeFaq.map((item) => ({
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
                { name: "Rug Size Chart & Sizing Guide" },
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
                This size guide contains <strong>TODO_CONFIRM</strong> placeholders for maximum custom loom dimensional limits and bespoke tolerances.
                Per atelier quality standards, this page is automatically configured with{" "}
                <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">noindex, nofollow</code> and excluded from the sitemap until verified with management.
              </p>
            </div>
          </div>

          {/* Header */}
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#8a5a2b] flex items-center gap-1.5">
              <Ruler className="w-4 h-4" />
              Architectural Sizing Reference
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-stone-900 tracking-tight leading-tight">
              Standard Rug Size Chart &amp; Room Placement Guide
            </h1>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Explore standard imperial and metric proportions (ft and cm) across rectangular, runner, and circular shapes, alongside master placement rules for every living space.
            </p>
          </div>

          {/* Quick Answer: Conversion Rule */}
          <aside
            aria-label="Quick Answer"
            className="p-6 sm:p-8 bg-white rounded-2xl border border-[#e6dfd6] shadow-xs relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-1.5 h-full bg-[#8a5a2b]" />
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-[#8a5a2b]" />
              <span className="text-xs font-bold uppercase tracking-widest text-[#8a5a2b]">
                Quick Answer • Measurement Protocol
              </span>
            </div>
            <p className="font-serif text-base sm:text-lg text-stone-900 leading-relaxed">
              Always measure your seating perimeter before choosing a rug size. As a cardinal rule, leave <strong>18 to 24 inches</strong> of bare floor border in living rooms, extend <strong>24 to 30 inches</strong> past dining tables so chairs stay on the rug, and allow <strong>4 to 6 inches</strong> of floor exposure beside hallway runners.
            </p>
          </aside>

          {/* Room-by-Room Architectural Sizing Rules */}
          <section className="space-y-6">
            <h2 className="font-serif text-2xl text-stone-900 flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#8a5a2b]" />
              Room-Specific Placement Guidelines
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {roomPlacementGuides.map((guide, idx) => {
                const IconComponent = guide.icon;
                return (
                  <div
                    key={idx}
                    className="p-6 bg-white rounded-2xl border border-[#e6dfd6] shadow-xs space-y-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-[#8a5a2b]">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-serif font-bold text-lg text-stone-900">
                          {guide.title}
                        </h3>
                        <p className="text-xs text-stone-500 font-medium">
                          {guide.recommendation}
                        </p>
                      </div>
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm text-stone-600">
                      {guide.rules.map((rule, rIdx) => (
                        <li key={rIdx} className="flex items-start gap-2 leading-relaxed">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#8a5a2b] shrink-0 mt-2" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Standard Rug Size Master Table (From lib/rug-sizes.ts) */}
          <section className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8 shadow-xs space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-4">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl text-stone-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#8a5a2b]" />
                  Master Dimensions by Shape (Feet &amp; Centimeters)
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  1 foot = 30.48 cm. All variants match our atelier loom specifications and product dropdown options.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {RUG_SIZES.map((group) => (
                <div
                  key={group.shape}
                  className="p-5 rounded-xl bg-stone-50/80 border border-stone-200 space-y-3"
                >
                  <h3 className="font-serif font-bold text-base text-stone-900 flex items-center justify-between pb-2 border-b border-stone-200">
                    <span>{group.shape} Rugs</span>
                    <span className="text-[11px] font-sans text-stone-500 uppercase tracking-wider font-semibold">
                      Ft &amp; Cm
                    </span>
                  </h3>
                  <div className="max-h-80 overflow-y-auto space-y-1.5 pr-2">
                    {group.variants.map((v) => (
                      <div
                        key={v.size_ft}
                        className="flex justify-between items-center py-1 text-xs sm:text-sm border-b border-stone-100 last:border-0"
                      >
                        <span className="font-semibold text-stone-900">{v.size_ft} ft</span>
                        <span className="text-stone-500 font-mono text-xs">{v.size_cm} cm</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Custom Sizing Notice */}
            <div className="p-5 rounded-xl bg-amber-50/50 border border-amber-200 text-xs sm:text-sm space-y-2">
              <h4 className="font-bold text-amber-900 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                Custom Architectural Sizing Limits [TODO_CONFIRM]
              </h4>
              <p className="text-amber-950 leading-relaxed">
                TODO_CONFIRM: Maximum and minimum architectural custom weaving dimensions. (e.g., standard continuous loom capacity up to 30 ft / 900 cm width and 50 ft / 1500 cm length; minimum custom scale 2x3 ft). Awaiting confirmation from workshop master.
              </p>
              <p className="pt-1">
                <Link
                  href="/customize-inquiry"
                  className="text-[#8a5a2b] font-semibold hover:underline inline-flex items-center gap-1"
                >
                  Request a custom sizing quote →
                </Link>
              </p>
            </div>
          </section>

          {/* Size FAQ Section */}
          <section className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8 shadow-xs">
            <h2 className="font-serif text-xl sm:text-2xl text-stone-900 mb-6 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#8a5a2b]" />
              Sizing Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {sizeFaq.map((item, idx) => (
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
        </div>
      </main>
    </>
  );
}

