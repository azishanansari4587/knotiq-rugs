import { Lock, Eye, CreditCard, Share2, Cookie, UserCheck, Mail, ShieldAlert, ArrowRight, UserX, Building2, SlidersHorizontal, Sparkles } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { getCanonicalUrl } from "@/lib/seo";
import CookieSettingsButton from "@/components/consent/CookieSettingsButton";

import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface PrivacyProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: PrivacyProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/privacy", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "سياسة الخصوصية وحماية البيانات الشخصية | نوتيك راجز Knotiq Rugs" : "Privacy Policy | GDPR, CCPA & DPDP Data Protection | Knotiq Rugs";
  const description = isAr ? "تعرف على سياسة الخصوصية الصارمة لدى نوتيك راجز، حماية البيانات وفق معايير GDPR وDPDP، وحقوق حذف السجلات." : "Review Knotiq Rugs' privacy policy detailing our strict data protection protocols, cookie management, age verification, third-party SDK audit, and data deletion rights.";
  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#fafaf9] pt-36 pb-24 px-4 sm:px-6 lg:px-8 text-stone-900">
      {/* --- HEADER SECTION --- */}
      <div className="max-w-4xl mx-auto text-center mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-xs mb-6 border border-stone-200">
          <Lock className="h-6 w-6 text-stone-700" />
        </div>
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a2b] block mb-3">
          Atelier Transparency
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-stone-900 mb-4 font-medium">
          Privacy Policy
        </h1>
        <p className="text-base text-stone-600 max-w-2xl mx-auto leading-relaxed">
          At Knotiq Rugs, our commitment to artisanal integrity extends to protecting your personal data.
          We strictly adhere to global privacy frameworks including GDPR (EU/UK), CCPA/CPRA (California), and the Digital Personal Data Protection Act (India).
        </p>
        <div className="mt-6 inline-block bg-stone-200 text-stone-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
          Last Updated: January 2026 • Verified Compliance
        </div>
      </div>

      {/* --- MAIN CONTENT CARD --- */}
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xs border border-stone-200 overflow-hidden">
        
        {/* Intro Note */}
        <div className="p-8 md:p-12 border-b border-stone-200 bg-stone-50/70">
          <p className="text-stone-800 leading-relaxed text-base sm:text-lg font-serif italic">
            &quot;We collect only what is strictly necessary to weave, customize, and deliver your carpets.
            We will never sell, rent, or trade your personal information to third parties or advertising brokers.&quot;
          </p>
        </div>

        {/* --- SECTIONS --- */}
        <div className="p-8 md:p-12 space-y-12 leading-relaxed text-stone-700">

          {/* 1. Legal Entity & Business Details */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <Building2 className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">1. Data Controller &amp; Business Details</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                The data controller responsible for your personal data on this platform is:
              </p>
              <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200 text-xs sm:text-sm space-y-1.5 text-stone-800 font-sans">
                <p><strong>Legal Entity:</strong> Knotiq Rugs</p>
                <p><strong>Atelier &amp; Manufacturing Hub:</strong> Station Road, Bhadohi, Uttar Pradesh 221401, India</p>
                <p><strong>Global Concierge Hub:</strong> Dubai, United Arab Emirates</p>
                <p><strong>Official Contact Email:</strong> <a href="mailto:info@knotiqrugs.com" className="text-amber-800 underline">info@knotiqrugs.com</a></p>
                <p><strong>Concierge WhatsApp:</strong> +971 544829117</p>
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 2. Information We Collect (Data Minimization) */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <Eye className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">2. Information We Collect (Data Minimization)</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                Under our strict principle of data minimization, we collect only the minimum required information to fulfill our contractual commitments:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-amber-800">
                <li><strong>Order &amp; Delivery Details:</strong> Full name, doorstep shipping address, and phone number (solely for courier dispatch and delivery verification).</li>
                <li><strong>Communications:</strong> Email address for dispatch tracking, order confirmations, and bespoke design approvals.</li>
                <li><strong>Customization Vision:</strong> Rug dimensions, room orientation images, and color swatches provided voluntarily through custom commissions.</li>
                <li><strong>First-Party Analytics &amp; Browsing Journey:</strong> Subject to your prior opt-in consent, an anonymous first-party identifier (<code>knotiq_visitor_id</code>), session duration, room sizing guide inputs, and acquisition channels are collected. Raw IP addresses are never retained (salted and hashed with rotating keys). Retention is strictly capped at 13 months, and data may be erased anytime via our <a href="/data-deletion" className="text-amber-800 underline font-medium">Data Deletion page</a>.</li>
                <li><strong>Account Credentials:</strong> Hashed passwords and session tokens if you register a personal trade account.</li>
              </ul>
              <p className="text-xs text-stone-500 pt-1">
                We do NOT collect biometric data, sensitive financial records, or background personal identifiers.
              </p>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 3. Age Consent & Minors Protection */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <ShieldAlert className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">3. Age Consent &amp; Protection of Minors</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                Knotiq Rugs does not knowingly collect, solicit, or market personal information from children or minors under the age of <strong>18</strong>.
              </p>
              <p className="text-sm sm:text-base leading-relaxed">
                By purchasing carpets, commissioning custom sizes, or signing up for updates, you confirm that you are at least 18 years old or are accessing our web boutique under the direct supervision of a parent or legal guardian. If we learn that we have inadvertently collected data from a child under 18, we will immediately delete that information from our records.
              </p>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 4. Payment Security & Zero Raw Data Storage */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <CreditCard className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">4. Payment Security (Zero Raw Data Storage)</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                All digital transactions are encrypted via TLS 1.3. We integrate strictly with PCI-DSS Level 1 Certified payment gateways:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base marker:text-amber-800">
                <li><strong>Stripe:</strong> For credit card payments, Apple Pay, and international checkout.</li>
                <li><strong>Razorpay:</strong> For domestic UPI, Netbanking, and Indian currency cards.</li>
              </ul>
              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-xs sm:text-sm text-emerald-900">
                <strong>Zero Financial Storage:</strong> Knotiq Rugs never sees, stores, or processes raw credit or debit card numbers on our servers. All sensitive financial authentication is handled directly by Stripe and Razorpay under bank-grade tokenization.
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* Room Preview ($2) & WhatsApp Visualization Media Policy */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <Sparkles className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">Bespoke Room Preview ($2) &amp; WhatsApp Media Policy</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                When you order our bespoke <strong>Room Preview ($2)</strong> service to visualize a carpet inside your home:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-amber-800">
                <li><strong>No Website Photo Uploads:</strong> You do NOT upload your private room photos to our web servers. Room photographs are shared directly with our interior studio over WhatsApp (protected by WhatsApp end-to-end transport encryption).</li>
                <li><strong>Strict Exclusive Purpose:</strong> Your room photograph is utilized strictly and exclusively by our interior design studio to scale and render your visualization preview.</li>
                <li><strong>Zero Marketing Reuse Without Consent:</strong> Our internal policy strictly prohibits using customer home interior photos for marketing, advertising, social media, or public portfolios unless separate, affirmative written consent is given.</li>
                <li><strong>Media Retention &amp; Deletion:</strong> Room preview media received via WhatsApp is retained for up to 30 days to facilitate follow-up size consultations and revisions, after which you may request immediate deletion by emailing <a href="mailto:info@knotiqrugs.com" className="text-amber-800 underline">info@knotiqrugs.com</a> or messaging our WhatsApp concierge desk.</li>
              </ul>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 5. Audit of Third-Party SDKs & Services */}
          <section className="flex gap-5">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <Share2 className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-3 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">5. Audit of Third-Party SDKs &amp; Service Partners</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                We share data only with audited service providers strictly required to deliver our luxury service:
              </p>
              <div className="overflow-x-auto border border-stone-200 rounded-2xl text-xs sm:text-sm">
                <table className="w-full text-left">
                  <thead className="bg-stone-100 border-b border-stone-200 font-semibold text-stone-900">
                    <tr>
                      <th className="py-2.5 px-3">Service Provider</th>
                      <th className="py-2.5 px-3">Purpose</th>
                      <th className="py-2.5 px-3">Data Processed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 text-stone-600">
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-stone-900">DHL / FedEx / BlueDart</td>
                      <td className="py-2.5 px-3">Doorstep Worldwide Delivery</td>
                      <td className="py-2.5 px-3">Name, address, contact phone</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-stone-900">Stripe &amp; Razorpay</td>
                      <td className="py-2.5 px-3">Payment processing &amp; 3D Secure</td>
                      <td className="py-2.5 px-3">Encrypted payment token, billing country</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-stone-900">Google Analytics</td>
                      <td className="py-2.5 px-3">Traffic analysis &amp; load speed</td>
                      <td className="py-2.5 px-3">Anonymized IP, browser type (opt-out available)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-stone-900">Microsoft Clarity</td>
                      <td className="py-2.5 px-3">Heatmaps, session replay &amp; behavioral insights</td>
                      <td className="py-2.5 px-3">Aggregated clicks, scroll depth (PII strictly masked, opt-in consent)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-stone-900">Google Ads &amp; Enhanced Conversions</td>
                      <td className="py-2.5 px-3">Lead attribution &amp; conversion modeling (strictly opt-in consent)</td>
                      <td className="py-2.5 px-3">Inquiry form contact details (email and phone number in irreversible SHA-256 hashed form; never transmitted if marketing consent is denied)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-stone-900">Hostinger SMTP</td>
                      <td className="py-2.5 px-3">Order confirmations &amp; dispatch notices</td>
                      <td className="py-2.5 px-3">Customer email address</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-stone-900">Cloudinary</td>
                      <td className="py-2.5 px-3">High-resolution rug photography CDN</td>
                      <td className="py-2.5 px-3">Technical image requests (no personal data)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 6. Cookie Governance, Google Consent Mode v2 & Microsoft Clarity */}
          <section className="flex gap-5" id="cookies">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <Cookie className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-4 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">6. Cookies, Google Consent Mode v2 &amp; Microsoft Clarity</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                We respect your autonomy over tracking technologies and deploy synchronized <strong>Google Consent Mode v2</strong> and <strong>Microsoft Clarity Consent v2</strong>.
                Before any analytical, behavioral, or advertising tags fire, default consent states (<code>analytics_storage</code>, <code>ad_storage</code>, <code>ad_user_data</code>, <code>ad_personalization</code>) remain strictly <strong>denied</strong> for all visitors.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="font-semibold text-stone-900">Analytics (Google Analytics 4)</div>
                  <p className="text-stone-600">
                    <strong>Purpose:</strong> Understand navigation flows, identify popular handmade rug collections, and measure page load speed.
                  </p>
                  <p className="text-stone-500 font-mono text-[11px]">
                    <strong>Retention:</strong> 14-month retention, IP redaction enabled.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="font-semibold text-stone-900">Heatmaps (Microsoft Clarity)</div>
                  <p className="text-stone-600">
                    <strong>Purpose:</strong> Aggregate heatmaps, scroll depth, and anonymous session replay to optimize mobile browsing. All form fields (email, phone, cards) are strictly masked.
                  </p>
                  <p className="text-stone-500 font-mono text-[11px]">
                    <strong>Cookies:</strong> <code>_clck</code> (1 yr), <code>_clsk</code> (session), <code>CLID</code>, <code>MUID</code>.
                  </p>
                  <a
                    href="https://privacy.microsoft.com/en-us/privacystatement"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-800 underline text-[11px] block pt-1"
                  >
                    Microsoft Privacy Statement &rarr;
                  </a>
                </div>
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                  <div className="font-semibold text-stone-900">Marketing &amp; Personalization</div>
                  <p className="text-stone-600">
                    <strong>Purpose:</strong> Measure ad campaign effectiveness and show relevant carpet recommendations.
                  </p>
                  <p className="text-stone-500 font-mono text-[11px]">
                    <strong>Retention:</strong> Controlled by ad networks, strictly opt-in only.
                  </p>
                </div>
              </div>

              {/* Google Enhanced Conversions for Leads Notice */}
              <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-600" />
                  <h3 className="font-semibold text-sm sm:text-base text-stone-900">
                    Google Enhanced Conversions for Inquiries &amp; Trade Leads
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  When you voluntarily submit an inquiry, request a bespoke carpet quote, or submit a B2B trade application on Knotiq Rugs, your contact details (email address and phone number) may be utilized to measure campaign effectiveness and lead attribution via Google Ads Enhanced Conversions:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-stone-600 marker:text-amber-800">
                  <li>
                    <strong>Client-Side Automated SHA-256 Hashing:</strong> Your email and phone are normalized and securely hashed using the irreversible SHA-256 algorithm by the Google tag directly in your browser prior to transmission. Raw, plaintext contact information is never stored or visible to Google Ads.
                  </li>
                  <li>
                    <strong>Strictly Gated by Marketing Consent:</strong> The <code>user_data</code> object is transmitted <em>only</em> if you have explicitly granted Marketing Consent (<code>ad_user_data</code> and <code>ad_storage</code>) in our Cookie Settings banner.
                  </li>
                  <li>
                    <strong>Zero Transmission on Denial:</strong> If you reject or withdraw marketing cookies, the <code>user_data</code> parameter is completely withheld and never dispatched.
                  </li>
                  <li>
                    <strong>Clarity Form Field Masking:</strong> To safeguard your privacy during website interactions, all inquiry and contact form inputs are strictly masked in Microsoft Clarity session recordings (<code>data-clarity-mask=&quot;True&quot;</code>).
                  </li>
                </ul>
              </div>

              {/* Interactive Consent Management Card */}
              <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="font-semibold text-sm text-stone-900">Manage or Withdraw Cookie Consent</div>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    You can inspect, alter, or completely revoke your cookie permissions at any time. When you reject or turn off analytics, Clarity cookies (<code>_clck</code>, <code>_clsk</code>) are immediately deleted.
                  </p>
                </div>
                <CookieSettingsButton variant="primary">
                  Cookie Settings
                </CookieSettingsButton>
              </div>

              <p className="text-xs sm:text-sm text-stone-600">
                For a complete technical inventory of all strictly necessary, functional, and security tokens (including Stripe and session cookies), review our dedicated{" "}
                <Link href="/cookies" className="text-amber-800 font-semibold underline underline-offset-2 hover:text-amber-900">
                  Cookie Policy
                </Link>.
              </p>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 7. Your Legal Rights & Data Deletion */}
          <section className="flex gap-5" id="data-deletion">
            <div className="hidden md:block">
              <div className="h-10 w-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                <UserCheck className="h-5 w-5 text-stone-600" />
              </div>
            </div>
            <div className="space-y-4 flex-1">
              <h2 className="text-2xl font-serif text-stone-900 font-medium">7. Your Privacy Rights &amp; Data Deletion (GDPR / CCPA / DPDP)</h2>
              <p className="text-sm sm:text-base leading-relaxed">
                Regardless of your geography, you enjoy comprehensive sovereignty over your personal data:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-amber-800">
                <li><strong>Right of Access &amp; Portability:</strong> Request an export copy of all personal details associated with your profile.</li>
                <li><strong>Right to Rectification:</strong> Update inaccurate address details or contact phone numbers anytime.</li>
                <li><strong>Right to Erasure (&quot;Right to be Forgotten&quot;):</strong> Request the permanent deletion of your customer account and stored records.</li>
                <li><strong>Right to Restrict or Object:</strong> Unsubscribe from marketing updates with one click.</li>
              </ul>

              <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex items-center gap-2 font-semibold text-stone-900 text-sm">
                  <UserX className="w-4 h-4 text-amber-800" />
                  How to Exercise Your Data Deletion Rights
                </div>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  To request complete deletion of your records, visit our dedicated portal at{" "}
                  <Link href="/data-deletion" className="text-amber-800 font-semibold underline hover:text-amber-900">
                    knotiqrugs.com/data-deletion
                  </Link>{" "}
                  or email <strong>info@knotiqrugs.com</strong> with the subject line <em>&quot;Data Deletion Request&quot;</em>. Requests are executed within 30 days in full compliance with GDPR Article 17.
                </p>
              </div>
            </div>
          </section>

          <hr className="border-stone-100" />

          {/* 8. Fonts and Asset Licensing */}
          <section className="space-y-3">
            <h2 className="text-2xl font-serif text-stone-900 font-medium">8. Intellectual Property &amp; Font Licensing Disclosures</h2>
            <p className="text-sm sm:text-base leading-relaxed text-stone-600">
              All digital assets on this website are properly licensed:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-stone-600 marker:text-stone-400">
              <li><strong>Typography:</strong> Google Fonts Geist Sans, Geist Mono, and Playfair Display are used under the SIL Open Font License 1.1 (OFL).</li>
              <li><strong>Iconography:</strong> Lucide Icons are used under the ISC Open Source License.</li>
              <li><strong>Photography:</strong> All rug catalogs, loom cinematography, and artisan portraits are original proprietary creative assets of Knotiq Rugs. Unauthorized reproduction is strictly prohibited.</li>
            </ul>
          </section>

        </div>

        {/* --- FOOTER CTA --- */}
        <div className="bg-stone-900 p-8 md:p-12 text-center text-white">
          <h3 className="font-serif text-2xl mb-3">Questions on Your Privacy?</h3>
          <p className="text-stone-400 text-sm mb-6 max-w-xl mx-auto leading-relaxed">
            Our data protection officers are available to assist with consent management, access requests, and privacy inquiries.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/data-deletion"
              className="bg-white text-stone-900 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-stone-100 transition-colors inline-flex items-center gap-2"
            >
              <UserX className="w-4 h-4" />
              Request Data Erasure
            </Link>
            <Link
              href="/contact"
              className="bg-stone-800 text-stone-200 border border-stone-700 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-stone-700 transition-colors inline-flex items-center gap-2"
            >
              <Mail className="w-4 h-4" />
              Contact Concierge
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