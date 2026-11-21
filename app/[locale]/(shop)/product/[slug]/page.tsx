import { Metadata } from "next";
import { Suspense } from "react";
import { db } from "@/lib/db";
import ProductView from "@/components/frontend/ProductView";
import { notFound, permanentRedirect } from "next/navigation";
import { getGlobalSettings } from "@/actions/global-settings";
import { getActiveOffersForProducts } from "@/actions/offer";
import { SITE_URL, getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";
import {
  generateProductMetaTitle,
  generateProductMetaDescription,
  generateProductImageAlt,
  buildProductJsonLd,
  LEGACY_PRODUCT_SLUGS,
  resolveProductSpecs,
  parseJsonArray,
  parseJsonObject,
  ExternalListingItem,
  FaqItem,
  ShippingReturnsDetails,
} from "@/lib/seo/product-seo";
import { normalizeAvailableShapes, getVariantsForShape } from "@/lib/rug-sizes";
import Link from "next/link";
import { ExternalLink, ShieldCheck, Truck, RefreshCw, HelpCircle, Ruler, BookOpen, ArrowRight } from "lucide-react";
import { getCategoryGuideLink } from "@/lib/seo/internal-links";
import { getLocalizedPath } from "@/lib/i18n/paths";
import Image from "next/image";

interface ProductPageProps {
  params: Promise<{
    slug: string;
    locale?: string;
  }>;
}

/**
 * Resolves a product by current slug or historic/legacy slug with 301 redirection
 */
async function resolveProductOrRedirect(rawSlug: string) {
  const cleanSlug = decodeURIComponent(rawSlug).trim();

  // 1. Check hardcoded legacy mappings
  if (LEGACY_PRODUCT_SLUGS[cleanSlug]) {
    permanentRedirect(`/product/${LEGACY_PRODUCT_SLUGS[cleanSlug]}`);
  }

  // 2. Query product by slug
  const product = await db.product.findUnique({
    where: { slug: cleanSlug },
    include: {
      images: { orderBy: { createdAt: "asc" } },
      variants: true,
      specs: true,
      category: true,
      collection: true,
      artisan: true,
    },
  });

  if (product) {
    return product;
  }

  // 3. Search database for slugHistory containing cleanSlug
  const allWithHistory = await db.product.findMany({
    where: {
      isArchived: false,
      NOT: { slugHistory: null as any },
    },
    select: {
      id: true,
      slug: true,
      slugHistory: true,
    },
  });

  for (const item of allWithHistory) {
    const history = parseJsonArray<string>(item.slugHistory, []);
    if (history.includes(cleanSlug)) {
      permanentRedirect(`/product/${item.slug}`);
    }
  }

  return null;
}

// Dynamic SEO metadata per product
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug, locale = "en" } = await params;
  const product = await resolveProductOrRedirect(slug);

  if (!product) {
    return {
      title: "Product Not Found | Knotiq Rugs",
      description: "The requested artisan rug could not be found.",
    };
  }

  const isAr = locale === "ar";
  const alternates = getLocalizedAlternates(`/product/${product.slug}`, locale);
  const ogLocales = getOpenGraphLocales(locale);

  const rawTitle = generateProductMetaTitle(product);
  const title = isAr
    ? `سجادة ${product.name} الفاخرة | سجاد مصنوع يدوياً | نوتيك راجز Knotiq Rugs`
    : rawTitle;

  const rawDescription = generateProductMetaDescription(product);
  const description = isAr
    ? `تسوق سجادة ${product.name} المصنوعة يدوياً بأنوال بهادوهي من أجود أنواع الصوف الطبيعي. تصميم فاخر للمساحات العصرية مع شحن دولي مؤمن بالكامل.`
    : rawDescription;

  const canonical = alternates.canonical;
  const isNoIndex = Boolean(product.noindex);

  const primaryImage = product.images.find((i: any) => i.isMain) || product.images[0];
  const primaryImageUrl = primaryImage?.url
    ? primaryImage.url.startsWith("http")
      ? primaryImage.url
      : `${SITE_URL}${primaryImage.url.startsWith("/") ? "" : "/"}${primaryImage.url}`
    : `${SITE_URL}/og-image.jpg`;

  const primaryImageAlt = generateProductImageAlt(product, 0, true, primaryImage?.altText);
  const tags = parseJsonArray<string>(product.tags, []);

  return {
    title,
    description,
    keywords: [
      product.name,
      `${product.category?.name || "Handcrafted"} Rug`,
      ...tags,
      "Book a free visit home",
      "luxury carpets",
      "Knotiq Rugs",
    ],
    alternates: {
      canonical,
      languages: alternates.languages,
    },
    robots: {
      index: !isNoIndex,
      follow: !isNoIndex,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      ...ogLocales,
      images: [
        {
          url: primaryImageUrl,
          width: 1200,
          height: 630,
          alt: primaryImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [primaryImageUrl],
    },
  };
}

export const revalidate = 3600;

export async function generateStaticParams() {
  const locales = ["en", "ar"];
  try {
    const products = await db.product.findMany({
      where: { isArchived: false },
      select: { slug: true },
    });
    const params: { locale: string; slug: string }[] = [];
    for (const locale of locales) {
      for (const product of products) {
        if (product.slug) {
          params.push({ locale, slug: product.slug });
        }
      }
    }
    return params;
  } catch (e) {
    console.error("Failed to generate static params for products:", e);
    return [];
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug, locale = "en" } = await params;
  const product = await resolveProductOrRedirect(slug);

  if (!product) {
    return notFound();
  }

  const cleanSlug = product.slug;

  // Fallback artisan
  let productArtisan = product.artisan;
  if (!productArtisan) {
    productArtisan = await db.artisan.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });
  }

  // Color variants grouping
  const uniqueColorVariants = Array.from(
    new Map(
      product.variants
        .filter((v: any) => v.color && v.stock > 0)
        .map((v: any) => [v.color, v])
    ).values()
  );

  const otherColorProducts = uniqueColorVariants.slice(1).map((variant: any) => ({
    ...product,
    id: `${product.id}-${variant.color}`,
    slug: product.slug,
    images: product.images.filter(
      (img: any) => img.color === variant.color || (!img.color && img.isMain)
    ),
    variants: [variant],
  }));

  // Similar products for internal linking (8 products)
  const similarProducts = await db.product.findMany({
    where: {
      OR: [
        { categoryId: product.categoryId },
        { collectionId: product.collectionId || undefined },
      ],
      id: { not: product.id },
      isArchived: false,
    },
    include: {
      images: { take: 1 },
      variants: { take: 1 },
    },
    take: 8,
  });

  // If fewer than 8 similar products in same category/collection, backfill up to 8
  if (similarProducts.length < 8) {
    const existingIds = [product.id, ...similarProducts.map((p: any) => p.id)];
    const backfillProducts = await db.product.findMany({
      where: {
        id: { notIn: existingIds },
        isArchived: false,
      },
      include: {
        images: { take: 1 },
        variants: { take: 1 },
      },
      take: 8 - similarProducts.length,
      orderBy: { createdAt: "desc" },
    });
    similarProducts.push(...backfillProducts);
  }

  const settings = await getGlobalSettings();
  const isPriceVisible = settings.isPriceVisible;

  // Serialized values
  const serializedProduct = JSON.parse(
    JSON.stringify({
      ...product,
      basePrice: Number(product.basePrice),
      variants: product.variants.map((v: any) => ({
        ...v,
        price: Number(v.price),
      })),
    })
  );

  const serializedOtherColors = JSON.parse(
    JSON.stringify(
      otherColorProducts.map((p: any) => ({
        ...p,
        basePrice: Number(p.basePrice),
        variants: p.variants.map((v: any) => ({ ...v, price: Number(v.price) })),
      }))
    )
  );

  const serializedSimilarProducts = JSON.parse(
    JSON.stringify(
      similarProducts.map((p: any) => ({
        ...p,
        basePrice: Number(p.basePrice),
        variants: p.variants.map((v: any) => ({ ...v, price: Number(v.price) })),
      }))
    )
  );

  const productInWishlist = false;
  const guideLink = getCategoryGuideLink(product.category?.slug);
  const serverRelatedRugs = similarProducts.slice(0, 4);

  // Active promotional offer resolution
  const activeOffersMap = await getActiveOffersForProducts([
    { id: product.id, basePrice: Number(product.basePrice), collectionId: product.collectionId }
  ]);
  const activeOffer = activeOffersMap[product.id] || null;

  // SEO specifications & structured JSON-LD
  const specs = resolveProductSpecs(product);
  const faqItems = parseJsonArray<FaqItem>(product.faq, []);
  const externalListings = parseJsonArray<ExternalListingItem>(product.externalListings, []);
  const shippingDetails = parseJsonObject<ShippingReturnsDetails>(
    product.shippingReturnsDetails,
    {
      handlingDays: 2,
      shippingDays: 6,
      shipsTo: ["IN", "AE", "US", "GB", "CA", "AU"],
      freeShipping: true,
      returnWindowDays: 7,
      returnPolicyText: "7-day doorstep inspection guarantee on standard catalog sizes in original condition.",
    }
  );

  const jsonLdGraph = buildProductJsonLd(product, cleanSlug);
  const jsonLdString = JSON.stringify(jsonLdGraph).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString }}
      />

      <Suspense fallback={<div className="min-h-screen" />}>
        <ProductView
          product={serializedProduct as any}
          otherColors={serializedOtherColors as any}
          similarProducts={serializedSimilarProducts as any}
          isInWishlist={productInWishlist}
          isPriceVisible={isPriceVisible}
          supportPhone={settings.supportPhone}
          activeOffer={activeOffer}
        />
      </Suspense>

      {/* Semantic Server-Rendered SEO Content Section (Visible HTML with H2 heading hierarchy) */}
      <section className="bg-stone-50/60 border-t border-stone-200 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Section: Craftsmanship & Specifications (Truthful concrete facts, hiding any empty fields) */}
          <div className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-serif text-[#1f1b16] mb-6 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#8a5a2b]" />
              Artisan Craftsmanship & Material Specifications
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 text-sm">
              {specs.construction && (
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-500 font-medium block">
                    Construction
                  </span>
                  <p className="font-semibold text-stone-900 mt-1">{specs.construction}</p>
                </div>
              )}
              {specs.material && (
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-500 font-medium block">
                    Material
                  </span>
                  <p className="font-semibold text-stone-900 mt-1">{specs.material}</p>
                </div>
              )}
              {specs.pileHeight && (
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-500 font-medium block">
                    Pile Height
                  </span>
                  <p className="font-semibold text-stone-900 mt-1">{specs.pileHeight}</p>
                </div>
              )}
              {/knotted/i.test(specs.construction || "") && specs.kpsi && (
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-500 font-medium block">
                    Knots Per Sq. Inch
                  </span>
                  <p className="font-semibold text-stone-900 mt-1">{specs.kpsi}</p>
                </div>
              )}
              {specs.backing && (
                <div>
                  <span className="text-xs uppercase tracking-wider text-stone-500 font-medium block">
                    Backing
                  </span>
                  <p className="font-semibold text-stone-900 mt-1">{specs.backing}</p>
                </div>
              )}
              <div>
                <span className="text-xs uppercase tracking-wider text-stone-500 font-medium block">
                  Artisan Origin
                </span>
                <p className="font-semibold text-stone-900 mt-1">Bhadohi, Uttar Pradesh, India</p>
              </div>
            </div>
            {product.description && (
              <div className="mt-6 pt-6 border-t border-stone-100 text-sm text-stone-600 leading-relaxed">
                <p>{product.description}</p>
              </div>
            )}
          </div>

          {/* Section: Available Sizes & Atelier Sizing Guide (Server-Rendered HTML) */}
          <div className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-serif text-[#1f1b16] mb-3 flex items-center gap-2">
              <Ruler className="w-5 h-5 text-[#8a5a2b]" />
              Available Sizes & Standard Proportions
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mb-6">
              Every Knotiq rug is crafted according to traditional atelier standards across metric and imperial dimensions. Bespoke custom sizes are handwoven upon request.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              {normalizeAvailableShapes((product as any).availableShapes).map((shape) => {
                const shapeVariants = getVariantsForShape(shape);
                return (
                  <div key={shape} className="p-4 rounded-xl bg-stone-50/80 border border-stone-200">
                    <h3 className="font-serif font-bold text-base text-stone-900 mb-2.5 flex items-center justify-between">
                      <span>{shape}</span>
                      <span className="text-[11px] font-sans font-medium text-stone-500 uppercase tracking-wider">ft & cm</span>
                    </h3>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-stone-700">
                      {shapeVariants.map((v) => (
                        <li key={v.size_ft} className="flex justify-between items-center py-1 border-b border-stone-200/50 last:border-0">
                          <span className="font-semibold text-stone-900">{v.size_ft} ft</span>
                          <span className="text-stone-500">{v.size_cm} cm</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 pt-4 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="font-medium text-stone-800">
                <strong>Bespoke custom dimensions:</strong> Handwoven to your architectural measurements up to 30 ft (900 cm).
              </span>
              <Link
                href={`/customize-inquiry?productId=${product.id}&productName=${encodeURIComponent(product.name)}`}
                className="text-[#8a5a2b] font-semibold hover:underline inline-flex items-center gap-1"
              >
                Request custom size quote →
              </Link>
            </div>
          </div>

          {/* Section: External Marketplace Listings ("Also Available On") */}
          {externalListings.length > 0 && (
            <div className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8">
              <h2 className="text-lg sm:text-xl font-serif text-[#1f1b16] mb-4">
                Also Available On Official Verified Marketplaces
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mb-6">
                You can also order this authentic Knotiq design directly from our official storefronts:
              </p>
              <div className="flex flex-wrap gap-4">
                {externalListings.map((item, idx) => (
                  <a
                    key={idx}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 hover:bg-stone-100 text-stone-900 text-sm font-medium transition-colors shadow-2xs"
                  >
                    <span className="capitalize">{item.platform} Store</span>
                    <ExternalLink className="w-3.5 h-3.5 text-stone-500" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Section: Care Instructions & Shipping Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8">
              <h2 className="text-lg sm:text-xl font-serif text-[#1f1b16] mb-4 flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-[#8a5a2b]" />
                Care & Maintenance
              </h2>
              <div className="text-xs sm:text-sm text-stone-600 space-y-2 leading-relaxed">
                {product.careInstructions ? (
                  <p className="whitespace-pre-line">{product.careInstructions}</p>
                ) : (
                  <>
                    <p>• Vacuum gently without a beater bar to protect natural wool fibers.</p>
                    <p>• Blot spills immediately with a clean, undyed cloth and lukewarm water.</p>
                    <p>• Professional rug cleaning recommended every 12–18 months.</p>
                    <p>• Rotate 180 degrees every 6 months for even wear across high-traffic areas.</p>
                  </>
                )}
              </div>
            </div>

            <div className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8">
              <h2 className="text-lg sm:text-xl font-serif text-[#1f1b16] mb-4 flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#8a5a2b]" />
                Shipping, Duties & Returns
              </h2>
              <div className="text-xs sm:text-sm text-stone-600 space-y-2 leading-relaxed">
                <p>
                  • <strong>Global Express Delivery:</strong> Insured door-to-door transit via DHL / FedEx.
                </p>
                <p>
                  • <strong>Handling & Transit:</strong> {shippingDetails.handlingDays || 2} days dispatch + {shippingDetails.shippingDays || 5}–7 days international delivery.
                </p>
                <p>
                  • <strong>Return Policy:</strong> {shippingDetails.returnWindowDays || 7}-day doorstep inspection window on standard catalog sizes in original condition.
                </p>
                <p className="pt-2 text-xs">
                  <Link href="/contact" className="text-[#8a5a2b] font-medium hover:underline">
                    Contact Atelier Support for bespoke sizing inquiries →
                  </Link>
                </p>
              </div>
            </div>
          </div>

          {/* Section: Frequently Asked Questions */}
          {faqItems.length > 0 && (
            <div className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8">
              <h2 className="text-xl sm:text-2xl font-serif text-[#1f1b16] mb-6 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#8a5a2b]" />
                Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                {faqItems.map((faq, idx) => (
                  <div key={idx} className="border-b border-stone-100 pb-4 last:border-0 last:pb-0">
                    <h3 className="font-semibold text-stone-900 text-sm sm:text-base mb-1.5">
                      {faq.question}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

                    {/* Section: Relevant Artisan Buying & Care Guide */}
          <div className="bg-stone-100/90 border border-stone-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#8a5a2b] flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                Artisan Guide & Sizing Consultation
              </span>
              <h3 className="font-serif text-xl sm:text-2xl text-stone-900 font-medium">
                {guideLink.title}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {guideLink.excerpt}
              </p>
            </div>
            <Link
              href={getLocalizedPath(guideLink.href, locale as any)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-stone-900 hover:bg-[#8a5a2b] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0 shadow-sm"
            >
              <span>Explore Guide</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Section: Server-Rendered Related Artisan Rugs (Indexable HTML) */}
          {serverRelatedRugs.length > 0 && (
            <div className="bg-white border border-[#e6dfd6] rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-stone-400">
                    Handcrafted Coordination
                  </span>
                  <h2 className="text-xl sm:text-2xl font-serif text-[#1f1b16] mt-1">
                    Related Heirloom Rugs
                  </h2>
                </div>
                {product.category && (
                  <Link
                    href={getLocalizedPath(`/category/${product.category.slug}`, locale as any)}
                    className="text-xs font-semibold text-[#8a5a2b] hover:underline"
                  >
                    View all {product.category.name} →
                  </Link>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
                {serverRelatedRugs.map((rel: any) => {
                  const relImg = rel.images?.[0]?.url || "/placeholder-rug.jpg";
                  return (
                    <Link
                      key={rel.id}
                      href={getLocalizedPath(`/product/${rel.slug}`, locale as any)}
                      className="group block rounded-xl overflow-hidden border border-stone-200/80 bg-stone-50/50 hover:bg-stone-50 transition-colors p-3"
                    >
                      <div className="relative aspect-3/4 rounded-lg overflow-hidden bg-stone-200 mb-3">
                        <Image
                          src={relImg}
                          alt={`${rel.name} handcrafted artisan rug`}
                          fill
                          sizes="(max-width: 640px) 50vw, 25vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <h3 className="font-serif font-medium text-xs sm:text-sm text-stone-900 group-hover:text-[#8a5a2b] transition-colors truncate">
                        {rel.name}
                      </h3>
                      <p className="text-[11px] text-stone-500 mt-0.5 truncate">
                        {rel.construction || product.category?.name || "Handcrafted Rug"}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section: Internal Linking & Category Pathways */}
          <div className="text-center pt-6 border-t border-stone-200">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-stone-500 mb-3">
              Explore More From Our Weaving Looms
            </h2>
            <div className="flex flex-wrap justify-center gap-3 text-xs sm:text-sm font-medium">
              <Link
                href="/rugs"
                className="px-4 py-2 rounded-full border border-stone-200 hover:border-[#8a5a2b] hover:text-[#8a5a2b] transition-colors"
              >
                All Handcrafted Rugs
              </Link>
              {product.category && (
                <Link
                  href={`/category/${product.category.slug}`}
                  className="px-4 py-2 rounded-full border border-stone-200 hover:border-[#8a5a2b] hover:text-[#8a5a2b] transition-colors"
                >
                  {product.category.name} Collection
                </Link>
              )}
              {product.collection && (
                <Link
                  href={`/collections/${product.collection.slug}`}
                  className="px-4 py-2 rounded-full border border-stone-200 hover:border-[#8a5a2b] hover:text-[#8a5a2b] transition-colors"
                >
                  {product.collection.name} Series
                </Link>
              )}
              <Link
                href="/connect"
                className="px-4 py-2 rounded-full border border-stone-200 hover:border-[#8a5a2b] hover:text-[#8a5a2b] transition-colors"
              >
                Connect With Knotiq Rugs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}