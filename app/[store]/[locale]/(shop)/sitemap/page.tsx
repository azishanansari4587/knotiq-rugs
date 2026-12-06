import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { buildSeoTitle, buildSeoDescription, getCanonicalUrl } from "@/lib/seo";

import { buildAlternates, getOpenGraphLocales } from "@/lib/seo";
import { isValidStoreSubdomain } from "@/lib/geo-routing";

interface SitemapProps {
  params: Promise<{ store?: string; locale?: string }>;
}

export async function generateMetadata({ params }: SitemapProps): Promise<Metadata> {
  const { store: rawStore = "www", locale = "en" } = (await params) || {};
  const store = isValidStoreSubdomain(rawStore) ? rawStore : "www";
  const isAr = locale === "ar";
  const alternates = buildAlternates("/sitemap", locale, store);
  const ogLocales = getOpenGraphLocales(locale);
  const title = isAr ? "خريطة الموقع ودليل السجاد الكامل | نوتيك راجز Knotiq Rugs" : buildSeoTitle("HTML Sitemap", "Complete Rug Directory");
  const description = isAr ? "تصفح خريطة الموقع الكاملة لمتجر نوتيك راجز. استكشف السجاد اليدوي حسب نوع الصنع، الخامة، التصميم المعماري، والمقاس." : buildSeoDescription("Explore the complete HTML sitemap of Knotiq Rugs. Browse handcrafted rugs by type, material, style, size, room, and signature collections.", "Factory in Bhadohi, India, concierge in Dubai, UAE. Insured worldwide delivery.");
  return {
    title,
    description,
    alternates: { canonical: alternates.canonical, languages: alternates.languages },
    openGraph: { title, description, url: alternates.canonical, ...ogLocales },
  };
}

import { SITE_LINKS, getActiveSocialLinks, getActiveMarketplaceLinks } from "@/lib/site-links";

export const revalidate = 86400; // 24-hour revalidation in sync with sitemap.xml

