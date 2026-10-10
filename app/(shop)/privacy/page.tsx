import { Lock, Eye, CreditCard, Share2, Cookie, UserCheck, Mail } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Data Protection Rights | Knotiq Rugs",
  description:
    "Review the Knotiq Rugs privacy policy detailing our strict data protection protocols, cookie management, user rights, and secure checkout practices.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#fafaf9] py-48 px-4 sm:px-6 lg:px-8">
      {/* --- HEADER SECTION --- */}
      <div className="max-w-4xl mx-auto text-center mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-sm mb-6 border border-stone-200">
          <Lock className="h-6 w-6 text-stone-600" />
        </div>
        <h1 className="text-4xl md:text-5xl font-serif text-stone-900 mb-4">
          Privacy Policy
        </h1>
        <p className="text-lg text-stone-500 max-w-2xl mx-auto">
          We respect your privacy and are committed to protecting the personal information you share with us.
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
            &quot;Your trust is the foundation of our business. At Knotiq Rugs, we ensure that your personal details are used strictly for order fulfillment and improving your experience—never for selling to third parties.&quot;
          </p>
        </div>

        {/* --- SECTIONS --- */}
        <div className="p-8 md:p-12 space-y-12">

          {/* 1. Information We Collect */}
          <section className="flex gap-6">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center">
                <Eye className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-serif text-stone-900 mb-4">1. Information We Collect</h2>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  When you visit our store or make a purchase, we collect specific information to facilitate your order:
                </p>
                <ul className="list-disc pl-5 space-y-2 marker:text-stone-400">
                  <li><strong>Personal Details:</strong> Name, shipping address, and phone number (required for delivery coordination).</li>
                  <li><strong>Contact Info:</strong> Email address for order confirmations and catalogue requests.</li>
                  <li><strong>Design Preferences:</strong> Information regarding custom rug dimensions and color choices provided during inquiries.</li>
                </ul>
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 2. Payment Security */}
          <section className="flex gap-6">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center">
                <CreditCard className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-serif text-stone-900 mb-4">2. Payment Security</h2>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  We prioritize your financial security. All transactions are processed through secure, encrypted gateways (such as Stripe or Razorpay).
                </p>
                <div className="bg-green-50 border border-green-100 p-4 rounded-md text-sm text-green-800">
                  <strong>Note:</strong> We do not store or have access to your raw credit/debit card numbers. Your payment data is handled directly by the banking partners using SSL encryption.
                </div>
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 3. Third-Party Sharing */}
          <section className="flex gap-6">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center">
                <Share2 className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-serif text-stone-900 mb-4">3. How We Share Data</h2>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  We do <strong>not</strong> sell, trade, or rent your personal identification information to others. We only share data with trusted partners essential for your order:
                </p>
                <ul className="list-disc pl-5 space-y-2 marker:text-stone-400">
                  <li><strong>Logistics Partners:</strong> (e.g., FedEx, DHL, BlueDart) to deliver your heavy/bulky rug packages safely.</li>
                  <li><strong>Payment Processors:</strong> To verify transactions and prevent fraud.</li>
                </ul>
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 4. Cookies & Analytics */}
          <section className="flex gap-6">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center">
                <Cookie className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-serif text-stone-900 mb-4">4. Cookies & Analytics</h2>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  Our website uses cookies to enhance your browsing experience, such as keeping items in your cart and remembering your login status.
                </p>
                <p>
                  We may also use analytics tools (like Google Analytics) to understand how customers interact with our site to improve our catalogue and product layouts. This data is anonymized.
                </p>
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 5. Your Rights */}
          <section className="flex gap-6">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center">
                <UserCheck className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div>
              <h2 className="text-2xl font-serif text-stone-900 mb-4">5. Your Rights</h2>
              <div className="space-y-4 text-stone-600 leading-relaxed">
                <p>
                  You have the right to request access to the personal data we hold about you. You may also request corrections or deletion of your data from our servers at any time by contacting our support team.
                </p>
              </div>
            </div>
          </section>

        </div>

        {/* --- FOOTER CTA --- */}
        <div className="bg-stone-900 p-8 md:p-12 text-center">
          <h3 className="text-white font-serif text-2xl mb-4">Privacy Concerns?</h3>
          <p className="text-stone-400 mb-8 max-w-xl mx-auto">
            If you have any questions about how we handle your data, please reach out to our Data Protection Officer.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
                <button className="bg-white text-stone-900 px-8 py-3 rounded-md font-medium hover:bg-stone-100 transition-colors flex items-center justify-center gap-2">
                <Mail className="h-4 w-4" />
                Contact Privacy Team
                </button>
            </Link>
          </div>
        </div>
      </div>
      
      {/* Footer Disclaimer */}
      <div className="max-w-4xl mx-auto text-center mt-12 text-stone-400 text-sm">
        &copy; {new Date().getFullYear()} Knotiq Rugs. All rights reserved.
      </div>
    </div>
  );
}