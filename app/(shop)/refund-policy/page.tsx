import type { Metadata } from "next";
import Link from "next/link";
import { RotateCcw, ShieldCheck, CheckCircle2, AlertCircle, Clock, Truck, ArrowRight, Mail } from "lucide-react";
import { getCanonicalUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Refund & Return Policy | 100% Transparent Guarantee | Knotiq Rugs",
  description:
    "Review our crystal-clear return and refund policy. Enjoy complimentary insured delivery, zero hidden restocking fees, and our 7-day inspection guarantee on handcrafted rugs.",
  alternates: {
    canonical: getCanonicalUrl("/refund-policy"),
  },
  openGraph: {
    title: "Refund & Return Policy | Knotiq Rugs",
    description: "Fair, transparent refund policies with zero hidden fees for artisan handcrafted rugs.",
    url: getCanonicalUrl("/refund-policy"),
    type: "website",
  },
};

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen bg-[#fafaf9] pt-36 pb-24 px-4 sm:px-6 lg:px-8 text-stone-900">
      <div className="max-w-4xl mx-auto">
        {/* --- Header --- */}
        <header className="text-center mb-16 border-b border-stone-200 pb-12">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-xs mb-6 border border-stone-200">
            <RotateCcw className="h-7 w-7 text-amber-800" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a2b] block mb-3">
            Atelier Guarantee
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight mb-4">
            Refund &amp; Return Policy
          </h1>
          <p className="text-stone-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Every Knotiq rug is crafted by master weavers with generational passion. We stand behind our
            loom-direct craftsmanship with transparent terms and absolutely zero hidden fees.
          </p>
          <div className="mt-6 inline-block bg-stone-200 text-stone-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
            Last Updated: January 2026 • 100% Transparent Terms
          </div>
        </header>

        {/* --- Core Guarantees Banner --- */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-center gap-3.5">
            <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0" />
            <div>
              <h3 className="font-semibold text-sm text-stone-900">Zero Hidden Fees</h3>
              <p className="text-xs text-stone-500">No surprise restocking deductions</p>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-center gap-3.5">
            <Clock className="w-6 h-6 text-amber-800 shrink-0" />
            <div>
              <h3 className="font-semibold text-sm text-stone-900">7-Day Inspection</h3>
              <p className="text-xs text-stone-500">Full doorstep delivery trial window</p>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-center gap-3.5">
            <Truck className="w-6 h-6 text-blue-700 shrink-0" />
            <div>
              <h3 className="font-semibold text-sm text-stone-900">Insured Transit</h3>
              <p className="text-xs text-stone-500">100% door-to-door transit coverage</p>
            </div>
          </div>
        </div>

        {/* --- Detailed Policy Content --- */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 md:p-12 border border-stone-200 shadow-xs space-y-12 leading-relaxed text-stone-700">
          
          {/* 1. Return Eligibility */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-stone-900">1. Return Eligibility &amp; Windows</h2>
            <p className="text-sm sm:text-base leading-relaxed">
              We accept return and replacement requests within <strong>7 calendar days</strong> of confirmed courier delivery for:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-amber-800">
              <li>Items received with genuine manufacturing defects (such as structural backing flaws or unraveled binding).</li>
              <li>Items materially different from what was confirmed on your invoice (e.g., incorrect design or wrong size dispatched).</li>
              <li>Parcels damaged during transit (backed by courier delivery notation and unboxing photographs).</li>
            </ul>
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
              <span>
                To request a return, simply email <strong>info@knotiqrugs.com</strong> or WhatsApp <strong>+971 58 254 9695</strong> with your order number, clear photographs, and a brief description.
              </span>
            </div>
          </section>

          {/* 2. Zero Hidden Fees Guarantee */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-stone-900">2. Our Zero Hidden Fees Guarantee</h2>
            <p className="text-sm sm:text-base leading-relaxed">
              Unlike traditional carpet retailers, we pledge 100% upfront pricing clarity:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                <h3 className="font-semibold text-sm text-stone-900">No Restocking Fees</h3>
                <p className="text-xs text-stone-600">We never charge a percentage fee to restock eligible returned carpets.</p>
              </div>
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                <h3 className="font-semibold text-sm text-stone-900">Transparent Transit</h3>
                <p className="text-xs text-stone-600">If the return is due to our error or a defect, we bear 100% of return shipping costs.</p>
              </div>
            </div>
          </section>

          {/* 3. Non-Returnable Items */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-stone-900">3. Non-Returnable &amp; Custom Exclusions</h2>
            <p className="text-sm sm:text-base leading-relaxed">
              The following categories cannot be returned or refunded once production or usage has commenced:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-stone-400">
              <li><strong>Bespoke / Custom-Commissioned Rugs:</strong> Carpets dyed, sized, or hand-knotted specifically to bespoke client specifications (unless defective).</li>
              <li><strong>Used or Altered Goods:</strong> Rugs showing visible signs of household wear, liquid spills, pet odors, or fiber cutting.</li>
              <li><strong>Items Missing Original Tags:</strong> Rugs returned without original loom authenticity tags or protective export wrappings.</li>
            </ul>
          </section>

          {/* 4. Natural Handmade Variations */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-stone-900">4. Natural Handmade Variations (Not Defects)</h2>
            <p className="text-sm sm:text-base leading-relaxed">
              Every Knotiq carpet is hand-knotted or hand-tufted by rural Indian artisans using natural wool and pure mulberry silk. The following characteristics are hallmarks of authentic craftsmanship and are not considered defects:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-stone-400">
              <li>Minor sizing variance of up to ±3% due to organic loom tension.</li>
              <li>Subtle organic dye abrash (natural shade variations that give vintage and oriental carpets their depth).</li>
              <li>Initial shedding of loose wool fluff during the first 2–4 vacuuming cycles.</li>
              <li>Packaging roll creases that naturally dissipate within 3–5 days of laying flat.</li>
            </ul>
          </section>

          {/* 5. Step-by-Step Return Process */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-stone-900">5. How to Initiate a Return (Step-by-Step)</h2>
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200">
                <div className="w-6 h-6 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                <div>
                  <h3 className="font-semibold text-sm text-stone-900">Notify Our Concierge</h3>
                  <p className="text-xs text-stone-600 mt-0.5">Email <strong>info@knotiqrugs.com</strong> or message on WhatsApp with your Order ID and photos.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200">
                <div className="w-6 h-6 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                <div>
                  <h3 className="font-semibold text-sm text-stone-900">Receive RMA &amp; Return Label</h3>
                  <p className="text-xs text-stone-600 mt-0.5">Our atelier authorizes the return within 24 business hours and issues a Return Authorization Number.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200">
                <div className="w-6 h-6 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
                <div>
                  <h3 className="font-semibold text-sm text-stone-900">Inspection &amp; Refund Execution</h3>
                  <p className="text-xs text-stone-600 mt-0.5">Upon safe receipt at our Bhadohi atelier, our quality inspectors verify the carpet and initiate your 100% refund within 7–10 business days directly to your original payment method.</p>
                </div>
              </div>
            </div>
          </section>

          {/* 6. Return Delivery Address & Business Details */}
          <section className="border-t border-stone-200 pt-8 space-y-4">
            <h2 className="font-serif text-2xl font-medium text-stone-900">6. Physical Atelier Address &amp; Support</h2>
            <div className="bg-stone-50 rounded-2xl p-6 border border-stone-200 text-sm space-y-2">
              <p><strong>Registered Atelier Name:</strong> Knotiq Rugs</p>
              <p><strong>Return Dispatch Address:</strong> Knotiq Rugs Logistics &amp; Loom Atelier, Station Road, Bhadohi, Uttar Pradesh 221401, India</p>
              <p><strong>Customer Care Concierge:</strong> <a href="mailto:info@knotiqrugs.com" className="text-amber-800 underline">info@knotiqrugs.com</a></p>
              <p><strong>Concierge WhatsApp:</strong> +971 58 254 9695</p>
              <p><strong>Operating Hours:</strong> Monday – Saturday, 9:00 AM – 7:00 PM IST</p>
            </div>

            <div className="pt-4 flex flex-wrap gap-4 items-center">
              <Link
                href="/shipping"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 hover:text-amber-900"
              >
                View Worldwide Shipping Policy <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/terms"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-600 hover:text-stone-900"
              >
                Terms of Service <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
