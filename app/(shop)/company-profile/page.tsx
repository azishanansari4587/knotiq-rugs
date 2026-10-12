import type { Metadata } from "next";
import Link from "next/link";
import { Gloock, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { ArrowRight, Mail, Phone, MapPin, Globe } from "lucide-react";
import { IconBrandWhatsapp as WhatsApp } from "@tabler/icons-react";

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

export const metadata: Metadata = {
  title: "Company Profile | Global Rug Exporter | Knotiq Rugs",
  description:
    "Read the Knotiq Rugs company profile covering weaving crafts, ethical production capabilities, global trade partnerships, and international export.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/company-profile",
  },
  openGraph: {
    title: "Knotiq Rugs - Company Profile & Manufacturing Capabilities",
    description:
      "Explore Knotiq Rugs manufacturing facilities, capabilities, 5 weaving crafts, and trade terms for designers, retailers, and hospitality.",
  },
};

export default function CompanyProfilePage() {
  return (
    <div
      className={`company-profile-wrapper ${gloock.variable} ${hanken.variable} ${ibmMono.variable} w-full overflow-hidden`}
    >
      <style>{`
        .company-profile-wrapper {
          --bg: #EDEFF3;
          --card: #F7F8FB;
          --fg: #161B3A;
          --muted: #4E5472;
          --ink: #2a835f;
          --madder: #B4372C;
          --saffron: #B57F0C;
          --line: #C5CBDC;
          --ph-bg: #E8F5E9;
          --ph-fg: #1B5E20;
          --panel: #2a835f;
          --panel-fg: #EDEFF3;
          background-color: var(--bg);
          color: var(--fg);
          font-family: var(--font-cp-body), system-ui, -apple-system, sans-serif;
          font-size: 17px;
          line-height: 1.65;
        }

        :root.dark .company-profile-wrapper,
        .dark .company-profile-wrapper {
          --bg: #0E1230;
          --card: #151A42;
          --fg: #E8EAF3;
          --muted: #9EA5C8;
          --ink: #2a835f;
          --madder: #E0594B;
          --saffron: #E3B13A;
          --line: #2A3163;
          --ph-bg: #1A3828;
          --ph-fg: #A3E2BE;
          --panel: #2a835f;
          --panel-fg: #E8EAF3;
        }

        .cp-display {
          font-family: var(--font-cp-display), Georgia, serif;
          font-weight: 400;
          line-height: 1.1;
          text-wrap: balance;
        }

        .cp-mono {
          font-family: var(--font-cp-mono), ui-monospace, monospace;
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        .cp-weave {
          height: 18px;
          width: 100%;
          background-color: var(--ink);
          background-image:
            linear-gradient(135deg, var(--madder) 25%, transparent 25%),
            linear-gradient(225deg, var(--madder) 25%, transparent 25%),
            linear-gradient(315deg, var(--madder) 25%, transparent 25%),
            linear-gradient(45deg, var(--madder) 25%, transparent 25%);
          background-size: 18px 18px;
          background-position: -9px 0, -9px 0, 0 0, 0 0;
        }

        .cp-ph {
          background: var(--ph-bg);
          color: var(--ph-fg);
          font-family: var(--font-cp-mono), monospace;
          font-size: 0.85em;
          padding: 2px 8px;
          border-radius: 2px;
          border: 1px solid rgba(42, 131, 95, 0.35);
          display: inline-block;
          font-weight: 500;
        }

        .cp-block {
          padding-block: 48px;
          border-top: 1px solid var(--line);
          display: grid;
          gap: 24px;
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
          grid-template-columns: minmax(0, 12rem) minmax(0, 1fr);
          gap: 6px 24px;
          padding: 16px 0;
          border-bottom: 1px solid var(--line);
        }
        .cp-facts dt {
          font-family: var(--font-cp-mono);
          font-size: 12px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--muted);
          padding-top: 4px;
        }
        .cp-facts dd {
          margin: 0;
          min-width: 0;
          overflow-wrap: anywhere;
        }

        /* Swatches textures */
        .sw-knotted {
          background-image: radial-gradient(circle at 50% 50%, var(--madder) 0 3px, transparent 3.5px);
          background-size: 14px 14px;
        }
        .sw-tufted {
          background-image:
            radial-gradient(circle at 50% 50%, var(--saffron) 0 5px, transparent 5.5px),
            radial-gradient(circle at 0 0, var(--madder) 0 5px, transparent 5.5px);
          background-size: 12px 12px;
        }
        .sw-loom {
          background-image: repeating-linear-gradient(
            90deg,
            var(--madder) 0 3px,
            transparent 3px 8px,
            var(--saffron) 8px 10px,
            transparent 10px 16px
          );
        }
        .sw-flat {
          background-image:
            repeating-linear-gradient(0deg, var(--madder) 0 8px, transparent 8px 16px),
            repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0 6px, transparent 6px 12px);
        }
        .sw-hooked {
          background-image:
            radial-gradient(circle at 50% 50%, transparent 0 4px, var(--saffron) 4.5px 7px, transparent 7.5px),
            radial-gradient(circle at 50% 50%, var(--madder) 0 2px, transparent 2.5px);
          background-size: 18px 18px;
        }

        /* Capabilities */
        .cp-caps {
          display: grid;
          gap: 0;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
          column-gap: 36px;
        }
        .cp-cap {
          padding: 18px 0;
          border-bottom: 1px solid var(--line);
          display: grid;
          gap: 6px;
          min-width: 0;
        }

        /* Process Steps */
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
          padding: 20px 0;
          border-bottom: 1px solid var(--line);
        }
        .cp-steps li::before {
          content: "0" counter(step);
          font-family: var(--font-cp-display);
          font-size: 2rem;
          color: var(--madder);
          line-height: 1;
          padding-top: 2px;
        }

        /* Contact Details */
        .cp-contact {
          margin: 0;
          display: grid;
          gap: 0;
          border-top: 1px solid rgba(237, 239, 243, 0.3);
          max-width: 680px;
        }
        .cp-contact div {
          display: grid;
          grid-template-columns: minmax(0, 9.5rem) minmax(0, 1fr);
          gap: 6px 20px;
          padding: 14px 0;
          border-bottom: 1px solid rgba(237, 239, 243, 0.3);
        }
        .cp-contact dt {
          font-family: var(--font-cp-mono);
          font-size: 12px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          opacity: 0.8;
          padding-top: 4px;
        }
        .cp-contact dd {
          margin: 0;
          min-width: 0;
          overflow-wrap: anywhere;
        }

        @media (max-width: 600px) {
          .cp-facts div,
          .cp-contact div {
            grid-template-columns: minmax(0, 1fr);
          }
        }
      `}</style>

      {/* Top woven decorative band */}
      <div className="cp-weave" aria-hidden="true" />

      <main className="max-w-[1020px] mx-auto px-5 sm:px-8 py-10 md:py-16">
        {/* Hero Section */}
        <header className="py-8 md:py-14 grid gap-5">
          <p className="cp-mono text-[var(--madder)] font-semibold tracking-widest">
            Company profile
          </p>
          <h1 className="cp-display text-4xl sm:text-6xl md:text-7xl lg:text-[5.2rem] text-[var(--fg)] tracking-tight leading-[1.08]">
            Knotiq Rugs
          </h1>
          <p className="text-lg md:text-xl text-[var(--muted)] max-w-[50ch] leading-relaxed">
            A family-run manufacturer of hand-made rugs. Five crafts, one workshop, made in India and shipped
            worldwide from our base in Dubai.
          </p>
        </header>

        {/* Section: At a glance */}
        <section className="cp-block" aria-labelledby="glance">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">At a glance</p>
            <h2 id="glance" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              The company in one table
            </h2>
          </div>
          <dl className="cp-facts">
            <div>
              <dt>Company</dt>
              <dd className="font-medium text-[var(--fg)]">Knotiq Rugs</dd>
            </div>
            <div>
              <dt>Founded</dt>
              <dd>2005, by our founder, in Bhadohi, India</dd>
            </div>
            <div>
              <dt>Business type</dt>
              <dd>Manufacturer and exporter of hand-made luxury rugs</dd>
            </div>
            <div>
              <dt>Products</dt>
              <dd>Hand-tufted, hand-knotted, handloom, flat-weave and hand-hooked rugs</dd>
            </div>
            <div>
              <dt>Production base</dt>
              <dd>
                <span className="cp-ph">Bhadohi, Uttar Pradesh, India</span>
              </dd>
            </div>
            <div>
              <dt>International office</dt>
              <dd>
                Dubai, UAE &middot; <span className="cp-ph">Ajman Free Zone &amp; Dubai Trade Hub</span>
              </dd>
            </div>
            <div>
              <dt>Team</dt>
              <dd>
                <span className="cp-ph">200+ Master Artisans, Weavers &amp; Finishing Staff</span>
              </dd>
            </div>
            <div>
              <dt>Monthly capacity</dt>
              <dd>
                <span className="cp-ph">50,000+ sq. ft. per month</span>
              </dd>
            </div>
            <div>
              <dt>Export markets</dt>
              <dd>
                <span className="cp-ph">USA, UK, Europe, UAE, Australia, Canada &amp; 50+ Countries</span>
              </dd>
            </div>
          </dl>
        </section>

        {/* Section: Who we are */}
        <section className="cp-block" aria-labelledby="about">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">Who we are</p>
            <h2 id="about" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              Started in one small room, in 2005.
            </h2>
          </div>
          <div className="max-w-[66ch] grid gap-4 text-base sm:text-lg">
            <p className="text-[var(--fg)] leading-relaxed">
              Knotiq Rugs began when our founder set up a loom in a small space in Bhadohi, India. He had no factory
              and no big plan. He had skill, patience and a promise to make every rug the way he would want it for his
              own home.
            </p>
            <p className="text-[var(--muted)] leading-relaxed">
              Today the same family leads the work. Our weavers and finishers still make every rug by hand, and we now
              serve importers, hotels, designers and retailers from Dubai, a city that connects us to buyers on every
              continent.
            </p>
          </div>
        </section>

        {/* Section: What we manufacture */}
        <section className="cp-block" aria-labelledby="make">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">What we manufacture</p>
            <h2 id="make" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              Five crafts, made by us.
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Hand-tufted */}
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-sm overflow-hidden flex flex-col transition hover:shadow-md">
              <div className="h-20 bg-[var(--ink)] sw-tufted border-b border-[var(--line)]" aria-hidden="true" />
              <div className="p-5 flex-1 flex flex-col justify-start">
                <h3 className="cp-display text-xl text-[var(--fg)] mb-2">Hand-tufted</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  Dense, soft pile shaped by hand with a tufting gun. Best for bold designs, custom sizes and faster lead
                  times.
                </p>
              </div>
            </div>

            {/* Hand-knotted */}
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-sm overflow-hidden flex flex-col transition hover:shadow-md">
              <div className="h-20 bg-[var(--ink)] sw-knotted border-b border-[var(--line)]" aria-hidden="true" />
              <div className="p-5 flex-1 flex flex-col justify-start">
                <h3 className="cp-display text-xl text-[var(--fg)] mb-2">Hand-knotted</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  Every knot tied by hand on traditional vertical looms. Finest detail, maximum durability, and heirloom
                  longevity.
                </p>
              </div>
            </div>

            {/* Handloom */}
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-sm overflow-hidden flex flex-col transition hover:shadow-md">
              <div className="h-20 bg-[var(--ink)] sw-loom border-b border-[var(--line)]" aria-hidden="true" />
              <div className="p-5 flex-1 flex flex-col justify-start">
                <h3 className="cp-display text-xl text-[var(--fg)] mb-2">Handloom</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  Woven on traditional pit and frame looms with a natural, textured feel. Subtle, modern, and versatile.
                </p>
              </div>
            </div>

            {/* Flat-weave */}
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-sm overflow-hidden flex flex-col transition hover:shadow-md">
              <div className="h-20 bg-[var(--ink)] sw-flat border-b border-[var(--line)]" aria-hidden="true" />
              <div className="p-5 flex-1 flex flex-col justify-start">
                <h3 className="cp-display text-xl text-[var(--fg)] mb-2">Flat-weave</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  Reversible rugs with zero pile. Lightweight, durable, and practical for high-traffic contract and
                  residential spaces.
                </p>
              </div>
            </div>

            {/* Hand-hooked */}
            <div className="bg-[var(--card)] border border-[var(--line)] rounded-sm overflow-hidden flex flex-col transition hover:shadow-md sm:col-span-2 lg:col-span-1">
              <div className="h-20 bg-[var(--ink)] sw-hooked border-b border-[var(--line)]" aria-hidden="true" />
              <div className="p-5 flex-1 flex flex-col justify-start">
                <h3 className="cp-display text-xl text-[var(--fg)] mb-2">Hand-hooked</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  Yarn pulled through backing in tiny loops. Rich texture, intricate color blending, and sharp graphic
                  patterns.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section: What we offer buyers */}
        <section className="cp-block" aria-labelledby="caps">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">What we offer buyers</p>
            <h2 id="caps" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              Built for bulk and custom orders.
            </h2>
          </div>
          <div className="cp-caps">
            <div className="cp-cap">
              <h3 className="font-semibold text-lg text-[var(--fg)]">Custom size, colour &amp; design</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Send a reference CAD, render, Pantone code, or sketch and our master team will weave exact strike-offs.
              </p>
            </div>
            <div className="cp-cap">
              <h3 className="font-semibold text-lg text-[var(--fg)]">Materials</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                <span className="cp-ph">100% New Zealand Wool, Pure Silk, Viscose, Bamboo Silk, Jute, Linen &amp; Recycled PET</span>
              </p>
            </div>
            <div className="cp-cap">
              <h3 className="font-semibold text-lg text-[var(--fg)]">Sampling</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Physical hand-strike samples produced prior to bulk production. <span className="cp-ph">10–14 days sample lead time</span>
              </p>
            </div>
            <div className="cp-cap">
              <h3 className="font-semibold text-lg text-[var(--fg)]">Minimum order (MOQ)</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                <span className="cp-ph">1 Piece for bespoke/custom; low MOQs for wholesale and container consolidation</span>
              </p>
            </div>
            <div className="cp-cap">
              <h3 className="font-semibold text-lg text-[var(--fg)]">Lead time</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                <span className="cp-ph">10–15 days for tufted; 2–4 weeks for fine hand-knotted &amp; flatweave</span>
              </p>
            </div>
            <div className="cp-cap">
              <h3 className="font-semibold text-lg text-[var(--fg)]">Private label &amp; packaging</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Your brand woven labels, barcodes, care tags, and export roll packaging standards. <span className="cp-ph">Full white-label support</span>
              </p>
            </div>
            <div className="cp-cap">
              <h3 className="font-semibold text-lg text-[var(--fg)]">Shipping terms</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                <span className="cp-ph">FOB, CIF, CFR, DDP &amp; Door-to-Door</span> from India, with consolidation hub in Dubai.
              </p>
            </div>
            <div className="cp-cap">
              <h3 className="font-semibold text-lg text-[var(--fg)]">Compliance &amp; Certifications</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">
                <span className="cp-ph">IEC, Carpet Export Promotion Council (CEPC), Child-Labor Free &amp; Fair Trade compliant</span>
              </p>
            </div>
          </div>
        </section>

        {/* Section: How an order moves */}
        <section className="cp-block" aria-labelledby="process">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">How an order moves</p>
            <h2 id="process" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              From your brief to your door.
            </h2>
          </div>
          <ol className="cp-steps">
            <li>
              <div>
                <h3 className="font-semibold text-lg text-[var(--fg)]">Brief</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed mt-1">
                  You share the design, dimensions, fiber composition, target budget, and delivery schedule.
                </p>
              </div>
            </li>
            <li>
              <div>
                <h3 className="font-semibold text-lg text-[var(--fg)]">Sample &amp; CAD Approval</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed mt-1">
                  We generate digital 2D CADs and dye yarns to craft physical strike-off swatches for your sign-off.
                </p>
              </div>
            </li>
            <li>
              <div>
                <h3 className="font-semibold text-lg text-[var(--fg)]">Artisan Production</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed mt-1">
                  Our master weavers meticulously weave each piece by hand in our certified workshop in Bhadohi.
                </p>
              </div>
            </li>
            <li>
              <div>
                <h3 className="font-semibold text-lg text-[var(--fg)]">Multi-Point Quality Check</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed mt-1">
                  Each rug undergoes inspection for pile depth, pattern accuracy, tensile wash quality, and edge binding.
                </p>
              </div>
            </li>
            <li>
              <div>
                <h3 className="font-semibold text-lg text-[var(--fg)]">Packing &amp; Worldwide Shipping</h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed mt-1">
                  Moisture-barrier export packing with complete shipping docs, customs clearances, and live tracking.
                </p>
              </div>
            </li>
          </ol>
        </section>

        {/* Section: Who we work with */}
        <section className="cp-block" aria-labelledby="serve">
          <div>
            <p className="cp-mono text-[var(--madder)] font-semibold mb-2">Who we work with</p>
            <h2 id="serve" className="cp-display text-2xl sm:text-4xl text-[var(--fg)]">
              Our trade buyers.
            </h2>
          </div>
          <ul className="flex flex-wrap gap-3">
            {[
              "Importers and wholesalers",
              "Retailers and online luxury stores",
              "Hotels, resorts and hospitality groups",
              "High-end interior design firms",
              "Bespoke residential estates",
              "Architectural consultancies",
            ].map((client) => (
              <li
                key={client}
                className="border border-[var(--ink)] bg-[var(--card)] px-4 py-2.5 font-medium text-sm text-[var(--fg)] rounded-sm"
              >
                {client}
              </li>
            ))}
          </ul>
          <p className="text-sm text-[var(--muted)] max-w-[65ch]">
            Serving esteemed interior design studios, hospitality properties, and rug galleries across North America,
            Europe, and the GCC region:{" "}
            <span className="cp-ph">USA, UK, Germany, UAE, Saudi Arabia, Qatar, France &amp; Australia</span>
          </p>
        </section>
      </main>

      {/* Contact Section */}
      <section className="bg-[var(--panel)] text-[var(--panel-fg)] py-16 px-6 sm:px-10">
        <div className="max-w-[1020px] mx-auto grid gap-6">
          <p className="cp-mono text-[var(--saffron)] font-medium">Contact &amp; Trade Inquiries</p>
          <h2 className="cp-display text-3xl sm:text-5xl md:text-6xl max-w-[22ch] leading-tight">
            Send us your design. We will send you a sample.
          </h2>
          <dl className="cp-contact text-sm sm:text-base">
            <div>
              <dt>Trade Team</dt>
              <dd className="font-medium">Knotiq Rugs Export Division</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a
                  href="mailto:info@knotiqrugs.com"
                  className="underline underline-offset-4 hover:opacity-80 transition"
                >
                  info@knotiqrugs.com
                </a>
              </dd>
            </div>
            <div>
              <dt>Phone / WhatsApp</dt>
              <dd className="space-y-1">
                <div>
                  <a href="tel:+971582549695" className="hover:underline">
                    +971 58 254 9695 (UAE)
                  </a>
                </div>
                <div>
                  <a
                    href="https://wa.me/971582549695"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline text-[var(--saffron)]"
                  >
                    +971 58 254 9695 (WhatsApp Trade Desk)
                  </a>
                </div>
              </dd>
            </div>
            <div>
              <dt>Dubai Office</dt>
              <dd>C1 Building Business District, Ajman Free Zone, UAE / Dubai Trade Hub</dd>
            </div>
            <div>
              <dt>India Workshop</dt>
              <dd>Bhadohi - Mirzapur Road, Carpet City, Uttar Pradesh, India</dd>
            </div>
            <div>
              <dt>Website</dt>
              <dd>
                <Link href="/" className="hover:underline">
                  www.knotiqrugs.com
                </Link>
              </dd>
            </div>
          </dl>

          <div className="pt-4 flex flex-wrap gap-4 items-center">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2.5 bg-[var(--panel-fg)] text-[var(--panel)] font-semibold px-6 py-3 border-2 border-[var(--panel-fg)] transition-all duration-200 hover:bg-transparent hover:text-[var(--panel-fg)]"
            >
              <span>Submit Trade Brief</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="https://wa.me/971582549695"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] text-white font-semibold px-6 py-3 border-2 border-[#25D366] transition-all duration-200 hover:bg-transparent hover:text-white"
            >
              <WhatsApp className="w-5 h-5" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Bottom woven decorative band */}
      <div className="cp-weave" aria-hidden="true" />
    </div>
  );
}
