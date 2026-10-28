import type { Metadata } from "next";
import Link from "next/link";
import { getCanonicalUrl } from "@/lib/seo";
import { getActiveSocialLinks, getActiveMarketplaceLinks } from "@/lib/site-links";
import { db } from "@/lib/db";
import {
  Instagram,
  Facebook,
  Linkedin,
  ArrowUpRight,
  ShoppingBag,
  ExternalLink as ExternalLinkIcon,
} from "lucide-react";
import {
  IconBrandWhatsapp as WhatsApp,
  IconBrandTiktok as Tiktok,
  IconBrandPinterest as Pinterest,
} from "@/components/ui/brand-icons";

import { getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";

interface ConnectProps {
  params: Promise<{ locale?: string }>;
}

export async function generateMetadata({ params }: ConnectProps): Promise<Metadata> {
  const { locale = "en" } = (await params) || {};
  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates("/connect", locale);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "تواصل معنا عبر القنوات الرسمية ومنصات الأتيليه | نوتيك راجز Knotiq Rugs" : "Connect With Us | Official Social Channels & Marketplaces | Knotiq Rugs";
  const description = isAr ? "تواصل مع نوتيك راجز عبر انستغرام، بينترست، لينكد إن، وواتساب. استكشف قنواتنا المعتمدة وقصص الأنوال في بهادوهي." : "Connect with Knotiq Rugs on Instagram, Pinterest, LinkedIn, Facebook, and WhatsApp. Explore our verified marketplace channels, loom stories, and design journals.";
  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

export const revalidate = 86400; // 24 hours

export default async function ConnectPage() {
  const socialLinks = getActiveSocialLinks();
  const marketplaceLinks = getActiveMarketplaceLinks();

  // Fetch optional social posts from database
  const socialPosts = await db.socialPost.findMany({
    take: 8,
    orderBy: { publishedAt: "desc" },
  });

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "instagram":
        return <Instagram className="w-6 h-6" />;
      case "facebook":
        return <Facebook className="w-6 h-6" />;
      case "linkedin":
        return <Linkedin className="w-6 h-6" />;
      case "pinterest":
        return <Pinterest className="w-6 h-6" />;
      case "tiktok":
        return <Tiktok className="w-6 h-6" />;
      case "whatsapp":
        return <WhatsApp className="w-6 h-6" />;
      default:
        return <ExternalLinkIcon className="w-6 h-6" />;
    }
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: getCanonicalUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Connect",
        item: getCanonicalUrl("/connect"),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main className="min-h-screen bg-[#faf7f2] text-[#1f1b16] pt-32 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <header className="text-center mb-16 border-b border-[#e6dfd6] pb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a2b] block mb-3">
              Official Hub
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight mb-4">
              Connect with Knotiq Rugs
            </h1>
            <p className="text-stone-600 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
              Step into the world of heirloom handcraft. Follow our looms in Bhadohi, India,
              consult our design atelier in Ajman, UAE, and discover our verified social and marketplace storefronts.
            </p>
          </header>

          {/* 1. Follow Us (Social Media) */}
          <section aria-labelledby="social-heading" className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 id="social-heading" className="font-serif text-2xl sm:text-3xl font-medium text-stone-900">
                  Follow Our Journey
                </h2>
                <p className="text-stone-500 text-sm mt-1">
                  Behind the scenes, loom acoustics, new arrivals, and interior designer showcases.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {socialLinks.map((item) => (
                <a
                  key={item.platform}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex items-center justify-between p-5 rounded-xl bg-white border border-[#e6dfd6] hover:border-[#8a5a2b] shadow-xs hover:shadow-md transition-all duration-300"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-stone-100 text-stone-900 group-hover:bg-[#8a5a2b] group-hover:text-white transition-colors duration-300">
                      {getPlatformIcon(item.platform)}
                    </div>
                    <div>
                      <h3 className="font-medium text-base text-stone-900 group-hover:text-[#8a5a2b] transition-colors">
                        {item.label}
                      </h3>
                      <p className="text-xs text-stone-500 font-mono">
                        @knotiqrugs
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-stone-400 group-hover:text-[#8a5a2b] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ))}
            </div>
          </section>

          {/* 2. Shop Us On (Marketplaces) */}
          <section aria-labelledby="marketplace-heading" className="mb-16">
            <div className="mb-8">
              <h2 id="marketplace-heading" className="font-serif text-2xl sm:text-3xl font-medium text-stone-900">
                Verified Marketplace Stores
              </h2>
              <p className="text-stone-500 text-sm mt-1">
                Shop with confidence across verified international marketplace accounts or order direct with free worldwide home trial.
              </p>
            </div>

            {marketplaceLinks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {marketplaceLinks.map((item) => (
                  <a
                    key={item.platform}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-5 rounded-xl bg-white border border-[#e6dfd6] hover:border-[#8a5a2b] shadow-xs hover:shadow-md transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-3 rounded-lg bg-stone-100 text-stone-900">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-medium text-base text-stone-900">
                          {item.label} Store
                        </h3>
                        <p className="text-xs text-stone-500">Official Storefront</p>
                      </div>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-stone-400" />
                  </a>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-stone-300 bg-white/70 p-8 text-center">
                <ShoppingBag className="w-10 h-10 text-stone-400 mx-auto mb-3" />
                <h3 className="font-serif text-lg font-medium text-stone-800 mb-1">
                  Direct Atelier Exclusive
                </h3>
                <p className="text-stone-600 text-sm max-w-md mx-auto mb-5">
                  We sell direct to clients worldwide to eliminate distributor markups. Every rug includes certified artisan origin and complimentary worldwide shipping.
                </p>
                <Link
                  href="/rugs"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-stone-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
                >
                  Explore Collection Directly
                </Link>
              </div>
            )}
          </section>

          {/* 3. Social Gallery (if posts exist) */}
          {socialPosts.length > 0 && (
            <section aria-labelledby="gallery-heading">
              <h2 id="gallery-heading" className="font-serif text-2xl font-medium text-stone-900 mb-6">
                Latest from Social
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {socialPosts.map((post) => (
                  <a
                    key={post.id}
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block aspect-square rounded-xl overflow-hidden bg-stone-200"
                  >
                    {post.thumbnail && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={post.thumbnail}
                        alt={post.caption || "Knotiq Rugs Social Post"}
                        className="w-full h-full object-cover group-hover:scale-[1.025] transition-transform duration-500 ease-out motion-reduce:transition-none"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3 text-white text-xs text-center">
                      <p className="line-clamp-3">{post.caption || "View on " + post.platform}</p>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </>
  );
}