export default async function SitemapPage() {
  const now = new Date();

  // Fetch live products, collections, categories, blog posts, and active offers
  const [products, collections, categories, blogPosts, activeOffers] = await Promise.all([
    db.product.findMany({
      where: { isArchived: false, noindex: false },
      select: { name: true, slug: true },
      orderBy: { name: "asc" },
    }),
    db.collection.findMany({
      where: { isActive: true },
      select: { name: true, slug: true },
      orderBy: { name: "asc" },
    }),
    db.category.findMany({
      where: { slug: { notIn: ["rugs", "all-rugs"] } },
      select: { name: true, slug: true },
      orderBy: { name: "asc" },
    }),
    db.blogPost.findMany({
      where: {
        isPublished: true,
        publishedAt: { lte: now },
        noindex: false,
      },
      select: { title: true, slug: true },
      orderBy: { publishedAt: "desc" },
    }).catch(() => []),
    (db as any).offer.findMany({
      where: {
        isActive: true,
        validFrom: { lte: now },
        validUntil: { gte: now },
      },
      select: { title: true, slug: true },
      orderBy: { validUntil: "asc" },
    }).catch(() => []),
  ]);

  const activeSocials = getActiveSocialLinks();
  const activeMarketplaces = getActiveMarketplaceLinks();

  return (
    <main className="min-h-screen bg-[#faf7f2] text-[#1f1b16] pt-32 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="mb-10 text-center sm:text-left border-b border-[#e6dfd6] pb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a5a2b] block mb-2">
            Index & Navigation
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight mb-3">
            HTML Sitemap
          </h1>
          <p className="text-[#6b6258] text-sm sm:text-base max-w-2xl leading-relaxed">
            Sitemap – Knotiq Rugs | Handcrafted Luxury Rug Manufacturer • Factory in Bhadohi, India &amp; Office in Ajman, UAE.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-stone-100 border border-stone-200 text-xs font-medium text-stone-800">
            <span className="w-2 h-2 rounded-full bg-amber-600" />
            Direct artisan loom pricing • Worldwide insured delivery
          </div>
        </header>

        {/* Structured Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

          {/* 1. Rugs by Type */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Rugs by Type
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/rugs" className="hover:text-[#8a5a2b] hover:underline">All Rugs</Link></li>
              <li><Link href="/category/hand-knotted-rugs" className="hover:text-[#8a5a2b] hover:underline">Hand-Knotted Rugs</Link></li>
              <li><Link href="/category/hand-tufted-rugs" className="hover:text-[#8a5a2b] hover:underline">Hand-Tufted Rugs</Link></li>
              <li><Link href="/category/hand-loom-rugs" className="hover:text-[#8a5a2b] hover:underline">Hand-Loom Rugs</Link></li>
              <li><Link href="/category/flat-weave-rugs" className="hover:text-[#8a5a2b] hover:underline">Flat-Weave Rugs</Link></li>
              <li><Link href="/rugs?category=Hand-Hooked" className="hover:text-[#8a5a2b] hover:underline">Hand-Hooked Rugs</Link></li>
              <li><Link href="/rugs?sizes=runner" className="hover:text-[#8a5a2b] hover:underline">Runner Rugs</Link></li>
              <li><Link href="/rugs?sizes=round" className="hover:text-[#8a5a2b] hover:underline">Round Rugs</Link></li>
              <li><Link href="/rugs?sizes=shaped" className="hover:text-[#8a5a2b] hover:underline">Shaped Rugs</Link></li>
            </ul>
          </section>

          {/* 2. Rugs by Material */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Rugs by Material
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/rugs?materials=wool" className="hover:text-[#8a5a2b] hover:underline">Wool Rugs</Link></li>
              <li><Link href="/rugs?materials=new-zealand-wool" className="hover:text-[#8a5a2b] hover:underline">New Zealand Wool Rugs</Link></li>
              <li><Link href="/rugs?materials=silk" className="hover:text-[#8a5a2b] hover:underline">Silk Rugs</Link></li>
              <li><Link href="/rugs?materials=cotton" className="hover:text-[#8a5a2b] hover:underline">Cotton Rugs</Link></li>
              <li><Link href="/rugs?materials=jute" className="hover:text-[#8a5a2b] hover:underline">Jute Rugs</Link></li>
              <li><Link href="/rugs?materials=viscose" className="hover:text-[#8a5a2b] hover:underline">Viscose Rugs</Link></li>
            </ul>
          </section>

          {/* 3. Rugs by Style */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Rugs by Style
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/rugs?styles=modern" className="hover:text-[#8a5a2b] hover:underline">Modern / Contemporary Rugs</Link></li>
              <li><Link href="/collections/traditional-collections" className="hover:text-[#8a5a2b] hover:underline">Traditional &amp; Classic Rugs</Link></li>
              <li><Link href="/rugs?styles=bohemian" className="hover:text-[#8a5a2b] hover:underline">Bohemian Rugs</Link></li>
              <li><Link href="/collections/abstract-collection" className="hover:text-[#8a5a2b] hover:underline">Abstract Rugs</Link></li>
              <li><Link href="/collections/geometric-collections" className="hover:text-[#8a5a2b] hover:underline">Geometric Rugs</Link></li>
              <li><Link href="/rugs" className="hover:text-[#8a5a2b] hover:underline">Luxury Designer Rugs</Link></li>
            </ul>
          </section>

          {/* 4. Rugs by Size */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Rugs by Size
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/rugs?sizes=3x5" className="hover:text-[#8a5a2b] hover:underline">3x5 Ft Rugs</Link></li>
              <li><Link href="/rugs?sizes=5x8" className="hover:text-[#8a5a2b] hover:underline">5x8 Ft Rugs</Link></li>
              <li><Link href="/rugs?sizes=8x10" className="hover:text-[#8a5a2b] hover:underline">8x10 Ft Rugs</Link></li>
              <li><Link href="/rugs?sizes=9x12" className="hover:text-[#8a5a2b] hover:underline">9x12 Ft Rugs</Link></li>
              <li><Link href="/rugs?sizes=oversize" className="hover:text-[#8a5a2b] hover:underline">Oversize Rugs</Link></li>
              <li><Link href="/customize-inquiry" className="hover:text-[#8a5a2b] hover:underline">Custom Size Rugs</Link></li>
            </ul>
          </section>

          {/* 5. Rugs by Room */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Rugs by Room
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/rugs?room=living-room" className="hover:text-[#8a5a2b] hover:underline">Living Room Rugs</Link></li>
              <li><Link href="/rugs?room=bedroom" className="hover:text-[#8a5a2b] hover:underline">Bedroom Rugs</Link></li>
              <li><Link href="/rugs?room=dining-room" className="hover:text-[#8a5a2b] hover:underline">Dining Room Rugs</Link></li>
              <li><Link href="/rugs?room=office" className="hover:text-[#8a5a2b] hover:underline">Office Rugs</Link></li>
              <li><Link href="/rugs?room=kids" className="hover:text-[#8a5a2b] hover:underline">Kids Room Rugs</Link></li>
            </ul>
          </section>

          {/* 6. Rugs by Color */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Rugs by Color
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/rugs?colors=beige" className="hover:text-[#8a5a2b] hover:underline">Beige Rugs</Link></li>
              <li><Link href="/rugs?colors=black" className="hover:text-[#8a5a2b] hover:underline">Black Rugs</Link></li>
              <li><Link href="/rugs?colors=blue" className="hover:text-[#8a5a2b] hover:underline">Blue Rugs</Link></li>
              <li><Link href="/rugs?colors=green" className="hover:text-[#8a5a2b] hover:underline">Green Rugs</Link></li>
              <li><Link href="/rugs?colors=grey" className="hover:text-[#8a5a2b] hover:underline">Grey Rugs</Link></li>
              <li><Link href="/rugs?colors=multi" className="hover:text-[#8a5a2b] hover:underline">Multi Color Rugs</Link></li>
            </ul>
          </section>

          {/* 7. Custom & Bulk Orders */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Custom &amp; Bulk Orders
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/customize-inquiry" className="hover:text-[#8a5a2b] hover:underline">Custom Rugs</Link></li>
              <li><Link href="/customize-inquiry?type=bulk" className="hover:text-[#8a5a2b] hover:underline">Bulk &amp; Wholesale</Link></li>
              <li><Link href="/customize-inquiry?type=samples" className="hover:text-[#8a5a2b] hover:underline">Request Samples</Link></li>
              <li><Link href="/customize-inquiry" className="hover:text-[#8a5a2b] hover:underline">Request a Quotation</Link></li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-[#8a5a2b] hover:underline"
                >
                  Contact Concierge
                </Link>
              </li>
            </ul>
          </section>

          {/* 8. Solutions (B2B) */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Solutions (B2B)
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/projects" className="hover:text-[#8a5a2b] hover:underline">Hotels &amp; Hospitality</Link></li>
              <li><Link href="/customize-inquiry?type=trade" className="hover:text-[#8a5a2b] hover:underline">Interior Designers Trade</Link></li>
              <li><Link href="/projects" className="hover:text-[#8a5a2b] hover:underline">Villas &amp; Residential Projects</Link></li>
              <li><Link href="/projects" className="hover:text-[#8a5a2b] hover:underline">Offices &amp; Commercial</Link></li>
              <li><Link href="/company-profile" className="hover:text-[#8a5a2b] hover:underline">Retailers &amp; Importers</Link></li>
              <li><Link href="/projects" className="hover:text-[#8a5a2b] hover:underline">Developers &amp; Architects</Link></li>
            </ul>
          </section>

          {/* 9. Signature Collections */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Signature Collections
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/collections" className="font-medium hover:text-[#8a5a2b] hover:underline">All Collections Overview</Link></li>
              {collections.map((col) => (
                <li key={col.slug}>
                  <Link href={`/collections/${col.slug}`} className="hover:text-[#8a5a2b] hover:underline">
                    {col.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* 10. Company */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Company
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/" className="hover:text-[#8a5a2b] hover:underline">Home</Link></li>
              <li><Link href="/about" className="hover:text-[#8a5a2b] hover:underline">About Us</Link></li>
              <li><Link href="/journey" className="hover:text-[#8a5a2b] hover:underline">Journey of Knotiq Rugs</Link></li>
              <li><Link href="/company-profile" className="hover:text-[#8a5a2b] hover:underline">Company Profile</Link></li>
              <li><Link href="/artisans" className="hover:text-[#8a5a2b] hover:underline">Our Factory &amp; Artisans</Link></li>
              <li><Link href="/contact" className="hover:text-[#8a5a2b] hover:underline">Contact Us</Link></li>
            </ul>
          </section>

          {/* 11. Resources & Care */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Resources &amp; Care
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/care-guide" className="hover:text-[#8a5a2b] hover:underline">Rug Care Guide</Link></li>
              <li><Link href="/catalogues" className="hover:text-[#8a5a2b] hover:underline">Product Catalogues</Link></li>
              <li><Link href="/faq" className="hover:text-[#8a5a2b] hover:underline">Frequently Asked Questions</Link></li>
              <li><Link href="/customize-inquiry" className="hover:text-[#8a5a2b] hover:underline">Custom Design Inquiry</Link></li>
            </ul>
          </section>

          {/* 12. Policies & Legal */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Policies &amp; Legal
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/shipping" className="hover:text-[#8a5a2b] hover:underline">Shipping &amp; Delivery</Link></li>
              <li><Link href="/refund-policy" className="hover:text-[#8a5a2b] hover:underline">Refund &amp; Return Policy</Link></li>
              <li><Link href="/privacy" className="hover:text-[#8a5a2b] hover:underline">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#8a5a2b] hover:underline">Terms of Service</Link></li>
              <li><Link href="/cookies" className="hover:text-[#8a5a2b] hover:underline">Cookie Policy</Link></li>
              <li><Link href="/data-deletion" className="hover:text-[#8a5a2b] hover:underline">Data Deletion Request</Link></li>
            </ul>
          </section>

          {/* 13. The Knotiq Journal (Blog) */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              The Knotiq Journal
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/blog" className="font-medium hover:text-[#8a5a2b] hover:underline">All Journal Articles →</Link></li>
              {blogPosts.slice(0, 5).map((post: any) => (
                <li key={post.slug} className="truncate">
                  <Link href={`/blog/${post.slug}`} className="hover:text-[#8a5a2b] hover:underline">
                    • {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* 14. Special Offers */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Atelier Offers
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/offers" className="font-medium hover:text-[#8a5a2b] hover:underline">Active Promotions &amp; Savings →</Link></li>
              {activeOffers.map((offer: any) => (
                <li key={offer.slug} className="truncate">
                  <Link href={`/offers/${offer.slug}`} className="hover:text-[#8a5a2b] hover:underline">
                    • {offer.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* 15. Connect & Verified Marketplaces */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Connect &amp; Marketplaces
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              <li><Link href="/connect" className="font-medium hover:text-[#8a5a2b] hover:underline">Social &amp; Storefront Hub →</Link></li>
              {activeMarketplaces.map((m) => (
                <li key={m.platform}>
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="hover:text-[#8a5a2b] hover:underline">
                    {m.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* 16. Official Social Profiles */}
          <section className="bg-white border border-[#e6dfd6] rounded-xl p-5 shadow-xs hover:border-[#8a5a2b]/40 transition-colors">
            <h2 className="font-serif text-base font-semibold text-[#8a5a2b] pb-2 mb-3 border-b-2 border-[#8a5a2b]">
              Follow Us
            </h2>
            <ul className="space-y-2 text-sm text-[#1f1b16]">
              {activeSocials.map((s) => (
                <li key={s.platform}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-[#8a5a2b] hover:underline">
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </section>

        </div>

        {/* Live Active Products Directory - SEO Goldmine for Crawlers */}
        {products.length > 0 && (
          <section className="mt-12 bg-white border border-[#e6dfd6] rounded-xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between border-b-2 border-[#8a5a2b] pb-3 mb-6">
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#8a5a2b]">
                  Products Directory ({products.length} Active Designs)
                </h2>
                <p className="text-xs text-[#6b6258] mt-0.5">
                  Direct crawl links to every handcrafted rug available for order or bespoke customization.
                </p>
              </div>
              <Link href="/rugs" className="text-xs font-semibold text-[#8a5a2b] hover:underline hidden sm:inline-block">
                View All in Catalog →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 text-xs text-[#1f1b16]">
              {products.map((p) => (
                <Link
                  key={p.slug}
                  href={`/product/${p.slug}`}
                  className="p-2 rounded-md hover:bg-[#faf7f2] hover:text-[#8a5a2b] transition-colors truncate"
                  title={p.name}
                >
                  • {p.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Footer Note */}
        <footer className="mt-14 pt-8 border-t border-[#e6dfd6] text-center text-xs text-[#6b6258] space-y-2">
          <p>© {new Date().getFullYear()} Knotiq Rugs. Rug manufacturer – Factory in Bhadohi, India | Office in Ajman, UAE.</p>
          <p>Handcrafted artisan rugs • Bespoke customization • Insured delivery worldwide.</p>
        </footer>
      </div>
    </main>
  );
}
