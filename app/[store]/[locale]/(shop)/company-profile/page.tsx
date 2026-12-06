import type { Metadata } from "next";
import Link from "next/link";
import { Gloock, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { ArrowRight, Mail, Phone, MapPin, Globe } from "lucide-react";
import { WhatsApp } from "@/components/ui/brand-icons";

const gloock = Gloock({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-cp-display",
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-cp-body",
});

const ibmMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-cp-mono",
});

import Image from "next/image";
import TradeBriefForm from "@/components/trade/TradeBriefForm";

import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import { COMPANY_FACTS } from "@/lib/company-facts";

interface CompanyProfileProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: CompanyProfileProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/company-profile", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "ملف الشركة والقدرات التصنيعية | أنوال بهادوهي | نوتيك راجز Knotiq Rugs" : "Company Profile & Trade Manufacturing Capabilities | Knotiq Rugs";
  const description = isAr ? "تعرف على مصانع وأنوال نوتيك راجز في بهادوهي، قدرات الحياكة اليدوية الخمس، التوريد التجاري المستدام، وشروط التعاون الفندقي." : "Explore Knotiq Rugs manufacturing facilities in Bhadohi, 5 weaving craft capabilities, certified sustainable production, and wholesale trade terms.";
  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales, images: [{ url: "https://res.cloudinary.com/dp5e3rgbl/image/upload/v1774041443/catalogues/gjr1wan7bjbjy978rg76.jpg", width: 1200, height: 630, alt: "Knotiq Rugs Loom Manufacturing Facilities in Bhadohi" }] },
  };
}

