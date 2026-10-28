import type { Metadata } from "next";
import Link from "next/link";
import { RotateCcw, ShieldCheck, CheckCircle2, Clock, Truck, ArrowRight, Sparkles } from "lucide-react";
import { getCanonicalUrl } from "@/lib/seo";

import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

interface RefundPolicyProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: RefundPolicyProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/refund-policy", locale);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "سياسة الإرجاع واسترداد الأموال | ضمان الشفافية الكاملة | نوتيك راجز Knotiq Rugs" : "Refund & Return Policy | 100% Transparent Guarantee | Knotiq Rugs";
  const description = isAr ? "اطلع على سياسة الاسترجاع الواضحة بدون رسوم خفية، مع فترة فحص منزلية لمدة 7 أيام وتغطية تأمينية للشحن الدولي." : "Review our crystal-clear return and refund policy. Enjoy complimentary insured delivery, zero hidden restocking fees, and our 7-day inspection guarantee on handcrafted rugs.";
  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen bg-bg pt-36 pb-24 px-4 sm:px-6 lg:px-8 text-ink selection:bg-surface-raised">
      <div className="max-w-4xl mx-auto">
        {/* --- Header --- */}
        <header className="text-center mb-16 border-b border-line pb-12">
          <div className="inline-flex items-center justify-center p-3 bg-surface rounded-xs shadow-xs mb-6 border border-line">
            <RotateCcw className="h-6 w-6 text-accent-terracotta" />
          </div>
          <span className="text-eyebrow text-accent-terracotta block mb-3">
            Atelier Inspection Guarantee
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight mb-4 text-ink">
            Refund &amp; Return Policy
          </h1>
          <p className="text-ink-muted text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-light">
            Every Knotiq rug is crafted by master weavers in Bhadohi with generational dedication. We stand behind our
            loom-direct craftsmanship with transparent terms and absolutely zero hidden fees.
          </p>
          <div className="mt-6 inline-block bg-surface border border-line text-ink-muted text-[10px] font-medium px-3 py-1 rounded-xs uppercase tracking-wider">
            Last Updated: 2026 &bull; 100% Upfront Transparent Terms
          </div>
        </header>

        {/* --- Core Guarantees Banner --- */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          <div className="p-5 rounded-xs bg-surface border border-line shadow-xs flex items-center gap-3.5">
            <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <h3 className="font-medium text-sm text-ink font-serif">Zero Hidden Fees</h3>
              <p className="text-xs text-ink-muted font-light">No surprise restocking deductions</p>
            </div>
          </div>
          <div className="p-5 rounded-xs bg-surface border border-line shadow-xs flex items-center gap-3.5">
            <Clock className="w-5 h-5 text-accent-terracotta shrink-0" />
            <div>
              <h3 className="font-medium text-sm text-ink font-serif">7-Day Inspection</h3>
              <p className="text-xs text-ink-muted font-light">Doorstep inspection window</p>
            </div>
          </div>
          <div className="p-5 rounded-xs bg-surface border border-line shadow-xs flex items-center gap-3.5">
            <Truck className="w-5 h-5 text-accent-navy shrink-0" />
            <div>
              <h3 className="font-medium text-sm text-ink font-serif">Insured Transit</h3>
              <p className="text-xs text-ink-muted font-light">100% door-to-door transit coverage</p>
            </div>
          </div>
        </div>

        {/* --- Detailed Policy Content --- */}
        <div className="bg-surface rounded-xs p-6 sm:p-10 md:p-12 border border-line shadow-xs space-y-12 leading-relaxed text-ink-muted">
          {/* 1. Return Eligibility */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-ink">1. Return Eligibility &amp; Windows</h2>
            <p className="text-sm sm:text-base leading-relaxed font-light">
              We accept return and replacement requests within <strong>7 calendar days</strong> of confirmed courier delivery for standard catalog rugs in the event of:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-accent-terracotta font-light">
              <li>Items received with verified manufacturing defects (such as structural backing flaws or unraveled binding).</li>
              <li>Items materially different from what was confirmed on your invoice (e.g., incorrect design or wrong size dispatched).</li>
              <li>Parcels damaged during transit (backed by courier delivery notation and unboxing photographs).</li>
            </ul>
            <div className="p-4 rounded-xs bg-surface-raised border border-line text-xs sm:text-sm text-ink flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                To request an inspection return, simply email <strong>concierge@knotiqrugs.com</strong> or WhatsApp <strong>+971 58 254 9695</strong> with your order number and photographs.
              </span>
            </div>
          </section>

          {/* 2. Zero Hidden Fees Guarantee */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-ink">2. Zero Hidden Fees Guarantee</h2>
            <p className="text-sm sm:text-base leading-relaxed font-light">
              Unlike conventional luxury carpet galleries, we pledge 100% upfront pricing clarity:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xs bg-bg border border-line space-y-1.5">
                <h3 className="font-medium text-sm text-ink font-serif">No Restocking Fees</h3>
                <p className="text-xs text-ink-muted font-light">We never charge a percentage fee to restock eligible returned carpets.</p>
              </div>
              <div className="p-4 rounded-xs bg-bg border border-line space-y-1.5">
                <h3 className="font-medium text-sm text-ink font-serif">Transparent Return Freight</h3>
                <p className="text-xs text-ink-muted font-light">If the return is due to atelier error or structural defect, we bear 100% of return shipping costs.</p>
              </div>
            </div>
          </section>

          {/* 3. Non-Returnable Items */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-ink">3. Custom &amp; Bespoke Commission Exclusions</h2>
            <p className="text-sm sm:text-base leading-relaxed font-light">
              The following categories cannot be returned or refunded once production or usage has commenced:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-ink-muted font-light">
              <li><strong>Bespoke / Custom-Commissioned Rugs:</strong> Carpets dyed, sized, or hand-knotted specifically to bespoke client specifications (unless verified defective upon arrival).</li>
              <li><strong>Used or Altered Goods:</strong> Rugs showing visible signs of household wear, liquid spills, pet odors, or fiber cutting.</li>
              <li><strong>Items Missing Original Loom Tags:</strong> Rugs returned without original loom authenticity tags or protective export wrappings.</li>
            </ul>
          </section>

          {/* 4. Natural Handmade Variations */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-ink">4. Natural Handmade Characteristics (Not Defects)</h2>
            <p className="text-sm sm:text-base leading-relaxed font-light">
              Every Knotiq carpet is hand-knotted or hand-tufted by master artisans using natural New Zealand wool and pure mulberry silk. The following characteristics are hallmarks of authentic craftsmanship and are not considered defects:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-ink-muted font-light">
              <li>Minor sizing variance of up to &plusmn;3% due to organic timber loom tension.</li>
              <li>Subtle organic dye abrash (natural shade variations that give vintage and oriental carpets their depth).</li>
              <li>Initial shedding of loose wool fluff during the first 2–4 vacuuming cycles.</li>
              <li>Packaging roll creases that naturally dissipate within 3–5 days of laying flat.</li>
            </ul>
          </section>

          {/* 5. Return Authorization Process */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-ink">5. Return Authorization Process</h2>
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 p-4 rounded-xs bg-bg border border-line">
                <div className="w-6 h-6 rounded-xs bg-accent-navy text-bg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                <div>
                  <h3 className="font-medium text-sm text-ink">Notify Our Concierge</h3>
                  <p className="text-xs text-ink-muted mt-0.5 font-light">Email <strong>concierge@knotiqrugs.com</strong> or WhatsApp with your Order ID and photographs.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xs bg-bg border border-line">
                <div className="w-6 h-6 rounded-xs bg-accent-navy text-bg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                <div>
                  <h3 className="font-medium text-sm text-ink">Receive Return Authorization (RMA)</h3>
                  <p className="text-xs text-ink-muted mt-0.5 font-light">Our atelier authorizes the return within 24 business hours and coordinates courier collection.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xs bg-bg border border-line">
                <div className="w-6 h-6 rounded-xs bg-accent-navy text-bg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
                <div>
                  <h3 className="font-medium text-sm text-ink">Inspection &amp; Refund Execution</h3>
                  <p className="text-xs text-ink-muted mt-0.5 font-light">Upon safe receipt at our Bhadohi atelier, our quality inspectors verify the carpet and initiate your 100% refund within 7–10 business days directly to your original payment method.</p>
                </div>
              </div>
            </div>
          </section>

          {/* 6. Physical Atelier Address */}
          <section className="border-t border-line pt-8 space-y-4">
            <h2 className="font-serif text-2xl font-medium text-ink">6. Atelier Logistics &amp; Concierge Address</h2>
            <div className="bg-bg rounded-xs p-6 border border-line text-xs sm:text-sm space-y-2 font-light">
              <p><strong className="font-medium text-ink">Atelier Logistics Address:</strong> Knotiq Rugs Logistics &amp; Loom Atelier, Station Road, Bhadohi, Uttar Pradesh 221401, India</p>
              <p><strong className="font-medium text-ink">Global Concierge Office:</strong> Dubai, United Arab Emirates</p>
              <p><strong className="font-medium text-ink">Customer Care:</strong> <a href="mailto:concierge@knotiqrugs.com" className="text-accent-terracotta underline">concierge@knotiqrugs.com</a></p>
              <p><strong className="font-medium text-ink">WhatsApp Concierge:</strong> +971 58 254 9695</p>
            </div>

            <div className="pt-4 flex flex-wrap gap-4 items-center">
              <Link
                href="/terms"
                className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-accent-terracotta hover:underline"
              >
                Terms of Service <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/craftsmanship"
                className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ink-muted hover:text-ink"
              >
                Craftsmanship Specifications <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
