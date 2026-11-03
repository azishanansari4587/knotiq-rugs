import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, UserCheck, MessageCircle, Mail } from "lucide-react";
import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";
import { siteConfig } from "@/lib/siteConfig";

interface FounderPageProps {
  params: Promise<{ locale?: string }>;
}

/**
 * Draft page for Founder Bio.
 * Kept NOINDEX, NOFOLLOW pending confirmed owner bio, photo, and profile details.
 */
export async function generateMetadata({ params }: FounderPageProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/about/founder", locale);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "مؤسس نوتيك راجز | الرؤية والتراث الحرفي | Knotiq Rugs"
    : "About the Founder | Vision & Craft Heritage | Knotiq Rugs";

  const description = isAr
    ? "نبذة عن مؤسس نوتيك راجز ورؤيته لتطوير صناعة السجاد اليدوي الفاخر بأنوال بهادوهي."
    : "The story and vision of the founder behind Knotiq Rugs, bridging generational Indian handcraft with international luxury interiors.";

  return {
    title,
    description,
    robots: { index: false, follow: false },
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      ...ogLocales,
    },
  };
}

export default async function FounderPage() {
  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    "Hello Knotiq Rugs, I would like to inquire about your atelier leadership."
  )}`;

  return (
    <div className="bg-[#FAF7F2] text-[#1F1B16] min-h-screen pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Back */}
        <div className="mb-8">
          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#8A5A2B] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to About Atelier</span>
          </Link>
        </div>

        {/* Header Hero */}
        <header className="border-b border-[#E6DFD6] pb-10 mb-12">
          <span className="text-xs font-mono uppercase tracking-widest text-[#8A5A2B] block mb-2">
            Leadership &amp; Provenance
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight mb-4">
            Founder &amp; Atelier Leadership
          </h1>
          <p className="text-stone-600 text-base sm:text-lg max-w-2xl font-light leading-relaxed">
            Leading an authentic revival of Indian loom weaving from Bhadohi to global architectural residences.
          </p>
        </header>

        {/* Founder Bio Card */}
        <div className="bg-white border border-[#E6DFD6] rounded-2xl p-8 sm:p-12 shadow-xs space-y-8">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pb-8 border-b border-stone-100">
            <div className="w-24 h-24 rounded-full bg-stone-100 border-2 border-stone-200 flex items-center justify-center text-stone-400 shrink-0">
              <UserCheck className="w-10 h-10" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-medium text-stone-900">
                [TODO_CONFIRM: founder name]
              </h2>
              <p className="text-xs font-mono uppercase tracking-wider text-stone-500 mt-1">
                Founder &amp; Principal &bull; Knotiq Rugs
              </p>
              <p className="text-xs text-stone-400 mt-0.5">
                Bhadohi, Uttar Pradesh &bull; Dubai, UAE
              </p>
            </div>
          </div>

          {/* Narrative Content */}
          <div className="space-y-4 text-sm sm:text-base text-stone-700 leading-relaxed font-light">
            <p>
              [TODO_CONFIRM: founder bio narrative — Describe founder background, family connection to Bhadohi looms, vision for Knotiq Rugs, and ethical artisan commitments.]
            </p>
            <p className="p-4 bg-stone-50 rounded-xl border border-stone-200 text-xs font-mono text-stone-500">
              Note: This biography profile remains in draft status with noindex directives until the business owner confirms official biography text, professional portrait, and verified LinkedIn credentials.
            </p>
          </div>

          {/* Official Verification Details Block */}
          <div className="pt-6 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-xs font-mono text-stone-400 block mb-1">Direct Contact</span>
              <a
                href="mailto:info@knotiqrugs.com"
                className="text-sm font-medium text-stone-900 hover:underline flex items-center gap-2"
              >
                <Mail className="w-4 h-4 text-stone-500" />
                <span>info@knotiqrugs.com</span>
              </a>
            </div>

            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200">
              <span className="text-xs font-mono text-stone-400 block mb-1">Professional Profile</span>
              <span className="text-xs text-stone-600">
                [TODO_CONFIRM: verified founder LinkedIn profile URL]
              </span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row gap-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#25D366] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#20ba5a] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Connect with Atelier Desk</span>
            </a>

            <Link
              href="/company-profile"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
            >
              <span>View Corporate Profile</span>
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}
