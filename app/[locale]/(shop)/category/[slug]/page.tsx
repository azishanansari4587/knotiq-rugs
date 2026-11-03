import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getCategoryBySlug } from "@/actions/category";
import { getCachedSettings } from "@/lib/cache-helpers";
import CategoryClientView from "@/components/frontend/CategoryClientView";
import { ArrowRight, Sparkles, BookOpen, HelpCircle } from "lucide-react";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { getCategoryGuideLink, getRelatedCategories } from "@/lib/seo/internal-links";
import { getLocalizedPath } from "@/lib/i18n/paths";
import { getCategoryFaqs } from "@/lib/seo/category-seo-data";
import { SITE_URL } from "@/lib/seo";
import type { Metadata } from "next";
import { buildSeoTitle, buildSeoDescription, getLocalizedAlternates, getOpenGraphLocales } from "@/lib/seo";
import { getLocalizedCategory } from "@/lib/i18n/catalog";

interface CategoryPageProps {
    params: Promise<{ slug: string; locale?: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const COMING_SOON_CATEGORIES: Record<string, { title: string; subtitle: string }> = {
    pillows: {
        title: "Pillows",
        subtitle: "Luxury accent cushions & embroidered pillows crafted to complement our handcrafted rugs.",
    },
    pillow: {
        title: "Pillows",
        subtitle: "Luxury accent cushions & embroidered pillows crafted to complement our handcrafted rugs.",
    },
    "wall-arts": {
        title: "Wall Arts",
        subtitle: "Textile tapestries and woven wall hangings designed to bring texture to your vertical spaces.",
    },
    "wall-art": {
        title: "Wall Arts",
        subtitle: "Textile tapestries and woven wall hangings designed to bring texture to your vertical spaces.",
    },
    throws: {
        title: "Throws",
        subtitle: "Artisanal hand-spun throws, pure wool blankets, and tactile layers for your home.",
    },
    throw: {
        title: "Throws",
        subtitle: "Artisanal hand-spun throws, pure wool blankets, and tactile layers for your home.",
    },
    poufs: {
        title: "Poufs",
        subtitle: "Handwoven ottoman poufs and floor seating crafted from natural fibres and wool.",
    },
    pouf: {
        title: "Poufs",
        subtitle: "Handwoven ottoman poufs and floor seating crafted from natural fibres and wool.",
    },
    "home-accessories": {
        title: "Home Accessories",
        subtitle: "Curated objects, artisanal decor, and finishing touches for elevated interiors.",
    },
};

export async function generateMetadata({ params, searchParams }: CategoryPageProps): Promise<Metadata> {
    const { slug, locale = "en" } = await params;
    const normalized = slug.toLowerCase();
    const isAr = locale === "ar";
    const alternates = getLocalizedAlternates(`/category/${slug}`, locale);
    const ogLocales = getOpenGraphLocales(locale);

    if (normalized === "rugs" || normalized === "all-rugs") {
        permanentRedirect("/rugs");
    }

    if (COMING_SOON_CATEGORIES[normalized]) {
        const item = COMING_SOON_CATEGORIES[normalized];
        const title = isAr
            ? `${item.title} | تشكيلة ديكور جديدة قريباً | نوتيك راجز Knotiq Rugs`
            : buildSeoTitle(item.title, "New Decor Collection");
        const description = isAr
            ? "ديكورات ومفروشات حرفية فاخرة قريباً في متجر نوتيك راجز. تصاميم مصنوعة يدوياً تكمل أناقة سجادنا الفاخر."
            : buildSeoDescription(
                item.subtitle,
                "Artisanal luxury home decor and designer furnishings coming soon to Knotiq Rugs."
            );
        return {
            title,
            description,
            alternates: {
                canonical: alternates.canonical,
                languages: alternates.languages,
            },
            openGraph: { title, description, url: alternates.canonical, ...ogLocales },
            twitter: { card: "summary_large_image", title, description },
        };
    }

    const categoryData = await getCategoryBySlug(normalized);
    const arCategory = getLocalizedCategory(normalized, locale);

    const name = isAr && arCategory
        ? arCategory.name
        : categoryData?.name || slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const count = categoryData?.products?.length || 0;
    const resolvedSearchParams = searchParams ? await searchParams : {};
    const hasFacetedFilters = Object.keys(resolvedSearchParams).some((k) => k !== "locale");

    const title = isAr && arCategory
        ? arCategory.metaTitle
        : `${name} Rugs | Hand-Made in India | Knotiq Rugs`;
    const description = isAr && arCategory
        ? arCategory.metaDescription
        : `Explore our curated collection of ${count > 0 ? `${count} ` : ""}handcrafted ${name.toLowerCase()} rugs. Woven with pure wool and silk in Bhadohi, India. Express worldwide delivery (DAP).`;

    return {
        title,
        description,
        ...(hasFacetedFilters ? { robots: { index: false, follow: true } } : {}),
        keywords: [
            name,
            `${name} Rugs`,
            "Book a free home trial",
            "free home trial rugs",
            "handcrafted rugs",
            "luxury carpets",
            "Knotiq Rugs",
        ],
        alternates: {
            canonical: alternates.canonical,
            languages: alternates.languages,
        },
        openGraph: {
            title,
            description,
            url: alternates.canonical,
            ...ogLocales,
            images: categoryData?.imageUrl ? [{ url: categoryData.imageUrl }] : undefined,
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: categoryData?.imageUrl ? [categoryData.imageUrl] : undefined,
        },
    };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
    const { slug, locale = "en" } = await params;
    const normalizedSlug = slug.toLowerCase();

    if (normalizedSlug === "rugs" || normalizedSlug === "all-rugs") {
        permanentRedirect("/rugs");
    }
    const resolvedSearchParams = await searchParams;

    // Check if this category is marked as Coming Soon
    const comingSoonInfo = COMING_SOON_CATEGORIES[normalizedSlug];

    if (comingSoonInfo) {
        return (
            <div className="bg-[#FAF9F5] min-h-screen pt-28 pb-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-5xl mx-auto flex flex-col items-center">
                    {/* Header badge & title */}
                    <div className="text-center mb-6">
                        <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.25em] text-[#B57F0C] font-semibold bg-[#B57F0C]/10 px-3 py-1 rounded-full border border-[#B57F0C]/20 mb-3">
                            <Sparkles className="w-3.5 h-3.5" />
                            Knotiq Rugs &middot; New Collection
                        </span>
                        <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-stone-900 tracking-tight leading-tight">
                            {comingSoonInfo.title}
                        </h1>
                        <p className="text-stone-500 font-light text-base sm:text-lg max-w-xl mx-auto mt-2 leading-relaxed">
                            {comingSoonInfo.subtitle}
                        </p>
                    </div>

                    {/* Official Coming Soon Graphic Showcase */}
                    <div className="relative w-full overflow-hidden rounded-2xl md:rounded-3xl shadow-2xl border border-stone-200/90 bg-white group">
                        <Image
                            src="/coming-soon.jpg"
                            alt={`Knotiq Rugs - Coming Soon: ${comingSoonInfo.title}`}
                            width={1920}
                            height={1280}
                            priority
                            sizes="(max-width: 1280px) 100vw, 1280px"
                            className="w-full h-auto object-contain block transition-transform duration-700 group-hover:scale-[1.01]"
                        />
                    </div>

                    {/* CTAs */}
                    <div className="mt-10 flex flex-wrap gap-4 items-center justify-center">
                        <Link
                            href="/rugs"
                            className="inline-flex items-center gap-2 bg-[#2a835f] text-white font-medium px-8 py-3.5 rounded-full hover:bg-[#226c4e] transition-all shadow-md hover:shadow-lg"
                        >
                            <span>Explore Handcrafted Rugs</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            href="/customize-inquiry"
                            className="inline-flex items-center gap-2 bg-white text-stone-800 border border-stone-300 font-medium px-8 py-3.5 rounded-full hover:bg-stone-50 transition-colors shadow-xs"
                        >
                            <span>Inquire for Custom Home Decor</span>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // Parse filters from URL search params
    const filters = {
        colors: resolvedSearchParams.color
            ? (resolvedSearchParams.color as string).split(",")
            : undefined,
        sizes: resolvedSearchParams.size
            ? (resolvedSearchParams.size as string).split(",")
            : undefined,
        isFeatured: resolvedSearchParams.isFeatured === 'true' ? true : undefined,
        isNew: resolvedSearchParams.isNew === 'true' ? true : undefined,
        inStock: resolvedSearchParams.inStock === 'true' ? true : undefined,
        construction: resolvedSearchParams.construction
            ? (resolvedSearchParams.construction as string).split(",")
            : undefined,
        style: resolvedSearchParams.style
            ? (resolvedSearchParams.style as string).split(",")
            : undefined,
        material: resolvedSearchParams.material
            ? (resolvedSearchParams.material as string).split(",")
            : undefined,
    };

    // Fetch category with server-side filtering
    const category = await getCategoryBySlug(slug, filters);
    const settings = await getCachedSettings();
    const isPriceVisible = settings?.isPriceVisible ?? true;

    if (!category) return notFound();

    const guideLink = getCategoryGuideLink(slug);
    const categoryFaqs = getCategoryFaqs(slug);
    const relatedCategories = getRelatedCategories(slug);

    const clearFilterUrl = `/category/${slug}`;

    const isRugCategory =
        slug.toLowerCase().includes("rug") ||
        slug.toLowerCase() === "rugs" ||
        slug.toLowerCase() === "all-rugs" ||
        slug.toLowerCase() === "carpet" ||
        slug.toLowerCase() === "carpets" ||
        slug.toLowerCase() === "runners" ||
        category.name.toLowerCase().includes("rug") ||
        category.name.toLowerCase().includes("carpet");

    // For rug categories, load all rugs so sliding/switching categories works seamlessly in-place
    let allRugProducts = category.products;
    if (isRugCategory) {
        const allRugsData = await getCategoryBySlug("rugs", filters);
        if (allRugsData?.products && allRugsData.products.length > 0) {
            allRugProducts = allRugsData.products;
        }
    }

    const categorySchema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "CollectionPage",
                "@id": `https://www.knotiqrugs.com/category/${slug}#page`,
                name: `${category.name} Rugs`,
                url: `https://www.knotiqrugs.com/category/${slug}`,
                description: category.description || `Luxury handcrafted ${category.name.toLowerCase()} rugs from Knotiq Rugs atelier.`,
            },
            {
                "@type": "BreadcrumbList",
                "@id": `https://www.knotiqrugs.com/category/${slug}#breadcrumbs`,
                itemListElement: [
                    {
                        "@type": "ListItem",
                        position: 1,
                        name: "Home",
                        item: "https://www.knotiqrugs.com",
                    },
                    {
                        "@type": "ListItem",
                        position: 2,
                        name: category.name,
                        item: `https://www.knotiqrugs.com/category/${slug}`,
                    },
                ],
            },
            {
                "@type": "ItemList",
                "@id": `https://www.knotiqrugs.com/category/${slug}#items`,
                itemListElement: (category.products || []).slice(0, 24).map((p: any, idx: number) => ({
                    "@type": "ListItem",
                    position: idx + 1,
                    url: `https://www.knotiqrugs.com/product/${p.slug}`,
                    name: p.name,
                })),
            },
        ],
    };

    if (categoryFaqs.length > 0) {
        (categorySchema["@graph"] as any[]).push({
            "@type": "FAQPage",
            "@id": `${SITE_URL}/category/${slug}#faq`,
            mainEntity: categoryFaqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: {
                    "@type": "Answer",
                    text: f.answerPlain,
                },
            })),
        });
    }

    const categorySchemaJson = JSON.stringify(categorySchema).replace(/</g, "\\u003c");

    return (
        <div className="bg-[#faf9f6] min-h-screen pt-24">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: categorySchemaJson }}
            />

            {/* --- HERO SECTION --- */}
            <section className="relative h-[25vh] md:h-[35vh] flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0">
                    {category.imageUrl ? (
                        <Image
                            src={category.imageUrl}
                            alt={category.name}
                            fill
                            priority
                            sizes="100vw"
                            quality={85}
                            className="object-cover transition-transform duration-500 ease-out hover:scale-[1.025] motion-reduce:transition-none"
                        />
                    ) : (
                        <div className="w-full h-full bg-stone-900" />
                    )}
                </div>
                <div className="absolute inset-0 bg-black/40" />
                <div className="absolute inset-0 bg-linear-to-t from-stone-900 via-stone-900/40 to-transparent" />

                <div className="relative z-10 text-center px-6 max-w-4xl mx-auto space-y-4 pt-10">
                    <span className="inline-block text-amber-400 text-xs md:text-sm font-bold tracking-[0.3em] uppercase animate-in fade-in slide-in-from-bottom-3 duration-700">
                        Exclusive Collection
                    </span>
                    <h1 className="text-5xl md:text-7xl font-serif font-medium text-white leading-tight animate-in fade-in slide-in-from-bottom-5 duration-700 delay-100 drop-shadow-md">
                        {category.name}
                    </h1>
                </div>
            </section>

            {/* --- BREADCRUMBS & TOP BUYING GUIDE BANNER --- */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3 border-b border-stone-200">
                    <Breadcrumbs
                        items={[
                            { name: "Home", href: "/" },
                            { name: "Rugs", href: "/rugs" },
                            { name: category.name },
                        ]}
                        locale={locale}
                        renderJsonLd={false}
                    />
                    <Link
                        href={getLocalizedPath(guideLink.href, locale as any)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a5a2b] hover:underline"
                    >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Guide: {guideLink.title} →</span>
                    </Link>
                </div>
            </div>

            {/* --- MAIN CONTENT & RUG CATEGORY TABS --- */}
            <CategoryClientView
                products={allRugProducts}
                currentCategorySlug={slug}
                currentCategoryName={category.name}
                isPriceVisible={isPriceVisible}
                clearFilterUrl={clearFilterUrl}
                isRugCategory={isRugCategory}
            />

            {/* --- CATEGORY FAQS --- */}
            {categoryFaqs.length > 0 && (
                <section className="bg-white border-t border-stone-200 py-16 px-4 sm:px-6 lg:px-8 mt-12">
                    <div className="max-w-4xl mx-auto">
                        <div className="text-center mb-10">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-stone-400">
                                Atelier Knowledge
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-serif text-stone-900 mt-1 flex items-center justify-center gap-2">
                                <HelpCircle className="w-6 h-6 text-[#8a5a2b]" />
                                Frequently Asked Questions: {category.name}
                            </h2>
                        </div>
                        <div className="space-y-4">
                            {categoryFaqs.map((faq, idx) => (
                                <div
                                    key={idx}
                                    className="p-5 rounded-2xl bg-stone-50 border border-stone-200"
                                >
                                    <h3 className="font-serif font-semibold text-stone-900 text-base sm:text-lg mb-2">
                                        {faq.question}
                                    </h3>
                                    <div
                                        className="text-stone-600 text-xs sm:text-sm leading-relaxed"
                                        dangerouslySetInnerHTML={{ __html: faq.answerHtml }}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* --- RELATED CATEGORIES HORIZONTAL CROSS-LINKING --- */}
            <section className="bg-[#f7f5f0] border-t border-stone-200 py-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-10">
                        <span className="text-[11px] font-bold uppercase tracking-widest text-stone-400">
                            Weaving Disciplines
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-serif text-stone-900 mt-1">
                            Explore Other Artisan Weaves
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {relatedCategories.map((rel) => (
                            <Link
                                key={rel.slug}
                                href={getLocalizedPath(`/category/${rel.slug}`, locale as any)}
                                className="group block p-6 rounded-2xl bg-white border border-stone-200/80 hover:border-[#8a5a2b] hover:shadow-md transition-all"
                            >
                                <h3 className="font-serif text-lg font-semibold text-stone-900 group-hover:text-[#8a5a2b] transition-colors flex items-center justify-between mb-2">
                                    <span>{rel.name}</span>
                                    <span className="text-stone-400 group-hover:translate-x-1 transition-transform">→</span>
                                </h3>
                                <p className="text-xs text-stone-600 leading-relaxed">
                                    {rel.description}
                                </p>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

        </div>
    );
}