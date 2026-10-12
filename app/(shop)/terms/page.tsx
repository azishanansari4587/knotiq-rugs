import { ScrollText, ShieldCheck, Truck, RotateCcw, Palette, Scale, Mail, Building2, Ban, DollarSign, Award } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { getCanonicalUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Terms of Service | Transparent Pricing & Fair Policies | Knotiq Rugs",
  description:
    "Read our terms of service detailing our zero hidden fees policy, authentic handmade craftsmanship warranties, order terms, and dispute resolution guidelines.",
  alternates: {
    canonical: getCanonicalUrl("/terms"),
  },
  openGraph: {
    title: "Terms of Service | Knotiq Rugs",
    description: "Transparent terms, fair customer warranties, and authentic handmade carpet standards.",
    url: getCanonicalUrl("/terms"),
    type: "website",
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#fafaf9] pt-36 pb-24 px-4 sm:px-6 lg:px-8 text-stone-900">
      {/* --- HEADER SECTION --- */}
      <div className="max-w-4xl mx-auto text-center mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-xs mb-6 border border-stone-200">
          <ScrollText className="h-6 w-6 text-stone-700" />
        </div>
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a2b] block mb-3">
          Atelier Agreement
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-stone-900 mb-4 font-medium">
          Terms of Service
        </h1>
        <p className="text-base text-stone-600 max-w-2xl mx-auto leading-relaxed">
          Please review these Terms of Service carefully before utilizing our website or commissioning handcrafted rugs.
          They govern the purchase agreement between you and Knotiq Rugs.
        </p>
        <div className="mt-6 inline-block bg-stone-200 text-stone-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
          Last Updated: January 2026 • 100% Upfront Transparency
        </div>
      </div>

      {/* --- MAIN CONTENT CARD --- */}
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xs border border-stone-200 overflow-hidden">
        
        {/* Intro Note */}
        <div className="p-8 md:p-12 border-b border-stone-200 bg-stone-50/70">
          <p className="text-stone-800 leading-relaxed text-base sm:text-lg font-serif italic">
            &quot;At Knotiq Rugs, our guiding philosophy is straightforward: upfront pricing, genuine handmade artistry from Bhadohi, zero hidden fees, and unwavering respect for our patrons.&quot;
          </p>
        </div>

        {/* --- SECTIONS --- */}
        <div className="p-8 md:p-12 space-y-12 leading-relaxed text-stone-700">

          {/* 1. Entity Information & Eligibility */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <Building2 className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">1. Company Entity &amp; User Eligibility (18+ Age Requirement)</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                These terms constitute a legally binding agreement between you and <strong>Knotiq Rugs</strong>, operated from our primary weaving atelier in Bhadohi, Uttar Pradesh 221401, India, with global customer concierge offices in Dubai, United Arab Emirates.
              </p>
              <p className="text-sm sm:text-base leading-relaxed">
                <strong>Age Requirement:</strong> By accessing this web boutique or making any purchase, you represent and warrant that you are at least <strong>18 years of age</strong> (or the age of majority in your jurisdiction) and possess the legal authority to enter into this binding agreement.
              </p>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 2. Zero Hidden Fees & Upfront Pricing */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <DollarSign className="h-5 w-5 text-emerald-700" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">2. Zero Hidden Fees &amp; Transparent Pricing Guarantee</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                We categorically reject deceptive pricing practices and dark patterns:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-amber-800">
                <li><strong>No Surcharges at Checkout:</strong> The product price displayed in your cart is the definitive cost. We do not tack on unexpected processing fees or packaging surcharges at checkout.</li>
                <li><strong>Free Insured Delivery:</strong> Standard door-to-door courier delivery worldwide is 100% complimentary and fully insured by Knotiq Rugs against transit loss or damage.</li>
                <li><strong>Import Duties &amp; Taxes:</strong> Shipments are exported under authentic Indian Handcrafted Textile HS codes (5701/5702). Any applicable destination VAT/GST or local customs clearance is communicated transparently in accordance with international customs conventions.</li>
              </ul>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 3. Authentic Craftsmanship & Zero Fake Claims */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <Award className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">3. Authentic Craftsmanship &amp; Truth in Advertising</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                We make only verifiable, truthful claims about our atelier:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-amber-800">
                <li><strong>100% Handcrafted:</strong> Every rug is woven on traditional wooden upright or horizontal looms in Bhadohi, India, using premium New Zealand wool, indigenous Bikaneri wool, and natural mulberry silk.</li>
                <li><strong>No Fake Reviews or Artificial Urgency:</strong> We never generate simulated reviews, bogus stock countdown timers, or fraudulent &quot;people viewing this item&quot; alerts. Testimonials displayed represent real clients and interior design trade collaborators.</li>
                <li><strong>Ethical Loom Standards:</strong> Knotiq Rugs enforces a zero-tolerance policy against child labor. All weaving clusters comply with fair wage, safe workshop, and artisan welfare standards.</li>
              </ul>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 4. Product Descriptions & Natural Variations */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <Palette className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">4. Product Specifications &amp; Natural Variations</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                Handmade carpets possess organic character that distinguish them from machine-pressed synthetic alternatives:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-amber-800">
                <li><strong>Color Calibration:</strong> While our photography captures true colors under museum lighting, individual screen calibrations and mobile brightness settings may show minor variations.</li>
                <li><strong>Dimensional Variance:</strong> Due to natural yarn tension on the loom, hand-knotted and hand-tufted carpets may vary in finished size by up to ±3%.</li>
                <li><strong>Natural Shedding:</strong> Natural wool carpets experience minor initial fiber shedding, which stabilizes within a few vacuuming sessions.</li>
              </ul>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 5. Custom Orders & Order Cancellation */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <Ban className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">5. Order Cancellation &amp; Bespoke Commissions</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                <strong>Ready-to-Ship Rugs:</strong> May be canceled for a 100% full refund at any time prior to courier parcel dispatch (typically within 24–48 hours of order placement).
              </p>
              <p className="text-sm sm:text-base leading-relaxed">
                <strong>Bespoke / Made-to-Order Rugs:</strong> Custom commissions involve custom yarn dyeing, graphic graph rendering, and dedicated artisan loom reservation. Once yarn dyeing and knotting has commenced, custom orders cannot be canceled or refunded except in the verified event of material defects or failure to match approved CAD renderings.
              </p>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 6. Returns & Refunds */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <RotateCcw className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">6. Returns, Refunds &amp; Inspection Guarantee</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                Patrons enjoy our 7-day inspection window. We guarantee 100% replacement or refund for defective or materially mismatched shipments with zero restocking deductions. Review our complete step-by-step return procedures in our dedicated{" "}
                <Link href="/refund-policy" className="text-amber-800 font-semibold underline hover:text-amber-900">
                  Refund &amp; Return Policy
                </Link>.
              </p>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 7. Font & Asset Licensing */}
          <section className="space-y-3">
            <h2 className="text-2xl font-serif text-stone-900 font-medium">7. Intellectual Property &amp; Font Licensing Notice</h2>
            <p className="text-sm sm:text-base leading-relaxed text-stone-600">
              All materials on this website are protected under international copyright, trademark, and intellectual property conventions:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-stone-600 marker:text-stone-400">
              <li><strong>Fonts:</strong> Geist Sans and Geist Mono are licensed under the SIL Open Font License 1.1. Playfair Display is licensed under the SIL Open Font License 1.1.</li>
              <li><strong>UI Icons:</strong> Lucide Icons are licensed under the ISC License.</li>
              <li><strong>Proprietary Imagery:</strong> All product photographs, artisan workshop portraits, loom videos, and rug design patterns are original intellectual property owned by Knotiq Rugs. Scraping or re-hosting our assets without explicit written authorization is strictly prohibited.</li>
            </ul>
          </section>

          <hr className="border-stone-100" />

          {/* 8. Governing Law & Dispute Resolution */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <Scale className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">8. Governing Law &amp; Dispute Resolution</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                These terms are governed by and construed in accordance with the laws of India, without regard to conflict of law principles. In the event of any question or dispute, we encourage direct consultation with our concierge team at <strong>info@knotiqrugs.com</strong> or <strong>+971 58 254 9695</strong> to achieve an amicable, fair resolution before resorting to formal arbitration.
              </p>
            </div>
          </section>

        </div>

        {/* --- FOOTER CTA --- */}
        <div className="bg-stone-900 p-8 md:p-12 text-center text-white">
          <h3 className="font-serif text-2xl mb-3">Questions Regarding Our Terms?</h3>
          <p className="text-stone-400 text-sm mb-6 max-w-xl mx-auto leading-relaxed">
            Our atelier concierge team is pleased to clarify any aspect of our bespoke terms or orders.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/contact"
              className="bg-white text-stone-900 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-stone-100 transition-colors inline-flex items-center gap-2"
            >
              <Mail className="w-4 h-4" />
              Contact Atelier Concierge
            </Link>
            <Link
              href="/refund-policy"
              className="bg-stone-800 text-stone-200 border border-stone-700 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-stone-700 transition-colors inline-flex items-center gap-2"
            >
              Refund Policy
            </Link>
          </div>
        </div>
      </div>
      
      {/* Footer Disclaimer */}
      <div className="max-w-4xl mx-auto text-center mt-12 text-stone-400 text-xs">
        &copy; {new Date().getFullYear()} Knotiq Rugs. Registered Atelier: Bhadohi, Uttar Pradesh, India. All rights reserved.
      </div>
    </div>
  );
}