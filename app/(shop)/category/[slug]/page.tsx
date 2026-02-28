import Image from "next/image";
import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/actions/category";
import { getCachedSettings } from "@/lib/cache-helpers";
import FilterSidebar from "@/components/FilterSidebar";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Filter } from "lucide-react";
import ProductGrid from "@/components/frontend/ProductGrid";

interface CategoryPageProps {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
    const { slug } = await params;
    const resolvedSearchParams = await searchParams;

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

    const clearFilterUrl = `/category/${slug}`;

    return (
        <div className="bg-[#faf9f6] min-h-screen pt-24">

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
                            className="object-cover transition-transform duration-1000 hover:scale-105"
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
                    <p className="text-stone-200 text-lg md:text-xl font-light tracking-wide max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-6 duration-700 delay-200">
                        {category.description || `Explore our hand-knotted ${category.name} crafted with timeless artistry.`}
                    </p>
                </div>
            </section>

            {/* --- MAIN CONTENT --- */}
            <div className="container mx-auto px-6 py-12">
                <div className="flex flex-col md:flex-row gap-8 lg:gap-12">

                    {/* LEFT SIDEBAR (Desktop) */}
                    <div className="hidden md:block w-64 lg:w-72 shrink-0 sticky top-32 h-[calc(100vh-8rem)]">
                        <FilterSidebar />
                    </div>

                    {/* MOBILE FILTER */}
                    <div className="md:hidden mb-6 flex justify-between items-center py-4 border-b">
                        <span className="font-serif text-lg">{category.products.length} Products</span>
                        <Sheet>
                            <SheetTrigger asChild>
                                <button className="flex items-center gap-2 bg-stone-900 text-white px-4 py-2 rounded-full text-sm font-medium">
                                    <Filter className="w-4 h-4" /> Filters
                                </button>
                            </SheetTrigger>
                            <SheetContent side="left" className="p-0 w-[80vw]">
                                <SheetTitle className="sr-only">Filters</SheetTitle>
                                <FilterSidebar className="border-none" />
                            </SheetContent>
                        </Sheet>
                    </div>

                    {/* RIGHT PRODUCT GRID (CLIENT COMPONENT) */}
                    <ProductGrid
                        products={category.products}
                        isPriceVisible={isPriceVisible}
                        clearFilterUrl={clearFilterUrl}
                    />

                </div>
            </div>
        </div>
    );
}