export default function CompanyProfilePage() {
  const factoryGallery = [
    {
      title: "Master Vertical Looms",
      caption: "High-tensile vertical steel loom pit in Bhadohi capable of widths up to 6.5 meters.",
      image: "https://res.cloudinary.com/ibqqiajv/video/upload/v1793083914/VID20260501155014.mp4?q=85&w=1200&auto=format&fit=crop",
    },
    {
      title: "Virgin Fiber Selection",
      caption: "Sorting long-staple New Zealand wool and pure mulberry filament silk before spinning.",
      image: "https://res.cloudinary.com/ibqqiajv/video/upload/v1793518421/Untitled_design_1.mp4?q=85&w=1200&auto=format&fit=crop",
    },
    {
      title: "Small-Batch Pot Dyeing",
      caption: "Colorists formulating custom azo-free shades aligned to master Pantone and ARS color pompom references.",
      image: "https://res.cloudinary.com/ibqqiajv/video/upload/v1793083910/VID20260512112242_1.mp4?q=85&w=1200&auto=format&fit=crop",
    },
    {
      title: "Artisan Hand-Detailing",
      caption: "Hand shearing, beveling, and multi-stage relief carving to give dimensional depth to every motif.",
      image: "https://res.cloudinary.com/ibqqiajv/video/upload/v1793517728/VID20260822084137.mp4?q=85&w=1200&auto=format&fit=crop",
    },
  ];

  return (
    <div
      className={`company-profile-wrapper ${gloock.variable} ${hanken.variable} ${ibmMono.variable} w-full overflow-hidden`}
    >
      <style>{`
        .company-profile-wrapper {
          --bg: #F7F8FB;
          --card: #FFFFFF;
          --fg: #11142A;
          --muted: #4B526B;
          --ink: #1B4D3E;
          --madder: #9E2A2B;
          --saffron: #9A6700;
          --line: #D8DEE9;
          --panel: #11142A;
          --panel-fg: #F7F8FB;
          background-color: var(--bg);
          color: var(--fg);
          font-family: var(--font-cp-body), system-ui, -apple-system, sans-serif;
          font-size: 16px;
          line-height: 1.65;
        }

        :root.dark .company-profile-wrapper,
        .dark .company-profile-wrapper {
          --bg: #0D1127;
          --card: #151A38;
          --fg: #F0F2FA;
          --muted: #A3AABF;
          --ink: #2E7D5B;
          --madder: #E05A47;
          --saffron: #D4A017;
          --line: #242B52;
          --panel: #070A18;
          --panel-fg: #F0F2FA;
        }

        .cp-display {
          font-family: var(--font-cp-display), Georgia, serif;
          font-weight: 400;
          line-height: 1.15;
          text-wrap: balance;
        }

        .cp-mono {
          font-family: var(--font-cp-mono), ui-monospace, monospace;
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .cp-weave {
          height: 12px;
          width: 100%;
          background-color: var(--ink);
          background-image:
            linear-gradient(135deg, var(--madder) 25%, transparent 25%),
            linear-gradient(225deg, var(--madder) 25%, transparent 25%),
            linear-gradient(315deg, var(--madder) 25%, transparent 25%),
            linear-gradient(45deg, var(--madder) 25%, transparent 25%);
          background-size: 16px 16px;
          background-position: -8px 0, -8px 0, 0 0, 0 0;
        }

        .cp-block {
          padding-block: 56px;
          border-top: 1px solid var(--line);
          display: grid;
          gap: 28px;
        }

        /* Facts table */
        .cp-facts {
          margin: 0;
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          border-top: 2px solid var(--ink);
        }
        .cp-facts div {
          display: grid;
          grid-template-columns: minmax(0, 13rem) minmax(0, 1fr);
          gap: 8px 24px;
          padding: 16px 0;
          border-bottom: 1px solid var(--line);
        }
        .cp-facts dt {
          font-family: var(--font-cp-mono);
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--muted);
          padding-top: 2px;
        }
        .cp-facts dd {
          margin: 0;
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .cp-caps {
          display: grid;
          gap: 0;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
          column-gap: 36px;
        }
        .cp-cap {
          padding: 20px 0;
          border-bottom: 1px solid var(--line);
          display: grid;
          gap: 6px;
          min-width: 0;
        }

        .cp-steps {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: 0;
          counter-reset: step;
        }
        .cp-steps li {
          counter-increment: step;
          display: grid;
          grid-template-columns: 3.5rem minmax(0, 1fr);
          gap: 4px 16px;
          padding: 22px 0;
          border-bottom: 1px solid var(--line);
        }
        .cp-steps li::before {
          content: "0" counter(step);
          font-family: var(--font-cp-display);
          font-size: 2.2rem;
          color: var(--madder);
          line-height: 1;
          padding-top: 2px;
        }

        @media (max-width: 640px) {
          .cp-facts div {
            grid-template-columns: minmax(0, 1fr);
            gap: 4px;
          }
        }
      `}</style>

      {/* Top woven decorative band */}
      <div className="cp-weave" aria-hidden="true" />

      {/* Hero Section with Atelier Imagery */}
      <section className="relative bg-[#11142A] text-white overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 z-0 opacity-25">
          <Image
            src="https://res.cloudinary.com/dp5e3rgbl/image/upload/v1774041443/catalogues/gjr1wan7bjbjy978rg76.jpg?q=85&w=1920&auto=format&fit=crop"
            alt="Knotiq Rugs Vertical Loom Hall in Bhadohi"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
        </div>
        <div className="relative z-10 max-w-[1100px] mx-auto px-5 sm:px-8">
          <div className="max-w-[760px] space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-xs border border-white/20 rounded-full cp-mono text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Direct Manufacturer &middot; Bhadohi &amp; Dubai</span>
            </div>
            <h1 className="cp-display text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-white">
              Bhadohi Atelier &amp; Global Trade Capability
            </h1>
            <p className="text-lg md:text-xl text-neutral-300 leading-relaxed max-w-[62ch]">
              Five handmade weaving crafts, one integrated family atelier. We manufacture bespoke heirloom floorcoverings
              for luxury interior designers, architectural firms, and wholesale importers worldwide.
            </p>

            <div className="pt-4 flex flex-wrap gap-4 items-center">
              <a
                href="/downloads/knotiq-capability-linesheet.pdf"
                target="_blank"
                rel="noopener noreferrer"
                download="Knotiq-Rugs-Company-Profile-2026-27.pdf"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-white text-[#11142A] font-medium text-sm rounded-sm hover:bg-neutral-100 transition shadow-sm"
              >
                <span>Download Capability &amp; Line Sheet (PDF)</span>
                <ArrowRight className="w-4 h-4 text-[#11142A]" />
              </a>
              <a
                href="#trade-brief"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-white/40 text-white font-medium text-sm rounded-sm hover:bg-white/10 transition"
              >
                <span>Submit Trade Brief</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-[1100px] mx-auto px-5 sm:px-8 py-10 md:py-16">
        {/* Section: At a glance (Key facts table) */}
        <section className="cp-block" aria-labelledby="glance">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">Key Facts Table</p>
            <h2 id="glance" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              Manufacturing &amp; Commercial Capabilities
            </h2>
          </div>
          <dl className="cp-facts">
            <div>
              <dt>Legal Entity</dt>
              <dd className="font-medium text-[var(--fg)]">Knotiq Rugs</dd>
            </div>
            <div>
              <dt>Heritage &amp; Inception</dt>
              <dd>Heritage carpet making family &bull; Bhadohi, India (Since 2005)</dd>
            </div>
            <div>
              <dt>Core Business</dt>
              <dd>Custom rug fabrication, wholesale private-label exporter &amp; trade contract manufacturing.</dd>
            </div>
            <div>
              <dt>Production Crafts</dt>
              <dd>Hand-knotted (300+ KPSI heirloom density), Hand-tufted, Hand-loom, Reversible flat-weave, and Hand-hooked rugs.</dd>
            </div>
            <div>
              <dt>Production Base</dt>
              <dd>Carpet City, Bhadohi - Mirzapur Road, Bhadohi, Uttar Pradesh 221401, India</dd>
            </div>
            <div>
              <dt>Global Trade Hub</dt>
              <dd>C1 Building, Business District, Ajman Free Zone &amp; Dubai Concierge, United Arab Emirates</dd>
            </div>
            <div>
              <dt>Artisan Workforce</dt>
              <dd>Independent artisan network across Bhadohi weaving clusters (450+ weavers, dyers, and finishers).</dd>
            </div>
            <div>
              <dt>Production Capacity</dt>
              <dd>50,000+ sq. ft / month across Bhadohi loom clusters</dd>
            </div>
            <div>
              <dt>Global Export Markets</dt>
              <dd>United States, United Kingdom, European Union, UAE, Saudi Arabia, Canada, and Australia.</dd>
            </div>
            <div>
              <dt>Quality &amp; Compliance</dt>
              <dd>CEPC, EPCH, GoodWeave, and ISO 9001 compliant atelier. Statutory registration copies available upon formal B2B verification.</dd>
            </div>
          </dl>
        </section>

        {/* Section: Business Details & Statutory Registrations */}
        <section className="cp-block" aria-labelledby="business-details">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">Corporate Identity</p>
            <h2 id="business-details" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              Business Registration Details
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 bg-[var(--card)] border border-[var(--line)] rounded-sm">
              <span className="cp-mono text-xs text-[var(--muted)] block mb-1">Legal Name</span>
              <p className="font-semibold text-sm text-[var(--fg)]">Knotiq Rugs</p>
            </div>
            <div className="p-5 bg-[var(--card)] border border-[var(--line)] rounded-sm">
              <span className="cp-mono text-xs text-[var(--muted)] block mb-1">GSTIN (India)</span>
              <p className="font-semibold text-sm text-[var(--fg)]">
                {COMPANY_FACTS.identity.exportRegistrations.gstin || "Available on formal B2B request"}
              </p>
            </div>
            <div className="p-5 bg-[var(--card)] border border-[var(--line)] rounded-sm">
              <span className="cp-mono text-xs text-[var(--muted)] block mb-1">IEC (Import Export Code)</span>
              <p className="font-semibold text-sm text-[var(--fg)]">
                {COMPANY_FACTS.identity.exportRegistrations.iec || "Available on formal B2B request"}
              </p>
            </div>
            <div className="p-5 bg-[var(--card)] border border-[var(--line)] rounded-sm">
              <span className="cp-mono text-xs text-[var(--muted)] block mb-1">Registration / CIN</span>
              <p className="font-semibold text-sm text-[var(--fg)]">
                {COMPANY_FACTS.identity.exportRegistrations.licenseNo || "Available on formal B2B request"}
              </p>
            </div>
          </div>
        </section>

        {/* Section: Certifications & Compliances */}
        <section className="cp-block" aria-labelledby="certs">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">Verified Compliance</p>
            <h2 id="certs" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              Trade Standards &amp; Ethical Production
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-6 bg-[var(--card)] border border-[var(--line)] rounded-sm space-y-2">
              <span className="cp-mono text-xs text-[var(--ink)] font-semibold">Statutory Governance</span>
              <h3 className="font-semibold text-lg text-[var(--fg)]">Carpet Export Compliance</h3>
              <p className="text-sm text-[var(--muted)]">
                Authentic Indian handcrafted floorcoverings exported under standard international HS Codes (5701 / 5702 / 5703).
              </p>
            </div>
            <div className="p-6 bg-[var(--card)] border border-[var(--line)] rounded-sm space-y-2">
              <span className="cp-mono text-xs text-[var(--ink)] font-semibold">Ethical Atelier</span>
              <h3 className="font-semibold text-lg text-[var(--fg)]">Artisan Guild Standards</h3>
              <p className="text-sm text-[var(--muted)]">
                Strict adherence to zero underage labor and fair piece-rate guild agreements across our weaver network.
              </p>
            </div>
            <div className="p-6 bg-[var(--card)] border border-[var(--line)] rounded-sm space-y-2">
              <span className="cp-mono text-xs text-[var(--ink)] font-semibold">Fibre &amp; Dye Integrity</span>
              <h3 className="font-semibold text-lg text-[var(--fg)]">Certified Azo-Free Dyes</h3>
              <p className="text-sm text-[var(--muted)]">
                Yarn dyestuffs utilize certified azo-free colorants. Independent lab test certificates available upon request.
              </p>
            </div>
          </div>
        </section>

        {/* Section: Factory / Process Photo Gallery */}
        <section className="cp-block" aria-labelledby="gallery">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">Atelier &amp; Process Gallery</p>
            <h2 id="gallery" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              Inside Our Bhadohi Manufacturing Facilities
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {factoryGallery.map((item, idx) => (
              <figure
                key={idx}
                className="group relative overflow-hidden bg-[var(--card)] border border-[var(--line)] rounded-sm flex flex-col"
              >
                <div className="relative aspect-4/3 w-full overflow-hidden bg-neutral-200">
                  {/* <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  /> */}
                  <video
                    src={item.image}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    aria-label={item.title}
                  />
                </div>
                <figcaption className="p-5 border-t border-[var(--line)]">
                  <h3 className="font-semibold text-base text-[var(--fg)]">{item.title}</h3>
                  <p className="text-xs text-[var(--muted)] mt-1.5 leading-relaxed">{item.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Section: What we manufacture (5 Crafts) */}
        <section className="cp-block" aria-labelledby="make">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">Artisan Formats</p>
            <h2 id="make" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              Five Weaving Crafts, One Single Roof
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-sm p-6 space-y-2">
              <span className="cp-mono text-[var(--madder)] text-xs">Pinnacle Craft</span>
              <h3 className="font-semibold text-lg text-[var(--fg)]">Hand-Knotted</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Vertical loom construction with individual knots tied onto cotton/wool warps. 300+ KPSI for true heirloom durability.
              </p>
            </div>
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-sm p-6 space-y-2">
              <span className="cp-mono text-[var(--madder)] text-xs">Architectural Design</span>
              <h3 className="font-semibold text-lg text-[var(--fg)]">Hand-Tufted</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Hand-operated tufting guns on stretched primary canvas. Fast turnaround, high pile weight (up to 4500 GSM), and sculpted carving.
              </p>
            </div>
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-sm p-6 space-y-2">
              <span className="cp-mono text-[var(--madder)] text-xs">Textured Minimal</span>
              <h3 className="font-semibold text-lg text-[var(--fg)]">Hand-Loom</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Pit-loom and frame-loom woven with rhythmic warp beats. Ideal for subtle ribbing, heathered yarns, and rapid hospitality volume.
              </p>
            </div>
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-sm p-6 space-y-2">
              <span className="cp-mono text-[var(--madder)] text-xs">Contract Reversible</span>
              <h3 className="font-semibold text-lg text-[var(--fg)]">Flat-Weave (Dhurrie)</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Zero pile interlaced warp and weft. Double-sided, easy-care, lightweight, and engineered for high-traffic public corridors.
              </p>
            </div>
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-sm p-6 space-y-2 sm:col-span-2 lg:col-span-1">
              <span className="cp-mono text-[var(--madder)] text-xs">Tactile Relief</span>
              <h3 className="font-semibold text-lg text-[var(--fg)]">Hand-Hooked</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Fine continuous yarn loops forming tactile, durable surfaces with crisp graphic geometry and exceptional underfoot cushion.
              </p>
            </div>
          </div>
        </section>

        {/* Section: Commercial Trade Capabilities */}
        <section className="cp-block" aria-labelledby="caps">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">Trade Infrastructure</p>
            <h2 id="caps" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              Designed For High-Volume &amp; Bespoke Contracts
            </h2>
          </div>
          <div className="cp-caps">
            <div className="cp-cap">
              <h3 className="font-semibold text-base text-[var(--fg)]">Bespoke Colorway Matching</h3>
              <p className="text-sm text-[var(--muted)]">
                Precision custom lab-dips matched to physical strike swatches or Pantone/RAL standards in 7–10 days.
              </p>
            </div>
            <div className="cp-cap">
              <h3 className="font-semibold text-base text-[var(--fg)]">Raw Fiber Palette</h3>
              <p className="text-sm text-[var(--muted)]">
                100% New Zealand Wool, Mulberry Silk, Bamboo Silk, Linen, Indian Bikaner Wool, Jute, and Recycled PET.
              </p>
            </div>
            <div className="cp-cap">
              <h3 className="font-semibold text-base text-[var(--fg)]">Flexible MOQs</h3>
              <p className="text-sm text-[var(--muted)]">
                1 piece for bespoke designer commissions; tiered container and partial-container volume pricing for trade distributors.
              </p>
            </div>
            <div className="cp-cap">
              <h3 className="font-semibold text-base text-[var(--fg)]">Full White-Labeling</h3>
              <p className="text-sm text-[var(--muted)]">
                Custom woven corner patches, barcode ticketing, care booklets, and branded moisture-proof rolling packaging.
              </p>
            </div>
          </div>
        </section>

        {/* Dedicated Trade Brief Form Section */}
        <section id="trade-brief" className="cp-block scroll-mt-12" aria-labelledby="brief-heading">
          <TradeBriefForm />
        </section>

        {/* Consolidated Contact and Address Section */}
        <section className="mt-12 p-8 md:p-12 bg-[#11142A] text-white rounded-sm space-y-8">
          <div className="max-w-[700px] space-y-3">
            <p className="cp-mono text-amber-300">Direct Atelier Contact</p>
            <h2 className="cp-display text-3xl sm:text-4xl text-white">
              Connect With Our Manufacturing Desk
            </h2>
            <p className="text-neutral-300 text-sm md:text-base leading-relaxed">
              Our trade specialists in Bhadohi and Dubai assist interior designers, architects, and importers across all stages of rug development.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-white/15">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-sm text-white">Manufacturing Atelier (India)</h3>
                  <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                    Carpet City, Bhadohi - Mirzapur Road, Bhadohi, Uttar Pradesh 221401, India
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-sm text-white">Global Trade Concierge (UAE)</h3>
                  <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                    C1 Building, Business District, Ajman Free Zone &amp; Dubai Trade Hub, United Arab Emirates
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-amber-300 shrink-0" />
                <a href="mailto:info@knotiqrugs.com" className="text-sm text-neutral-200 hover:text-white underline">
                  info@knotiqrugs.com
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-amber-300 shrink-0" />
                <a href="tel:+971 544829117" className="text-sm text-neutral-200 hover:text-white">
                  +971 544829117 (UAE Commercial Desk)
                </a>
              </div>
              <div className="flex items-center gap-3">
                <WhatsApp className="w-4 h-4 text-[#25D366] shrink-0" />
                <a
                  href="https://wa.me/971544829117"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#25D366] hover:underline"
                >
                  WhatsApp Trade Concierge (+971 544829117)
                </a>
              </div>
              <div className="pt-2">
                <a
                  href="/downloads/knotiq-capability-linesheet.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  download="Knotiq-Rugs-Company-Profile-2026-27.pdf"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300 hover:underline"
                >
                  <span>Download Capability &amp; Line Sheet (PDF)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom woven decorative band */}
      <div className="cp-weave" aria-hidden="true" />
    </div>
  );
}
