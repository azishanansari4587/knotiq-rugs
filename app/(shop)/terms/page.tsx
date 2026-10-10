import { ScrollText, ShieldCheck, Truck, RotateCcw, Palette, Scale, Mail } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | Online Store Policies | Knotiq Rugs",
  description:
    "Read our comprehensive terms of service, payment processing rules, order acceptance criteria, and user agreements for the Knotiq Rugs web boutique.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/terms",
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#fafaf9] py-48 px-4 sm:px-6 lg:px-8">
      {/* --- HEADER SECTION --- */}
      <div className="max-w-4xl mx-auto text-center mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-sm mb-6 border border-stone-200">
          <ScrollText className="h-6 w-6 text-stone-600" />
        </div>
        <h1 className="text-4xl md:text-5xl font-serif text-stone-900 mb-4">
          Terms of Service
        </h1>
        <p className="text-lg text-stone-500 max-w-2xl mx-auto">
          Please read these terms carefully before using our services. They outline the rules and regulations for the use of Knotiq Rugs&apos; Website.
        </p>
        <div className="mt-6 inline-block bg-stone-200 text-stone-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
          Last Updated: January 24, 2026
        </div>
      </div>

      {/* --- MAIN CONTENT CARD --- */}
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        
        {/* Intro Note */}
        <div className="p-8 md:p-12 border-b border-stone-100 bg-stone-50/50">
          <p className="text-stone-700 leading-relaxed text-lg font-serif italic">
            &quot;By accessing this website we assume you accept these terms and conditions. Do not continue to use Knotiq Rugs if you do not agree to take all of the terms and conditions stated on this page.&quot;
          </p>
        </div>

        {/* --- SECTIONS --- */}
        <div className="p-8 md:p-12 space-y-12">

          {/* 1. Products & Colors */}
          <section className="flex gap-6">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center">
                <Palette className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-serif text-stone-900 mb-4">1. Product Accuracy & Colors</h2>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  We strive to display the colors of our rugs as accurately as possible. However, 
                  <strong> actual colors may vary</strong> due to monitor settings, lighting conditions, and the handcrafted nature of our products.
                </p>
                <p>
                  Since our rugs are handmade, slight variations in size (up to 5%), pattern, and color are characteristic of the artisanal process and are not considered defects.
                </p>
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 2. Custom Orders */}
          <section className="flex gap-6">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-serif text-stone-900 mb-4">2. Custom & Made-to-Order Items</h2>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  For <strong>Custom Rugs</strong> and Bespoke orders:
                </p>
                <ul className="list-disc pl-5 space-y-2 marker:text-stone-400">
                  <li>A non-refundable deposit of 50% is required to begin production.</li>
                  <li>Once production has started (usually within 48 hours), orders cannot be cancelled.</li>
                  <li>Custom items are <strong>final sale</strong> and cannot be returned unless there is a structural defect.</li>
                </ul>
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 3. Shipping & Delivery */}
          <section className="flex gap-6">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center">
                <Truck className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-serif text-stone-900 mb-4">3. Shipping & Delivery</h2>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  <strong>In-Stock Items:</strong> Dispatched within 3-5 business days. <br />
                  <strong>Custom Orders:</strong> Production time varies between 4-12 weeks depending on complexity.
                </p>
                <p>
                  We are not responsible for delays caused by customs clearance or unforeseen shipping carrier issues. International buyers are responsible for any customs duties or taxes.
                </p>
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 4. Returns */}
          <section className="flex gap-6">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center">
                <RotateCcw className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-serif text-stone-900 mb-4">4. Returns & Refunds</h2>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  You may return <strong>stock items</strong> within 14 days of delivery. The item must be unused, in original condition, and in original packaging.
                </p>
                <p>
                  Return shipping costs are the responsibility of the customer. A restocking fee of 10% may apply for large area rugs.
                </p>
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 5. Governing Law */}
          <section className="flex gap-6">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center">
                <Scale className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-serif text-stone-900 mb-4">5. Governing Law</h2>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  These terms shall be governed by and construed in accordance with the laws of India. Any disputes relating to these terms and conditions will be subject to the exclusive jurisdiction of the courts of Uttar Pradesh.
                </p>
              </div>
            </div>
          </section>

        </div>

        {/* --- FOOTER CTA --- */}
        <div className="bg-stone-900 p-8 md:p-12 text-center">
          <h3 className="text-white font-serif text-2xl mb-4">Still have questions?</h3>
          <p className="text-stone-400 mb-8 max-w-xl mx-auto">
            If you have any queries regarding our Terms of Service, please feel free to contact our legal team.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
                <button className="bg-white text-stone-900 px-8 py-3 rounded-md font-medium hover:bg-stone-100 transition-colors flex items-center justify-center gap-2">
                <Mail className="h-4 w-4" />
                Contact Support
                </button>
            </Link>
          </div>
        </div>
      </div>
      
      {/* Disclaimer Footer */}
      <div className="max-w-4xl mx-auto text-center mt-12 text-stone-400 text-sm">
        &copy; {new Date().getFullYear()} Knotiq Rugs. All rights reserved.
      </div>
    </div>
  );
}