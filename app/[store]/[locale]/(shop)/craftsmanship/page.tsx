import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Layers,
  Ruler,
  Clock,
  Award,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  FileText,
} from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";

import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface CraftsmanshipProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: CraftsmanshipProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/craftsmanship", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "أصالة الحرفة اليدوية والمواصفات المعمارية للسجاد | نوتيك راجز Knotiq Rugs" : "Artisan Craftsmanship & Material Specifications | Knotiq Rugs";
  const description = isAr ? "استكشف أسرار الحياكة اليدوية الأصيلة بأنوال بهادوهي، كثافة العقد لكل بوصة مربعة، مواصفات صوف نيوزيلندا وحرير التوت الطبيعي." : "Explore the authentic artisan craftsmanship of Knotiq Rugs in Bhadohi, India. Detailed knot density standards, New Zealand wool specs, pile heights, and ethical loom practices.";
  return {
    title,
    description,
    // Verified artisan specifications; indexed for search engines
    robots: { index: true, follow: true },
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

const CRAFT_DISCIPLINES = [
  {
    name: "Hand-Knotted",
    origin: "Vertical Timber Looms • Bhadohi",
    knotDensity: "300+ KPSI (heirloom grade)",
    pileHeight: "8–12 mm (Low-to-Medium Architectural)",
    leadTime: "3–6 weeks (Bespoke Heirloom)",
    description:
      "Every individual knot is looped around warp threads and severed by hand with a weaver's knife. Requires up to four months of uninterrupted artisanal labor, yielding rugs that endure for generations.",
    materials: "100% New Zealand Wool • Pure Mulberry Silk • Organic Cotton Warp",
  },
  {
    name: "Hand-Tufted",
    origin: "Stretched Canvas Frames • Bhadohi",
    knotDensity: "High-Density Yarn Loops Secured with Natural Latex",
    pileHeight: "10–14 mm (Plush & Sculpted)",
    leadTime: "2–4 weeks (Custom Residential)",
    description:
      "Artisans use a handheld tufting tool to shoot wool yarn through primary cotton backing, carving multi-level pile depths and sculptural geometric silhouettes.",
    materials: "Pure New Zealand Wool • Organic Cotton Canvas • Odorless Natural Latex",
  },
  {
    name: "Flat-weave",
    origin: "Horizontal Pit & Frame Looms",
    knotDensity: "Interlaced Warp & Weft (Zero Pile)",
    pileHeight: "4–6 mm (Low-Profile Reversible)",
    leadTime: "2–4 weeks",
    description:
      "A pileless, tightly woven reversible surface where design patterns are formed purely by structural weft threads. Lightweight, naturally reversible, and exceptionally resilient in high-traffic corridors.",
    materials: "Hand-Spun Indigenous Highland Wool • Natural Jute • Organic Cotton",
  },
  {
    name: "Hand-loom",
    origin: "Traditional Shuttle Looms",
    knotDensity: "Striated Warp Loops with Tip-Sheared Finishes",
    pileHeight: "8–10 mm (Subtle Ribbed)",
    leadTime: "6–8 weeks",
    description:
      "Woven using a foot-pedal shuttle loom, creating understated organic linear rhythms, broken twill textures, and subtle tone-on-tone abrash depth.",
    materials: "Semi-Worsted New Zealand Wool • Bamboo Viscose Accents",
  },
];

const SPEC_STANDARDS = [
  {
    title: "100% Virgin New Zealand Wool",
    desc: "Long-staple fleece prized for natural lanolin content, stain resistance, and fiber elasticity that bounces back under heavy furniture.",
    icon: Award,
  },
  {
    title: "Natural Pot-Dyeing (Swiss Formulation)",
    desc: "Yarn is dyed in small kettle batches using certified low-impact pigments for nuanced abrash shade depth and high lightfastness ratings.",
    icon: Sparkles,
  },
  {
    title: "Ethical Ateliers & Zero Child Labor",
    desc: "100% certified fair wage workshops. Safe working conditions, healthcare stipends, and educational grants for weaver communities in Bhadohi.",
    icon: ShieldCheck,
  },
  {
    title: "Architectural Precision Scaling",
    desc: "Custom sizing up to 30 feet seamless width on our specialized heavy timber looms with CAD graph approvals prior to knotting.",
    icon: Ruler,
  },
];

export default function CraftsmanshipPage() {
  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    "Hello Knotiq Rugs, I would like to consult with an atelier specialist regarding craftsmanship and material specifications."
  )}`;

  return (
    <main className="min-h-screen bg-bg text-ink selection:bg-surface-raised">
      {/* =========================================================================
          HERO SECTION
          ========================================================================= */}
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-28 border-b border-line bg-surface/40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface border border-line text-xs font-medium uppercase tracking-widest text-ink-muted mb-6">
            <Sparkles className="w-3.5 h-3.5 text-accent-terracotta" />
            <span>Provenance &bull; Bhadohi, Uttar Pradesh, India</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-ink leading-[1.12] mb-6">
            Master Craftsmanship &amp; Material Specifications
          </h1>

          <p className="text-base sm:text-lg text-ink-muted font-light leading-relaxed max-w-2xl mx-auto mb-10">
            Every Knotiq rug is born on generational looms in Bhadohi, where hand-knotting traditions have thrived for centuries. We combine noble natural fibers, certified ethical workshop standards, and uncompromising architectural precision.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/catalogues"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-accent-navy hover:bg-accent-navy-hover text-bg text-xs uppercase tracking-wider font-medium rounded-xs transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Download Digital Lookbook</span>
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-surface hover:bg-surface-raised border border-line text-ink text-xs uppercase tracking-wider font-medium rounded-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-700" />
              <span>Consult Atelier Specialist</span>
            </a>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CORE MATERIAL SPECIFICATIONS (4 PILLARS)
          ========================================================================= */}
      <section className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-line">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-eyebrow text-accent-terracotta block mb-2">
            Purity of Materials
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-ink font-medium tracking-tight">
            The Noble Foundations of Every Knot
          </h2>
          <p className="text-sm sm:text-base text-ink-muted font-light leading-relaxed mt-3">
            Synthetic fibers have no place in our atelier. We build each piece exclusively from renewable, naturally resilient raw materials.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SPEC_STANDARDS.map((spec) => {
            const Icon = spec.icon;
            return (
              <div
                key={spec.title}
                className="bg-surface border border-line rounded-xs p-7 shadow-xs space-y-3.5"
              >
                <div className="w-10 h-10 rounded-xs bg-bg border border-line flex items-center justify-center text-accent-navy">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg text-ink font-medium">
                  {spec.title}
                </h3>
                <p className="text-xs text-ink-muted font-light leading-relaxed">
                  {spec.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          TECHNICAL WEAVING DISCIPLINES & DETAILED SPECS
          ========================================================================= */}
      <section className="py-20 sm:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-16">
          <span className="text-eyebrow text-ink-muted block mb-2">Technical Dossier</span>
          <h2 className="font-serif text-3xl sm:text-5xl text-ink font-medium tracking-tight mb-4">
            Construction Disciplines &amp; Specifications
          </h2>
          <p className="text-sm sm:text-base text-ink-muted font-light leading-relaxed">
            Review detailed knot densities, pile heights, and provenance milestones across our four primary custom manufacturing disciplines.
          </p>
        </div>

        <div className="space-y-8">
          {CRAFT_DISCIPLINES.map((discipline, index) => (
            <div
              key={discipline.name}
              className="bg-surface border border-line rounded-xs p-8 sm:p-10 shadow-xs space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-accent-terracotta block mb-1">
                    Discipline 0{index + 1}
                  </span>
                  <h3 className="font-serif text-2xl sm:text-3xl text-ink font-medium">
                    {discipline.name}
                  </h3>
                </div>
                <span className="text-xs font-mono text-ink-muted px-3 py-1.5 bg-surface-raised border border-line rounded-xs self-start sm:self-auto">
                  {discipline.origin}
                </span>
              </div>

              <p className="text-sm sm:text-base text-ink-muted font-light leading-relaxed">
                {discipline.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                <div className="p-4 bg-bg border border-line rounded-xs">
                  <span className="text-[10px] uppercase tracking-wider text-ink-muted block mb-1">
                    Knot Density
                  </span>
                  <span className="text-xs font-medium text-ink">
                    {discipline.knotDensity}
                  </span>
                </div>

                <div className="p-4 bg-bg border border-line rounded-xs">
                  <span className="text-[10px] uppercase tracking-wider text-ink-muted block mb-1">
                    Finished Pile Height
                  </span>
                  <span className="text-xs font-medium text-ink">
                    {discipline.pileHeight}
                  </span>
                </div>

                <div className="p-4 bg-bg border border-line rounded-xs">
                  <span className="text-[10px] uppercase tracking-wider text-ink-muted block mb-1">
                    Noble Materials
                  </span>
                  <span className="text-xs font-medium text-ink">
                    {discipline.materials}
                  </span>
                </div>

                <div className="p-4 bg-bg border border-line rounded-xs">
                  <span className="text-[10px] uppercase tracking-wider text-ink-muted block mb-1">
                    Atelier Lead Time
                  </span>
                  <span className="text-xs font-medium text-ink">
                    {discipline.leadTime}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          CARE & CONSERVATION GUIDE TEASER
          ========================================================================= */}
      <section className="py-20 sm:py-24 bg-surface border-y border-line">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-eyebrow text-accent-terracotta block mb-2">
              Longevity &amp; Care
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink font-medium tracking-tight">
              Preserving Your Handcrafted Heirloom
            </h2>
            <p className="text-xs sm:text-sm text-ink-muted font-light leading-relaxed mt-2">
              Natural wool contains organic lanolin protective coatings that naturally resist liquids. Proper maintenance ensures decades of beauty.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
            <div className="p-6 bg-bg border border-line rounded-xs space-y-2">
              <h4 className="font-serif text-base text-ink font-medium">Regular Vacuuming</h4>
              <p className="text-xs text-ink-muted font-light leading-relaxed">
                Suction-only vacuuming weekly. Avoid harsh beater bars to preserve the hand-knotted pile structure.
              </p>
            </div>
            <div className="p-6 bg-bg border border-line rounded-xs space-y-2">
              <h4 className="font-serif text-base text-ink font-medium">Immediate Spill Blotting</h4>
              <p className="text-xs text-ink-muted font-light leading-relaxed">
                Blot immediately with a clean undyed cotton cloth and lukewarm water. Never scrub or apply bleaching agents.
              </p>
            </div>
            <div className="p-6 bg-bg border border-line rounded-xs space-y-2">
              <h4 className="font-serif text-base text-ink font-medium">Biannual Rotation</h4>
              <p className="text-xs text-ink-muted font-light leading-relaxed">
                Rotate your carpet 180 degrees every six months to balance natural sun exposure and furniture traffic patterns.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CLOSING CTA BANNER
          ========================================================================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 bg-accent-navy text-bg text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <span className="text-[11px] uppercase tracking-[0.25em] text-accent-terracotta font-medium block">
            Direct Atelier Sourcing
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl text-bg font-normal tracking-tight leading-tight">
            Commission a Handcrafted Masterpiece
          </h2>
          <p className="text-bg/80 font-light text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Order a physical 18&quot; &times; 18&quot; sample swatch ($45, 100% credited against your final rug) or consult with our master weavers in Bhadohi.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link
              href="/rugs"
              className="inline-flex items-center justify-center gap-2 bg-bg text-ink px-8 py-3.5 rounded-xs text-xs uppercase tracking-wider font-medium hover:bg-surface transition-colors cursor-pointer"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 border border-bg/40 text-bg px-8 py-3.5 rounded-xs text-xs uppercase tracking-wider font-medium hover:bg-bg/10 transition-colors"
            >
              <span>Request Custom Sizing</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
