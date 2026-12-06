import type { Metadata } from "next";
import Link from "next/link";
import { Cookie, ShieldCheck, Settings, Eye, Info, CheckCircle2, Lock, ArrowRight } from "lucide-react";
import { getCanonicalUrl } from "@/lib/seo";
import CookieSettingsButton from "@/components/consent/CookieSettingsButton";

import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface CookiesProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: CookiesProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/cookies", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "سياسة ملفات تعريف الارتباط والتحكم بالخصوصية | نوتيك راجز Knotiq Rugs" : "Cookie Policy | Transparency & Tracking Controls | Knotiq Rugs";
  const description = isAr ? "تعرف على كيفية استخدام نوتيك راجز لملفات تعريف الارتباط وتقنيات التتبع الأساسية والتحليلية وكيفية إدارة تفضيلاتك." : "Understand how Knotiq Rugs uses cookies, local storage, and tracking technologies to safeguard your experience, prevent fraud, and manage your cookie preferences.";
  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

export default function CookiePolicyPage() {
  return (
    <main className="min-h-screen bg-[#fafaf9] pt-36 pb-24 px-4 sm:px-6 lg:px-8 text-stone-900">
      <div className="max-w-4xl mx-auto">
        {/* --- Header Section --- */}
        <header className="text-center mb-16 border-b border-stone-200 pb-12">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-xs mb-6 border border-stone-200">
            <Cookie className="h-7 w-7 text-amber-800" />
          </div>
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a2b] block mb-3">
            Legal &amp; Privacy Transparency
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight mb-4">
            Cookie Policy
          </h1>
          <p className="text-stone-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            This Cookie Policy explains how Knotiq Rugs (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) uses cookies and similar
            tracking technologies when you visit our website, explore handcrafted collections, or commission bespoke rugs.
          </p>
          <div className="mt-6 inline-block bg-stone-200 text-stone-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
            Last Updated: January 2026 • Compliant with GDPR, ePrivacy Directive &amp; CCPA
          </div>
        </header>

        {/* --- Main Content --- */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 md:p-12 border border-stone-200 shadow-xs space-y-12 leading-relaxed text-stone-700">
          
          {/* 1. What Are Cookies */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <Info className="w-5 h-5 text-amber-800 shrink-0" />
              <h2 className="font-serif text-2xl font-medium text-stone-900">1. What Are Cookies?</h2>
            </div>
            <p className="text-sm sm:text-base leading-relaxed">
              Cookies are small text files placed on your computer or mobile device when you browse websites.
              They are widely utilized to make websites work efficiently, remember your shopping bag between page views,
              secure payment transactions, and provide anonymous analytical insight into how visitors interact with our catalog.
            </p>
            <p className="text-sm sm:text-base leading-relaxed">
              We also utilize related web technologies such as <code>localStorage</code> (for maintaining cookie consent and
              user session state) and secure session tokens.
            </p>
          </section>

          {/* 2. Categories of Cookies We Use */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-amber-800 shrink-0" />
              <h2 className="font-serif text-2xl font-medium text-stone-900">2. Categories of Cookies We Use</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Essential */}
              <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex items-center gap-2 font-semibold text-stone-900 text-base">
                  <Lock className="w-4 h-4 text-emerald-700" />
                  Strictly Necessary (Essential)
                </div>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Required for the store to function properly. They enable core features such as cart memory, checkout authentication,
                  CSRF security protection, and fraud prevention. You cannot opt out of these essential cookies without breaking core site functionality.
                </p>
                <div className="text-xs text-stone-500 font-mono">Status: Always Active</div>
              </div>

              {/* Functional & Preferences */}
              <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex items-center gap-2 font-semibold text-stone-900 text-base">
                  <CheckCircle2 className="w-4 h-4 text-amber-800" />
                  Preferences &amp; Functionality
                </div>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Remember your selections (such as cookie consent decisions, room visualization preferences, and currency settings)
                  so you do not have to reset them each time you browse our collections.
                </p>
                <div className="text-xs text-stone-500 font-mono">Status: Stored Locally (localStorage)</div>
              </div>

              {/* Analytics */}
              <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex items-center gap-2 font-semibold text-stone-900 text-base">
                  <Eye className="w-4 h-4 text-blue-700" />
                  Performance &amp; Analytics
                </div>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Help us understand how guests navigate Knotiq Rugs, which rug weave collections are most viewed, and diagnose page load bottlenecks.
                  Data is aggregated and IP-anonymized via Google Analytics.
                </p>
                <div className="text-xs text-stone-500 font-mono">Status: Optional (Requires Consent)</div>
              </div>

              {/* Security & Payment Gateways */}
              <div className="p-6 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                <div className="flex items-center gap-2 font-semibold text-stone-900 text-base">
                  <ShieldCheck className="w-4 h-4 text-purple-700" />
                  Payment Gateways (Stripe / Razorpay)
                </div>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Payment processors set security tokens strictly during the checkout process to detect fraudulent card usage
                  and ensure bank-grade 3D Secure verification under PCI-DSS standards.
                </p>
                <div className="text-xs text-stone-500 font-mono">Status: Active During Checkout Only</div>
              </div>
            </div>
          </section>

          {/* 3. Detailed Cookie Inventory */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-stone-900">3. Specific Cookies &amp; Storage Details</h2>
            <div className="overflow-x-auto border border-stone-200 rounded-2xl">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-stone-100 border-b border-stone-200 font-semibold text-stone-900">
                  <tr>
                    <th className="py-3 px-4">Identifier / Key</th>
                    <th className="py-3 px-4">Provider</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 text-stone-600 font-sans">
                  <tr>
                    <td className="py-3 px-4 font-mono text-stone-900">knotiq_visitor_id</td>
                    <td className="py-3 px-4">Knotiq Rugs</td>
                    <td className="py-3 px-4">Analytics (First-Party)</td>
                    <td className="py-3 px-4">12 Months (13-mo purge)</td>
                    <td className="py-3 px-4">Anonymous first-party visitor identifier generated ONLY after analytics consent. Zero raw IP persistence; deleted upon request via /data-deletion.</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono text-stone-900">knotiq_recently_viewed</td>
                    <td className="py-3 px-4">Knotiq Rugs</td>
                    <td className="py-3 px-4">Functional / Preference</td>
                    <td className="py-3 px-4">Persistent (localStorage)</td>
                    <td className="py-3 px-4">Stores up to 12 recently viewed rug IDs for personal browsing continuity. Kept in session memory only if functional storage declined.</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono text-stone-900">knotiq_consent_v1</td>
                    <td className="py-3 px-4">Knotiq Rugs</td>
                    <td className="py-3 px-4">Preference</td>
                    <td className="py-3 px-4">12 Months</td>
                    <td className="py-3 px-4">Stores your acceptance or rejection of optional telemetry cookies.</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono text-stone-900">userId / session</td>
                    <td className="py-3 px-4">Knotiq Rugs</td>
                    <td className="py-3 px-4">Essential</td>
                    <td className="py-3 px-4">Session / 30 Days</td>
                    <td className="py-3 px-4">Maintains authentication state and private customer portal access.</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono text-stone-900">cart</td>
                    <td className="py-3 px-4">Knotiq Rugs</td>
                    <td className="py-3 px-4">Essential</td>
                    <td className="py-3 px-4">Persistent</td>
                    <td className="py-3 px-4">Preserves selected rugs, custom sizes, and cart items across visits.</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono text-stone-900">_ga, _ga_*</td>
                    <td className="py-3 px-4">Google Analytics</td>
                    <td className="py-3 px-4">Analytics</td>
                    <td className="py-3 px-4">Up to 2 Years</td>
                    <td className="py-3 px-4">Collects anonymized traffic metrics to evaluate website performance.</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono text-stone-900">_clck, _clsk</td>
                    <td className="py-3 px-4">Microsoft Clarity</td>
                    <td className="py-3 px-4">Analytics &amp; Heatmaps</td>
                    <td className="py-3 px-4">1 Year / 1 Day</td>
                    <td className="py-3 px-4">Preserves anonymous user ID and session recording state for UI heatmaps and dead-click detection.</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono text-stone-900">CLID, MUID</td>
                    <td className="py-3 px-4">Microsoft</td>
                    <td className="py-3 px-4">Marketing / Telemetry</td>
                    <td className="py-3 px-4">1 Year</td>
                    <td className="py-3 px-4">Identifies unique web browsers visiting Microsoft services and syncs partner telemetry.</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono text-stone-900">_gcl_*, user_data</td>
                    <td className="py-3 px-4">Google Ads</td>
                    <td className="py-3 px-4">Marketing / Enhanced Conversions</td>
                    <td className="py-3 px-4">90 Days / Event-based</td>
                    <td className="py-3 px-4">Measures lead conversion attribution via client-side SHA-256 hashed inquiry details. Strictly disabled unless marketing consent is granted.</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-mono text-stone-900">__stripe_mid, __stripe_sid</td>
                    <td className="py-3 px-4">Stripe</td>
                    <td className="py-3 px-4">Security</td>
                    <td className="py-3 px-4">1 Year / 30 Mins</td>
                    <td className="py-3 px-4">Fraud detection, risk assessment, and secure tokenization of card payments.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. How to Manage and Disable Cookies */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium text-stone-900">4. How to Control &amp; Withdraw Consent</h2>
            <p className="text-sm sm:text-base leading-relaxed">
              You maintain full control over cookie usage at all times. Under Google Consent Mode v2, you can update your preferences or revoke consent instantly:
            </p>

            {/* Interactive Settings Card */}
            <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 my-2">
              <div className="space-y-1">
                <div className="font-semibold text-sm text-stone-900">Customize Cookie Preferences</div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Open our interactive preferences dialog to toggle analytics and marketing permissions.
                </p>
              </div>
              <CookieSettingsButton variant="primary">
                Open Cookie Settings
              </CookieSettingsButton>
            </div>

            <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base marker:text-amber-800">
              <li>
                <strong>Browser Settings:</strong> You can configure your browser to block all cookies, alert you when a cookie is being sent, or delete existing cookies. Visit your browser&apos;s &quot;Settings&quot; or &quot;Privacy&quot; section.
              </li>
              <li>
                <strong>Google Analytics Opt-Out:</strong> Google provides a browser add-on to disable analytics tracking globally at{" "}
                <a
                  href="https://tools.google.com/dlpage/gaoptout"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-800 underline hover:text-amber-900"
                >
                  tools.google.com/dlpage/gaoptout
                </a>.
              </li>
              <li>
                <strong>Global Privacy Control (GPC):</strong> We recognize and respect automated &quot;Do Not Track&quot; and Global Privacy Control signals transmitted by compliant browsers.
              </li>
            </ul>
          </section>

          {/* 5. Business Details & Questions */}
          <section className="border-t border-stone-200 pt-8 space-y-4">
            <h2 className="font-serif text-2xl font-medium text-stone-900">5. Contact Our Privacy Officer</h2>
            <p className="text-sm sm:text-base leading-relaxed">
              If you have any questions regarding this Cookie Policy or our data governance practices, please reach out directly:
            </p>
            <div className="bg-stone-50 rounded-2xl p-6 border border-stone-200 text-sm space-y-2">
              <p><strong>Entity:</strong> Knotiq Rugs</p>
              <p><strong>Atelier &amp; Manufacturing:</strong> Station Road, Bhadohi, Uttar Pradesh 221401, India</p>
              <p><strong>Global Concierge:</strong> Dubai, United Arab Emirates</p>
              <p><strong>Privacy Email:</strong> <a href="mailto:info@knotiqrugs.com" className="text-amber-800 underline">info@knotiqrugs.com</a></p>
              <p><strong>Concierge WhatsApp:</strong> +971 544829117</p>
            </div>

            <div className="pt-4 flex flex-wrap gap-4 items-center">
              <Link
                href="/privacy"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 hover:text-amber-900"
              >
                Read Full Privacy Policy <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/data-deletion"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-600 hover:text-stone-900"
              >
                Request Personal Data Deletion <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>

        </div>
      </div>
    </main>
  );
}
