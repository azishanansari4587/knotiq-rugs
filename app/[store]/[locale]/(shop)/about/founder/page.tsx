import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, MessageCircle, Mail } from "lucide-react";
import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";
import { siteConfig } from "@/lib/siteConfig";

interface FounderPageProps {
  params: Promise<{ store?: string; locale?: string }>;
}

/**
 * Official Founder & Atelier Leadership Page.
 * Verified founder profile, credentials, and craft heritage narrative.
 */
export async function generateMetadata({ params }: FounderPageProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/about/founder", locale, store);
  const ogLocales = getOpenGraphLocales(locale);

  const title = isAr
    ? "مؤسس نوتيك راجز | الرؤية والتراث الحرفي | Knotiq Rugs"
    : "About the Founder | Vision & Craft Heritage | Knotiq Rugs";

  const description = isAr
    ? "نبذة عن مؤسس نوتيك راجز ورؤيته لتطوير صناعة السجاد اليدوي الفاخر بأنوال بهادوهي."
    : "The story and vision of the founder behind Knotiq Rugs, bridging generational Indian handcraft with international luxury interiors.";

  const imageUrl = `${siteConfig.url}/images/founder.jpg`;

  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: {
      canonical: alternates.canonical,
      languages: alternates.languages,
    },
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800,
          alt: "Mohammad Zishan Ansari, Founder & Principal of Knotiq Rugs",
        },
      ],
      ...ogLocales,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function FounderPage() {
  const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsappNumber}?text=${encodeURIComponent(
    "Hello Knotiq Rugs, I would like to inquire about your atelier leadership."
  )}`;

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Mohammad Zishan Ansari",
    jobTitle: "Founder & Principal",
    worksFor: {
      "@type": "Organization",
      name: "Knotiq Rugs",
      url: siteConfig.url,
    },
    image: `${siteConfig.url}/images/founder.jpg`,
    sameAs: ["https://www.linkedin.com/in/mohammad-zishan-ansari-2a1019215/"],
    nationality: "Indian",
    knowsAbout: [
      "Handmade Rugs",
      "Carpet Weaving Traditions",
      "Bhadohi Loom Craftsmanship",
      "Luxury Textile Export",
    ],
  };

  return (
    <div className="bg-[#FAF7F2] text-[#1F1B16] min-h-screen pt-28 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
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
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-[#E6DFD6] shadow-sm shrink-0 bg-stone-100">
              <Image
                src="/images/founder.jpg"
                alt="Mohammad Zishan Ansari, Founder & Principal of Knotiq Rugs"
                fill
                priority
                sizes="(max-width: 640px) 96px, 112px"
                className="object-cover object-top"
              />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-medium text-stone-900">
                Zishan Ansari
              </h2>
              <p className="text-xs font-mono uppercase tracking-wider text-stone-500 mt-1">
                Founder &amp; Principal &bull; Knotiq Rugs
              </p>
              <p className="text-xs text-stone-400 mt-0.5">
                Bhadohi, Uttar Pradesh &bull; Ajman, UAE
              </p>
            </div>
          </div>

          {/* Narrative Content */}
          <div className="space-y-4 text-sm sm:text-base text-stone-700 leading-relaxed font-light">
            <h2 className="font-serif text-2xl font-medium text-stone-900">The Hands Behind Knotiq Rugs</h2>
            <p>
              In Bhadohi, where the rhythm of wooden looms has echoed through generations, a single loom was set up in 2005 with a simple belief in honest craft. That workshop, started by Zishan Ansari’s father, became the foundation of everything Knotiq Rugs is today.
            </p>
            <p>
              Growing up within that world, Zishan inherited more than a business. He inherited a deep respect for the weaver’s hand. Carrying the family legacy forward, he founded Knotiq Rugs with a clear vision: to lift Indian weaving out of anonymous commodity trade and present it as architectural art.
            </p>
            <p>
              Today, Knotiq is a guild of more than 150 vertical and pit looms, sustaining over 450 master knotters, yarn spinners and natural-dye artisans. Centuries-old hand-knotting and hand-tufting traditions meet contemporary minimalist geometry, resulting in bespoke floorcoverings for private residences, boutique hotels and design studios across the GCC, Europe and North America.
            </p>

            <p>
              From our production ateliers in Bhadohi and our international trade desk in the United Arab Emirates, every commission is developed in close collaboration with designers and clients, with transparency from first sketch to final knot.
            </p>

            <p>
              Our principles are how we work, not just what we say. We champion fair artisan compensation and uphold child-labor-free production, backed by GoodWeave, CEPC, EPCH and OEKO-TEX certifications.
            </p>

            <blockquote className="p-5 bg-stone-50 rounded-xl border border-stone-200 text-sm font-serif italic text-stone-800 my-4">
              &ldquo;A truly fine handmade rug is never manufactured; it is woven one breath and one knot at a time. Our responsibility is to honor the hands that weave it, while creating timeless heirlooms that anchor the world&apos;s most beautiful spaces.&rdquo;
              <footer className="mt-2 text-xs font-mono uppercase tracking-wider text-stone-500 not-italic">
                &mdash; Zishan Ansari, Founder &amp; Principal
              </footer>
            </blockquote>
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
              <a
                href="https://www.linkedin.com/in/mohammad-zishan-ansari-2a1019215/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-stone-900 hover:underline inline-flex items-center gap-1.5"
              >
                <span>Mohammad Zishan Ansari &bull; LinkedIn</span>
              </a>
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
