import { ScrollText, Building2, Ban, DollarSign, Award, Palette, RotateCcw, Scale, Mail } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { getCanonicalUrl } from "@/lib/seo";

import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface TermsProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: TermsProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/terms", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "شروط الخدمة والاتفاقية القانونية | نوتيك راجز Knotiq Rugs" : "Terms of Service | Transparent Pricing & Fair Policies | Knotiq Rugs";
  const description = isAr ? "اطلع على شروط الخدمة وسياسة الشفافية الكاملة بدون رسوم خفية، وضمانات الحياكة اليدوية الأصيلة من نوتيك راجز." : "Read our terms of service detailing our zero hidden fees policy, authentic handmade craftsmanship warranties, order terms, and dispute resolution guidelines.";
  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-bg pt-36 pb-24 px-4 sm:px-6 lg:px-8 text-ink selection:bg-surface-raised">
      {/* --- HEADER SECTION --- */}
      <div className="max-w-4xl mx-auto text-center mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-surface rounded-xs shadow-xs mb-6 border border-line">
          <ScrollText className="h-6 w-6 text-accent-terracotta" />
        </div>
        <span className="text-eyebrow text-accent-terracotta block mb-3">
          Atelier Agreement
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-ink mb-4 font-medium tracking-tight">
          Terms of Service
        </h1>
        <p className="text-base text-ink-muted max-w-2xl mx-auto leading-relaxed font-light">
          Please review these Terms of Service carefully before utilizing our boutique or commissioning handcrafted rugs.
          They govern the purchase and bespoke agreement between you and Knotiq Rugs.
        </p>
        <div className="mt-6 inline-block bg-surface border border-line text-ink-muted text-[10px] font-medium px-3 py-1 rounded-xs uppercase tracking-wider">
          Last Updated: 2026 &bull; 100% Upfront Transparency
        </div>
      </div>

      {/* --- MAIN CONTENT CARD --- */}
      <div className="max-w-4xl mx-auto bg-surface rounded-xs shadow-xs border border-line overflow-hidden">
        {/* Intro Note */}
        <div className="p-8 md:p-12 border-b border-line bg-surface-raised/40">
          <p className="text-ink leading-relaxed text-base sm:text-lg font-serif italic font-light">
            &ldquo;At Knotiq Rugs, our guiding philosophy is straightforward: upfront pricing, genuine handmade artistry from Bhadohi, zero hidden fees, and unwavering respect for our patrons.&rdquo;
          </p>
        </div>

        {/* --- SECTIONS --- */}
        <div className="p-8 md:p-12 space-y-12 leading-relaxed text-ink-muted">
          {/* 1. Entity Information & Eligibility */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0">
                <Building2 className="h-5 w-5 text-accent-navy" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-ink font-medium">1. Company Entity &amp; User Eligibility (18+ Age Requirement)</h2>
              <p className="text-sm sm:text-base leading-relaxed font-light">
                These terms constitute a legally binding agreement between you and <strong>Knotiq Rugs</strong>, operated from our primary weaving atelier in Bhadohi, Uttar Pradesh 221401, India, with global customer concierge coordination in Dubai, United Arab Emirates.
              </p>
              <p className="text-sm sm:text-base leading-relaxed font-light">
                <strong>Age Requirement:</strong> By accessing this web boutique or making any purchase, you represent and warrant that you are at least <strong>18 years of age</strong> (or the age of majority in your jurisdiction) and possess the legal authority to enter into this binding agreement.
              </p>
            </div>
          </section>

          <hr className="border-line" />

          {/* 2. Zero Hidden Fees & Upfront Pricing */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0">
                <DollarSign className="h-5 w-5 text-emerald-700" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-ink font-medium">2. Zero Hidden Fees &amp; Transparent Pricing Guarantee</h2>
              <p className="text-sm sm:text-base leading-relaxed font-light">
                We categorically reject deceptive pricing practices and dark patterns:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-accent-terracotta font-light">
                <li><strong>No Surcharges at Checkout:</strong> The product price displayed in your quotation or cart is the definitive cost. We do not add unexpected processing fees or packaging surcharges.</li>
                <li><strong>Free Insured Delivery:</strong> Standard door-to-door courier delivery worldwide is 100% complimentary and fully insured by Knotiq Rugs against transit loss or damage.</li>
                <li><strong>Import Duties &amp; Taxes:</strong> Shipments are exported under authentic Indian Handcrafted Textile HS codes (5701/5702). Any applicable destination VAT/GST or local customs clearance is communicated transparently in accordance with international customs conventions.</li>
              </ul>
            </div>
          </section>

          <hr className="border-line" />

          {/* 3. Authentic Craftsmanship & Zero Fake Claims */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0">
                <Award className="h-5 w-5 text-accent-terracotta" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-ink font-medium">3. Authentic Craftsmanship &amp; Truth in Advertising</h2>
              <p className="text-sm sm:text-base leading-relaxed font-light">
                We make only verifiable, truthful claims about our atelier:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-accent-terracotta font-light">
                <li><strong>100% Handcrafted:</strong> Every rug is woven on traditional upright or horizontal timber looms in Bhadohi, India, using premium New Zealand wool, indigenous Bikaneri wool, and natural mulberry silk.</li>
                <li><strong>No Artificial Urgency:</strong> We never generate simulated reviews, bogus stock countdown timers, or fraudulent &ldquo;viewing this item&rdquo; notifications. Testimonials displayed represent real residential patrons and interior design collaborators.</li>
                <li><strong>Ethical Loom Standards:</strong> Knotiq Rugs enforces a zero-tolerance policy against child labor. All weaving clusters comply with fair wage, safe workshop, and artisan welfare standards.</li>
              </ul>
            </div>
          </section>

          <hr className="border-line" />

          {/* 4. Product Descriptions & Natural Variations */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0">
                <Palette className="h-5 w-5 text-accent-navy" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-ink font-medium">4. Product Specifications &amp; Natural Variations</h2>
              <p className="text-sm sm:text-base leading-relaxed font-light">
                Handmade carpets possess organic character that distinguish them from machine-pressed synthetic floor coverings:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-accent-terracotta font-light">
                <li><strong>Color Calibration:</strong> While our photography captures true colors under museum lighting, individual screen calibrations and mobile brightness settings may display minor tone variations.</li>
                <li><strong>Dimensional Variance:</strong> Due to natural yarn tension on timber looms, hand-knotted and hand-tufted carpets may vary in finished size by up to &plusmn;3%.</li>
                <li><strong>Natural Shedding:</strong> Natural wool carpets experience minor initial fiber shedding, which stabilizes within a few vacuuming sessions.</li>
              </ul>
            </div>
          </section>

          <hr className="border-line" />

          {/* 5. Custom Orders & Order Cancellation */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0">
                <Ban className="h-5 w-5 text-accent-terracotta" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-ink font-medium">5. Order Cancellation &amp; Bespoke Commissions</h2>
              <p className="text-sm sm:text-base leading-relaxed font-light">
                <strong>Ready-to-Ship Standard Rugs:</strong> May be canceled for a 100% full refund at any time prior to courier parcel dispatch (typically within 24–48 hours of order placement).
              </p>
              <p className="text-sm sm:text-base leading-relaxed font-light">
                <strong>Bespoke / Made-to-Order Rugs:</strong> Custom commissions involve individual yarn pot-dyeing, graph rendering, and dedicated artisan loom reservation. Once yarn dyeing and knotting has commenced, custom orders cannot be canceled or refunded except in the verified event of material structural defects.
              </p>
            </div>
          </section>

          <hr className="border-line" />

          {/* 6. Returns & Refunds */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0">
                <RotateCcw className="h-5 w-5 text-accent-navy" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-ink font-medium">6. Returns, Refunds &amp; Inspection Guarantee</h2>
              <p className="text-sm sm:text-base leading-relaxed font-light">
                Patrons enjoy our 7-day doorstep inspection window. We guarantee 100% replacement or refund for defective or materially mismatched shipments with zero restocking deductions. Review our complete step-by-step return procedures in our dedicated{" "}
                <Link href="/refund-policy" className="text-accent-terracotta font-medium underline hover:text-ink">
                  Refund &amp; Return Policy
                </Link>.
              </p>
            </div>
          </section>

          <hr className="border-line" />

          {/* 7. Font & Asset Licensing */}
          <section className="space-y-3">
            <h2 className="text-2xl font-serif text-ink font-medium">7. Intellectual Property &amp; Asset Licensing Notice</h2>
            <p className="text-sm sm:text-base leading-relaxed font-light">
              All materials on this website are protected under international copyright, trademark, and intellectual property conventions:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm marker:text-ink-muted font-light">
              <li><strong>Typography:</strong> Google Fonts Playfair Display and Inter are licensed under the SIL Open Font License 1.1.</li>
              <li><strong>UI Icons:</strong> Lucide Icons are licensed under the ISC License.</li>
              <li><strong>Proprietary Imagery:</strong> All product photographs, artisan workshop portraits, loom videos, and rug design patterns are original intellectual property owned by Knotiq Rugs. Scraping or re-hosting our assets without explicit written authorization is strictly prohibited.</li>
            </ul>
          </section>

          <hr className="border-line" />

          {/* 8. Governing Law & Dispute Resolution */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-xs bg-bg border border-line flex items-center justify-center shrink-0">
                <Scale className="h-5 w-5 text-accent-navy" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-ink font-medium">8. Governing Law &amp; Dispute Resolution</h2>
              <p className="text-sm sm:text-base leading-relaxed font-light">
                These terms are governed by and construed in accordance with the laws of India, without regard to conflict of law principles. In the event of any inquiry or dispute, we encourage direct consultation with our concierge team at <strong>info@knotiqrugs.com</strong> or <strong>+971 544829117</strong> to achieve an amicable, fair resolution before resorting to formal arbitration.
              </p>
            </div>
          </section>
        </div>

        {/* --- FOOTER CTA --- */}
        <div className="bg-accent-navy p-8 md:p-12 text-center text-bg border-t border-line">
          <h3 className="font-serif text-2xl mb-3 font-medium">Questions Regarding Our Terms?</h3>
          <p className="text-bg/80 text-xs sm:text-sm mb-6 max-w-xl mx-auto leading-relaxed font-light">
            Our atelier concierge team is pleased to clarify any aspect of our bespoke terms or orders.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/contact"
              className="bg-bg text-ink px-6 py-2.5 rounded-xs text-xs font-medium uppercase tracking-wider hover:bg-surface transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Mail className="w-4 h-4 text-accent-terracotta" />
              Contact Atelier Concierge
            </Link>
            <Link
              href="/refund-policy"
              className="bg-transparent text-bg border border-bg/40 px-6 py-2.5 rounded-xs text-xs font-medium uppercase tracking-wider hover:bg-bg/10 transition-colors inline-flex items-center gap-2"
            >
              Refund Policy
            </Link>
          </div>
        </div>
      </div>

      {/* Footer Disclaimer */}
      <div className="max-w-4xl mx-auto text-center mt-12 text-ink-muted text-xs font-light">
        &copy; {new Date().getFullYear()} Knotiq Rugs. Registered Loom Atelier: Bhadohi, Uttar Pradesh, India. All rights reserved.
      </div>
    </div>
  );
}