import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getFactRobots } from "@/lib/company-facts";
import { SITE_URL, buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import {
  Palette,
  Layers,
  Clock,
  HelpCircle,
  ArrowRight,
  SlidersHorizontal,
  AlertTriangle,
} from "lucide-react";

interface CustomRugsPageProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: CustomRugsPageProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/custom-rugs", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const robots = getFactRobots("custom");

  const title = isAr
    ? "تفصيل وتصنيع السجاد حسب الطلب: مقاسات وألوان وتصاميم مخصصة | Knotiq Rugs"
    : "Bespoke Custom Rugs & Commission Atelier | Knotiq Rugs";

  const description = isAr
    ? "صمم سجادتك الفاخرة يدوياً بمقاسات وأشكال وألوان بانتون مخصصة. عينات نسج حقيقية (Strike-off)، صوف نيوزيلندي وحرير توتي، وشحن مؤمن للباب."
    : "Commission bespoke hand-knotted and hand-tufted custom rugs crafted to architectural specifications. Custom dimensions, Pantone color matching, woven strike-off samples, and worldwide delivery.";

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

export default async function CustomRugsPage({ params }: CustomRugsPageProps) {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";

  const breadcrumbItems = [
    { name: isAr ? "الرئيسية" : "Home", href: "/" },
    { name: isAr ? "المشاغل والتفصيل" : "Atelier & Custom", href: "/craftsmanship" },
    { name: isAr ? "سجاد مخصص" : "Bespoke Custom Rugs" },
  ];

  const steps = [
    {
      num: "01",
      title: "Design Concept & Architectural Sizing",
      duration: "1–3 Days",
      clientProvides: "Room dimensions, floorplan CAD/PDF, inspirational imagery, or Pantone color codes",
      knotiqDelivers: "Technical scale rendering, yarn specification sheet, and formal transparent quotation",
      details:
        "We translate your interior vision into a high-resolution weaving cartoon. Every boundary, corner border, and field medallion is calibrated to exact room furniture envelopes.",
    },
    {
      num: "02",
      title: "Woven Strike-Off Sample (Physical Proof)",
      duration: "10–14 Days",
      clientProvides: "Digital design approval and small refundable sample deposit",
      knotiqDelivers: "1.5 x 1.5 ft (45 x 45 cm) physical woven strike-off sample delivered via DHL Express",
      details:
        "Before setting up the full loom, we weave a physical sample using the exact hand-spun wool, silk blend, and pot-dyed yarns to verify pile density, tactile feel, and ambient lighting response.",
    },
    {
      num: "03",
      title: "Loom Warping & Master Artisan Weaving",
      duration: "3–8 Weeks (Weave Dependent)",
      clientProvides: "Physical strike-off written sign-off",
      knotiqDelivers: "Bi-weekly loom progress photographs and video clips directly from our Bhadohi workshop",
      details:
        "Master weavers mount the cotton foundation warp onto vertical looms. Each knot or tuft row is hand-tied and packed with heavy iron combs to guarantee lifelong structural integrity.",
    },
    {
      num: "04",
      title: "Herbal River Wash & Precision Shearing",
      duration: "5–7 Days",
      clientProvides: "None (Internal Atelier QA)",
      knotiqDelivers: "High-definition pre-dispatch inspection photography and tension certification",
      details:
        "The completed rug undergoes traditional chemical-free herbal washing, natural sun drying for luster fixation, manual scissor carving for crisp pattern definition, and edge overcast binding.",
    },
    {
      num: "05",
      title: "Door-to-Door Insured Air Express Delivery",
      duration: "5–7 Business Days",
      clientProvides: "Delivery address confirmation and contact number for courier clearance",
      knotiqDelivers: "Reinforced weatherproof packaging and live DHL/FedEx door tracking number",
      details:
        "Each bespoke piece is wrapped in breathable moisture barriers, packed in reinforced canvas, and insured door-to-door for complete peace of mind.",
    },
  ];

  const faqs = [
    {
      q: "What is the maximum seamless rug size you can weave?",
      a: "Our wide-span vertical timber looms can accommodate seamless single-piece hand-knotted and hand-tufted rugs up to 20 feet wide by 40+ feet long (6 meters by 12+ meters). Larger architectural commissions can be custom-warped on request.",
    },
    {
      q: "How does Pantone color matching work?",
      a: "Clients can specify standard Pantone Home + Interiors (TCX or TPG) color codes, ARS color numbers, or mail physical fabric swatches to our atelier. Our master colorists execute small-batch pot dyeing with multi-stage dip testing to achieve precise color fidelity.",
    },
    {
      q: "Can I make revisions to my custom rug design?",
      a: "Yes. During Phase 1, we include up to 3 complimentary digital scale render revisions before weaving the physical strike-off sample. Once the physical strike-off is approved and loom warping commences, the design is locked.",
    },
    {
      q: "Are custom rugs returnable or cancellable?",
      a: "Because custom rugs are manufactured to individual dimensions, colors, and design specifications, orders are strictly Final Sale once the physical strike-off has been approved and loom production begins. If any manufacturing defect is discovered, we repair or re-weave the piece under our guarantee.",
    },
    {
      q: "How much deposit is required to start a custom rug order?",
      a: "We require a standard 50% deposit upon digital design approval to commence loom setup and strike-off weaving. The remaining 50% balance is payable upon pre-dispatch inspection photography approval prior to DHL/FedEx export.",
    },
  ];

  const portfolioCommissions = [
    {
      num: "01",
      title: isAr ? "مشاية رواق ملكية بزخارف أرابيسك مخصصة" : "Royal Arabesque Gallery Runner",
      craft: isAr ? "صوف نيوزيلندي وحرير نقي منسوج يدوياً" : "Hand-Knotted New Zealand Wool & Pure Silk",
      palette: isAr ? "كحلي داكن وأزرق سماوي على أرضية عاجية" : "Midnight & Sky Blue on Ivory Field",
      dimensions: isAr ? "تفصيل خاص برواق فيلا سكنية" : "Custom Long Gallery Scale",
      image: "/images/custom-commissions/bespoke-commission-01.jpg",
      alt: isAr
        ? "مشاية رواق كبرى منسوجة يدوياً بتصميم أرابيسك كحلي وعاجي"
        : "Handcrafted bespoke royal arabesque gallery runner rug in navy blue and ivory",
    },
    {
      num: "02",
      title: isAr ? "سجادة قصور كلاسيكية بميدالية باروكية فاخرة" : "Grand Baroque Palatial Medallion Rug",
      craft: isAr ? "نسيج يدوي عالي الكثافة من الصوف والحرير" : "High-Density Master Hand-Knotted Wool & Silk",
      palette: isAr ? "ذهبي فرنسي وأزرق سماوي ناعم على كريمي" : "French Antique Gold & Azure on Luster Cream",
      dimensions: isAr ? "تفصيل خاص لصالونات الاستقبال الكبرى" : "Palatial Scale Grand Salon Piece",
      image: "/images/custom-commissions/bespoke-commission-02.jpg",
      alt: isAr
        ? "سجادة قصور فاخرة بميدالية باروكية وزخارف كلاسيكية من الصوف والحرير"
        : "Handcrafted grand palatial baroque acanthus medallion bespoke custom rug",
    },
    {
      num: "03",
      title: isAr ? "سجادة صالون معمارية كبرى بزخارف زهرية نباتية" : "Architectural Grand Floral Room Rug",
      craft: isAr ? "صوف جبلي فاخر مع حواف كحلية محبوكة بدقة" : "Master Artisan Botanical Wool Weave",
      palette: isAr ? "إطار كحلي ملكي وزخارف كرمة نباتية على عاجي" : "Navy Architectural Border on Heritage Ivory",
      dimensions: isAr ? "تفصيل خاص لمساحات البنتهاوس والمجالس" : "Architectural Living Envelope Scale",
      image: "/images/custom-commissions/bespoke-commission-03.jpg",
      alt: isAr
        ? "سجادة صالون كبرى مخصصة بإطار كحلي وزخارف نباتية متقنة"
        : "Large-scale architectural custom room rug with navy border and ornate floral field",
    },
  ];

  // Schema: HowTo + Service + FAQPage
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
            name: "Craftsmanship",
            item: `${SITE_URL}/craftsmanship`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Bespoke Custom Rugs",
            item: `${SITE_URL}/custom-rugs`,
          },
        ],
      },
      {
        "@type": "HowTo",
        name: "How to Commission a Bespoke Custom Rug",
        description: "A step-by-step master artisan guide on commissioning custom hand-knotted and hand-tufted rugs from concept to delivery.",
        totalTime: "P45D",
        step: steps.map((s, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: s.title,
          text: s.details,
        })),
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

      

      {/* 1. Answer-First Hero Header */}
      <section className="max-w-6xl mx-auto px-6 pb-12 sm:pb-16">
        <div className="max-w-3xl">
          <span className="text-eyebrow text-accent-terracotta block mb-2 font-sans">
            Bespoke Commission Atelier
          </span>
          <h1 className="text-display-1 font-serif text-ink tracking-tight font-medium">
            Architectural Custom Rugs Woven to Exacting Scale
          </h1>

          {/* Quick Answer */}
          <div className="mt-5 p-5 bg-surface border-l-2 border-accent-terracotta rounded-r-xs">
            <span className="text-[11px] uppercase tracking-wider text-accent-terracotta font-sans font-medium block mb-1">
              Quick Answer / Process Summary
            </span>
            <p className="text-sm sm:text-base text-ink font-serif leading-relaxed italic">
              Commissioning a custom rug at Knotiq connects your design studio directly with master weavers in Bhadohi. From CAD floorplans to digital strike-off renderings, custom Pantone pot-dyeing, physical woven swatch verification, and doorstep insured air express, every knot is executed with zero intermediary compromise.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-8 pt-2">
            <Link
              href="/customize-inquiry"
              className="px-7 py-3 bg-ink text-bg font-sans text-xs uppercase tracking-widest hover:bg-accent-terracotta transition-colors duration-200 rounded-xs font-medium"
            >
              Launch Custom Rug Builder
            </Link>
            <Link
              href="/size-guide"
              className="px-7 py-3 bg-surface border border-line text-ink font-sans text-xs uppercase tracking-widest hover:border-ink transition-colors duration-200 rounded-xs font-medium flex items-center gap-2"
            >
              <span>View Rug Size Guide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Step-by-Step Custom Timeline Stepper */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-line">
        <div className="mb-12">
          <span className="text-eyebrow text-accent-terracotta block mb-1">
            End-to-End Workflow
          </span>
          <h2 className="text-heading-2 font-serif text-ink tracking-tight">
            The 5-Stage Bespoke Commission Timeline
          </h2>
          <p className="text-sm text-ink-muted mt-2 max-w-2xl font-light">
            Clear milestones guarantee zero surprises. Track each phase from initial scale drafting to master loom weaving and door delivery.
          </p>
        </div>

        <div className="space-y-6">
          {steps.map((step) => (
            <div
              key={step.num}
              className="p-6 sm:p-8 bg-surface border border-line rounded-xs grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
            >
              {/* Step Number & Duration */}
              <div className="md:col-span-3">
                <span className="font-serif text-3xl sm:text-4xl text-accent-terracotta font-light">
                  {step.num}
                </span>
                <div className="mt-2 flex items-center gap-2 text-xs font-sans text-ink-muted">
                  <Clock className="w-3.5 h-3.5 text-accent-terracotta" />
                  <span>{step.duration}</span>
                </div>
              </div>

              {/* Title & Technical Details */}
              <div className="md:col-span-9 space-y-4">
                <h3 className="font-serif text-xl sm:text-2xl text-ink font-medium">
                  {step.title}
                </h3>
                <p className="text-sm text-ink-muted font-light leading-relaxed">
                  {step.details}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs bg-bg p-4 border border-line rounded-xs">
                  <div>
                    <span className="uppercase tracking-wider text-[10px] text-ink-muted block font-medium mb-1">
                      Client Provides:
                    </span>
                    <span className="text-ink font-light">{step.clientProvides}</span>
                  </div>
                  <div>
                    <span className="uppercase tracking-wider text-[10px] text-accent-terracotta block font-medium mb-1">
                      Knotiq Atelier Delivers:
                    </span>
                    <span className="text-ink font-light">{step.knotiqDelivers}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Specification Matrix (Shapes, Materials, Color Systems) */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-line">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-surface border border-line rounded-xs">
            <SlidersHorizontal className="w-5 h-5 text-accent-terracotta mb-3" />
            <h3 className="font-serif text-lg text-ink font-medium mb-2">
              Architectural Shapes
            </h3>
            <p className="text-xs text-ink-muted font-light mb-4 leading-relaxed">
              Tailored for open floorplans, curved sectionals, and asymmetrical rooms.
            </p>
            <ul className="text-xs text-ink space-y-2 font-light">
              <li>• Precision Rectangles &amp; Square Grids</li>
              <li>• Seamless Hallway &amp; Gallery Runners</li>
              <li>• Perfectly Balanced Rounds &amp; Ovals</li>
              <li>• Organic Freeform &amp; Curved Edge Cutouts</li>
            </ul>
          </div>

          <div className="p-6 bg-surface border border-line rounded-xs">
            <Palette className="w-5 h-5 text-accent-terracotta mb-3" />
            <h3 className="font-serif text-lg text-ink font-medium mb-2">
              Color Precision
            </h3>
            <p className="text-xs text-ink-muted font-light mb-4 leading-relaxed">
              Natural small-batch pot dyeing calibrated to ambient interior lighting.
            </p>
            <ul className="text-xs text-ink space-y-2 font-light">
              <li>• Pantone Home + Interiors (TCX / TPG)</li>
              <li>• ARS Color Pom Reference Banks</li>
              <li>• Physical Textile &amp; Paint Chip Matching</li>
              <li>• Undyed Natural Fleece Gradient Blends</li>
            </ul>
          </div>

          <div className="p-6 bg-surface border border-line rounded-xs">
            <Layers className="w-5 h-5 text-accent-terracotta mb-3" />
            <h3 className="font-serif text-lg text-ink font-medium mb-2">
              Raw Natural Fibers
            </h3>
            <p className="text-xs text-ink-muted font-light mb-4 leading-relaxed">
              Ethically sourced virgin fibers with natural lanolin and structural spring.
            </p>
            <ul className="text-xs text-ink space-y-2 font-light">
              <li>• 100% Hand-Spun New Zealand Spring Wool</li>
              <li>• High-Elevation Tibetan Mountain Fleece</li>
              <li>• Radiant Mulberry Silk &amp; Bamboo Silk Accents</li>
              <li>• Organic Belgian Linen &amp; Washed Jute</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Portfolio / Past Custom Commissions Slot */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-line">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-eyebrow text-accent-terracotta block mb-1">
            {isAr ? "معرض المشغل" : "Atelier Portfolio"}
          </span>
          <h2 className="text-heading-2 font-serif text-ink tracking-tight font-medium">
            {isAr ? "أحدث القطع المنسوجة حسب الطلب" : "Recent Bespoke Commissions"}
          </h2>
          <p className="text-sm text-ink-muted mt-2 font-light">
            {isAr
              ? "قطع معمارية فريدة منسوجة خصيصاً للقصور والفلل السكنية والأجنحة التنفيذية حول العالم."
              : "Real architectural custom pieces woven for residential residences, penthouses, and executive suites worldwide."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {portfolioCommissions.map((comm) => (
            <div
              key={comm.num}
              className="group bg-surface border border-line rounded-xs overflow-hidden flex flex-col transition-all duration-300 hover:shadow-md hover:border-ink/20"
            >
              {/* Image Container */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-raised">
                <Image
                  src={comm.image}
                  alt={comm.alt}
                  fill
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <div className="absolute top-3 start-3 bg-bg/90 backdrop-blur-xs px-2.5 py-1 rounded-xs border border-line/60">
                  <span className="text-[10px] uppercase tracking-wider text-accent-terracotta font-sans font-medium">
                    {isAr ? `قطعة خاصة #${comm.num}` : `Commission #${comm.num}`}
                  </span>
                </div>
              </div>

              {/* Card Details */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-base sm:text-lg text-ink font-medium leading-snug">
                    {comm.title}
                  </h3>
                  <p className="text-xs text-accent-terracotta font-sans mt-1">
                    {comm.craft}
                  </p>
                  <p className="text-xs text-ink-muted font-light mt-1.5 leading-relaxed">
                    {comm.palette}
                  </p>
                </div>
                <div className="pt-3 mt-4 border-t border-line/60 flex items-center justify-between text-[11px] text-ink-muted font-light">
                  <span>{comm.dimensions}</span>
                  <span className="text-ink font-medium">
                    {isAr ? "مشغل بهدوهي" : "Bhadohi Atelier"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Primary Customizer Callout */}
      <section className="max-w-4xl mx-auto px-6 py-14">
        <div className="p-8 sm:p-12 bg-ink text-bg rounded-xs text-center space-y-5">
          <span className="text-eyebrow text-accent-terracotta block">
            Start Your Commission
          </span>
          <h3 className="font-serif text-2xl sm:text-4xl font-medium tracking-tight">
            Ready to Translate Your Vision into an Heirloom?
          </h3>
          <p className="text-sm sm:text-base text-bg/80 max-w-xl mx-auto font-light leading-relaxed">
            Use our interactive 4-step customizer tool to select dimensions, materials, and pile options, or upload your architectural CAD floorplan directly to our master weavers.
          </p>
          <div className="pt-3">
            <Link
              href="/customize-inquiry"
              className="inline-block px-8 py-3.5 bg-bg text-ink font-sans text-xs uppercase tracking-widest hover:bg-accent-terracotta hover:text-bg transition-colors duration-200 rounded-xs font-medium"
            >
              Open Interactive Customizer
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Visible FAQs */}
      <section className="max-w-4xl mx-auto px-6 py-12 border-t border-line">
        <div className="text-center mb-10">
          <span className="text-eyebrow text-accent-terracotta block mb-1">
            Common Inquiries
          </span>
          <h2 className="text-heading-2 font-serif text-ink tracking-tight font-medium">
            Frequently Asked Custom Rug Questions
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

