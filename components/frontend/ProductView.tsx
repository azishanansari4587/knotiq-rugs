/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useSearchParams, useParams } from "next/navigation";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { Link } from "@/lib/i18n/navigation";
import {
    Minus,
    Plus,
    ShoppingCart,
    Heart,
    Loader2,
    Check,
    Sparkles,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    ChevronDown,
    AlertCircle,
    MessageSquare,
    ShieldCheck,
    Truck,
    Clock,
    RotateCcw,
    Ruler,
    Layers,
} from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { toast } from "sonner";
import RugSizeSelector from "@/components/frontend/RugSizeSelector";
import { SelectedRugSize, formatRugSizeDescription, Shape, resolveEffectivePrice } from "@/lib/rug-sizes";
import { hasPrice, getWhatsAppQuoteUrl, getCustomizeInquiryUrl } from "@/lib/pricing";
import { siteConfig } from "@/lib/siteConfig";

// UI Components
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ClientSafePrice } from "@/components/ui/SafePrice";
import { ProductMilestoneBanner } from "@/components/frontend/ProductMilestoneBanner";

// Lazy-loaded Room Size Guide (SSR enabled for zero layout shift & SEO crawlability)
const RoomSizeGuide = dynamic(() => import("@/components/product/RoomSizeGuide"), {
    ssr: true,
    loading: () => (
        <div className="w-full my-12 p-8 bg-surface border border-line rounded-xs animate-pulse">
            <div className="h-6 bg-stone-200 rounded w-1/3 mb-4" />
            <div className="h-4 bg-stone-100 rounded w-2/3 mb-8" />
            <div className="h-64 bg-stone-100/60 rounded" />
        </div>
    ),
});
import { isSampleOrSwatchSize } from "@/lib/milestone-plan/eligibility";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { useLocale } from "@/lib/i18n/context";
import { useCurrencyStore } from "@/store/currency-store";
import { convertUsdToCurrency, formatMoney } from "@/lib/currency/fx";

// LightGallery Imports
import LightGallery from 'lightgallery/react';
import lgThumbnail from 'lightgallery/plugins/thumbnail';
import lgZoom from 'lightgallery/plugins/zoom';
import lgPager from 'lightgallery/plugins/pager';
import 'lightgallery/css/lightgallery.css';
import 'lightgallery/css/lg-thumbnail.css';
import 'lightgallery/css/lg-zoom.css';
import 'lightgallery/css/lg-pager.css';

// Custom Components
import dynamic from "next/dynamic";
const CustomSizeModal = dynamic(() => import("../admin/product/CustomSizeModal"), { ssr: false });
const RugCustomizer = dynamic(() => import("@/components/customizer/RugCustomizer"), { ssr: false });
import ArtisanCard from "@/components/frontend/ArtisanCard";
import SeeInRoomCard from "@/components/frontend/SeeInRoomCard";
const OrderSwatchModal = dynamic(() => import("@/components/modals/OrderSwatchModal"), { ssr: false });

// Server Actions
import { addToCartAction } from "@/actions/cart";
import { toggleWishlistAction } from "@/actions/wishlist";
import { useCartStore } from "@/store/cart-store";
import { GuestStorage } from "@/lib/guest-storage";

// Types - Custom serialized types for Client Component
import { Product, ProductImage, ProductVariant, ProductSpecification, Category, Collection } from "@prisma/client";


// Serialized variant with number price instead of Decimal
type SerializedProductVariant = Omit<ProductVariant, 'price'> & {
    price: number;
};

// Serialized product with number basePrice instead of Decimal
type SerializedProduct = Omit<Product, 'basePrice' | 'availableShapes'> & {
    basePrice: number;
    careInstructions?: string | null;
    shippingReturns?: string | null;
    availableShapes?: any;
};

interface ProductWithRelations extends SerializedProduct {
    images: ProductImage[];
    variants: SerializedProductVariant[];
    specs: ProductSpecification[];
    category: Category;
    collection: Collection | null;
}

interface SimpleProduct extends SerializedProduct {
    images: ProductImage[];
    variants: SerializedProductVariant[];
}

interface ProductViewProps {
    product: ProductWithRelations;
    otherColors?: SimpleProduct[];
    similarProducts?: SimpleProduct[];
    isInWishlist?: boolean; // Initial wishlist state from server
    isPriceVisible: boolean; // Global price visibility setting
    artisan?: any;
    supportPhone?: string;
    activeOffer?: {
        title: string;
        badgeText: string;
        salePrice: number;
        originalPrice: number;
        offerUrl: string;
    } | null;
}

interface ColorOption {
    name: string;
    inStock: boolean;
    colorCode?: string;
}

interface SizeOption {
    value: string;
    shape?: string | null;
    inStock: boolean;
    stock: number;
}

function getLeadTimeProcess(techniqueOrCategory?: string | null): string {
    if (!techniqueOrCategory) return "Custom Artisan Crafting";
    const t = techniqueOrCategory.toLowerCase();
    if (t.includes("tufted")) return "Custom Hand-Tufting";
    if (t.includes("knotted")) return "Custom Hand-Knotting";
    if (t.includes("loom")) return "Custom Loom Weaving";
    if (t.includes("flat")) return "Custom Flat Weaving";
    return "Custom Artisan Crafting";
}

export default function ProductView({ product, otherColors = [], similarProducts = [], isInWishlist = false, isPriceVisible, artisan, supportPhone, activeOffer = null }: ProductViewProps) {
    const locale = useLocale();
    const isAr = locale === "ar";
    const currency = useCurrencyStore((state) => state.currency);
    const rates = useCurrencyStore((state) => state.rates);
    const convertedSwatchPrice = convertUsdToCurrency(45.0, currency, rates);
    const formattedSwatchPrice = formatMoney(convertedSwatchPrice, currency);

    // Get URL search params
    const searchParams = useSearchParams();
    const params = useParams();
    const currentLocale = (params?.locale as string) || "en";
    const urlSelectedColor = searchParams.get('selectedColor');

    const lightGalleryRef = useRef<any>(null);

    // --- STATE MANAGEMENT ---

    // Loading states
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);
    const [inWishlist, setInWishlist] = useState(isInWishlist);
    const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
    const [isSwatchModalOpen, setIsSwatchModalOpen] = useState(false);

    useEffect(() => {
        if (typeof window !== "undefined" && GuestStorage.isInWishlist(product.id)) {
            setInWishlist(true);
        }
        const handler = () => {
            setInWishlist(GuestStorage.isInWishlist(product.id));
        };
        window.addEventListener("knotiq_wishlist_updated", handler);
        return () => window.removeEventListener("knotiq_wishlist_updated", handler);
    }, [product.id]);

    // 1. Color Logic - Extract unique colors from variants
    const uniqueColors: ColorOption[] = Array.from(
        new Map(
            product.variants.map((v) => [
                v.color,
                {
                    name: v.color,
                    inStock: v.stock > 0,
                    colorCode: v.colorCode || undefined
                }
            ])
        ).values()
    ).filter(c => c.name);

    // Initialize selectedColor with URL param if valid, otherwise use first color
    const getInitialColor = (): string | null => {
        if (uniqueColors.length === 0) return null;

        // Check if URL param exists and is valid
        if (urlSelectedColor && uniqueColors.some(c => c.name === urlSelectedColor)) {
            return urlSelectedColor;
        }

        // Fallback to first color
        return uniqueColors[0].name;
    };

    const [selectedColor, setSelectedColor] = useState<string | null>(getInitialColor());

    // 2. Size Logic - Get sizes based on selected color
    const getSizesForColor = (color: string | null): SizeOption[] => {
        if (!color) return [];
        return product.variants
            .filter((v) => v.color === color)
            .map((v) => ({
                value: v.size,
                shape: (v as any).shape || null,
                inStock: v.stock > 0,
                stock: v.stock,
            }));
    };

    const availableSizes = getSizesForColor(selectedColor);

    // Standard and custom rug size selection
    const [selectedRugSize, setSelectedRugSize] = useState<SelectedRugSize | null>(null);

    const selectedSizeDescription = useMemo(() => {
        if (!selectedRugSize) return null;
        return formatRugSizeDescription({
            shape: selectedRugSize.shape,
            size_ft: !selectedRugSize.isCustom ? selectedRugSize.size_ft : undefined,
            size_cm: !selectedRugSize.isCustom ? selectedRugSize.size_cm : undefined,
            custom: selectedRugSize.isCustom ? selectedRugSize.custom : undefined,
        });
    }, [selectedRugSize]);

    const isSizeReady = Boolean(
        selectedRugSize &&
        (!selectedRugSize.isCustom || (selectedRugSize.custom.width > 0 && selectedRugSize.custom.length > 0))
    );

    // 3. Image Logic - Get images specific to the selected color
    const getColorImages = (colorName: string | null): string[] => {
        const validImages = product.images.filter(img => img.url && img.url.trim() !== "");

        if (!colorName) {
            return validImages.length > 0
                ? validImages.map(i => i.url)
                : ['/placeholder-product.jpg'];
        }

        const specificImages = validImages
            .filter(img => img.color === colorName)
            .map(i => i.url);

        if (specificImages.length === 0) {
            const generalImages = validImages
                .filter(img => !img.color)
                .map(i => i.url);

            return generalImages.length > 0
                ? generalImages
                : validImages.length > 0
                    ? validImages.map(i => i.url)
                    : ['/placeholder-product.jpg'];
        }

        return specificImages;
    };

    const currentImages = useMemo(() => {
        return getColorImages(selectedColor);
    }, [selectedColor, product.images]);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

    // Embla Carousel Hook for Mobile View
    const [mobileEmblaRef, mobileEmblaApi] = useEmblaCarousel({
        loop: false,
        align: "start",
    });

    const desktopThumbsRef = useRef<HTMLDivElement>(null);
    const mobileThumbsRef = useRef<HTMLDivElement>(null);

    // Sync Embla slide with selectedImageIndex on swipe
    const onMobileSelect = useCallback(() => {
        if (!mobileEmblaApi) return;
        const newIndex = mobileEmblaApi.selectedScrollSnap();
        setSelectedImageIndex(newIndex);
    }, [mobileEmblaApi]);

    useEffect(() => {
        if (!mobileEmblaApi) return;
        mobileEmblaApi.on("select", onMobileSelect);
        return () => {
            mobileEmblaApi.off("select", onMobileSelect);
        };
    }, [mobileEmblaApi, onMobileSelect]);

    // Handle thumbnail click on mobile/tablet
    const handleThumbnailClick = (idx: number) => {
        setSelectedImageIndex(idx);
        if (mobileEmblaApi) {
            mobileEmblaApi.scrollTo(idx);
        }
    };

    const isDraggingRef = useRef(false);

    useEffect(() => {
        if (!mobileEmblaApi) return;
        const onPointerDown = () => {
            isDraggingRef.current = false;
        };
        const onScroll = () => {
            isDraggingRef.current = true;
        };
        mobileEmblaApi.on("pointerDown", onPointerDown);
        mobileEmblaApi.on("scroll", onScroll);
        return () => {
            mobileEmblaApi.off("pointerDown", onPointerDown);
            mobileEmblaApi.off("scroll", onScroll);
        };
    }, [mobileEmblaApi]);

    // Handle slide click - only open gallery if not dragging/swiping
    const handleSlideClick = (index: number) => {
        if (isDraggingRef.current) {
            return;
        }
        handleOpenGallery(index);
    };

    // When selectedImageIndex changes externally, scroll Embla
    useEffect(() => {
        if (mobileEmblaApi && mobileEmblaApi.selectedScrollSnap() !== selectedImageIndex) {
            mobileEmblaApi.scrollTo(selectedImageIndex);
        }
    }, [selectedImageIndex, mobileEmblaApi]);

    // Re-initialize Embla when color/images change
    useEffect(() => {
        if (mobileEmblaApi) {
            mobileEmblaApi.reInit();
            mobileEmblaApi.scrollTo(0, true);
        }
    }, [currentImages, mobileEmblaApi]);

    // Scroll active thumbnail into view
    useEffect(() => {
        if (mobileThumbsRef.current) {
            const activeThumb = mobileThumbsRef.current.children[selectedImageIndex] as HTMLElement;
            if (activeThumb) {
                activeThumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
            }
        }
        if (desktopThumbsRef.current) {
            const activeThumb = desktopThumbsRef.current.children[selectedImageIndex] as HTMLElement;
            if (activeThumb) {
                activeThumb.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
        }
    }, [selectedImageIndex]);

    // 4. Quantity & Price
    const [quantity, setQuantity] = useState(1);

    const { price, variant: currentVariant } = useMemo(() => {
        return resolveEffectivePrice({
            basePrice: product.basePrice,
            variants: product.variants,
            color: selectedColor,
            selectedSize: selectedRugSize,
            availableShapes: (product as any).availableShapes,
        });
    }, [product.basePrice, product.variants, selectedColor, selectedRugSize, (product as any).availableShapes]);

    const isOutOfStock = currentVariant ? currentVariant.stock <= 0 : false;

    // Single source of truth: does this product have an active, purchasable price?
    const isPriced = useMemo(() => {
        return hasPrice(price, isPriceVisible);
    }, [price, isPriceVisible]);

    // Prefilled WhatsApp quote URL
    const whatsAppQuoteUrl = useMemo(() => {
        return getWhatsAppQuoteUrl({
            productName: product.name,
            sizeDescription: selectedSizeDescription,
            shape: selectedRugSize?.shape,
            color: selectedColor,
        });
    }, [product.name, selectedSizeDescription, selectedRugSize?.shape, selectedColor]);

    // Secondary inquiry link to /customize-inquiry
    const customizeInquiryUrl = useMemo(() => {
        return getCustomizeInquiryUrl({
            productName: product.name,
            sizeDescription: selectedSizeDescription,
            shape: selectedRugSize?.shape,
            color: selectedColor,
        });
    }, [product.name, selectedSizeDescription, selectedRugSize?.shape, selectedColor]);

    // Specifications with old single sample/swatch size relabeled to "Sample size"
    const displaySpecs = useMemo(() => {
        const rawSpecs = [...(product.specs || [])];
        const mapped = rawSpecs.map((s) => {
            if (/^size$/i.test(s.name.trim())) {
                return { ...s, name: "Sample size" };
            }
            return s;
        });

        // If product has a sample/swatch variant and no "Sample size" is in specs
        const sampleVariant = product.variants.find(
            (v) => v.size && (v.size.includes('"') || /sample|swatch/i.test((v as any).shape || ""))
        );
        if (sampleVariant && !mapped.some((s) => /sample\s*size/i.test(s.name))) {
            mapped.push({
                id: "sample-swatch-size",
                name: "Sample size",
                value: sampleVariant.size,
                productId: product.id,
            });
        }
        return mapped;
    }, [product.specs, product.variants, product.id]);

    // Overview Specifications
    const cleanPileHeight = (val?: string | null) => {
        if (!val) return null;
        return val.replace(/~/g, "–").replace(/(\d+)\s*[-–]\s*(\d+)\s*mm/gi, "$1–$2 mm");
    };

    const constructionValue =
        product.specs?.find(s => /construction|technique|weave/i.test(s.name))?.value
        || product.category?.name?.replace(/ Rugs?$/i, "")
        || "Handcrafted";
    const materialValue =
        product.specs?.find(s => /material/i.test(s.name))?.value || "100% Pure New Zealand Wool";
    const rawPileHeight =
        product.specs?.find(s => /pile\s*height|thickness/i.test(s.name))?.value;
    const pileHeightValue = cleanPileHeight(rawPileHeight);
    const originValue =
        product.specs?.find(s => /origin/i.test(s.name))?.value || "Bhadohi, Uttar Pradesh, India";
    const kpsiValue =
        /knotted/i.test(constructionValue)
            ? product.specs?.find(s => /kpsi|knots?\s*(?:per)?\s*(?:sq|square)?\s*(?:in|inch)?/i.test(s.name))?.value
            : null;

    // Overview Specifications List (Technique, Material, Pile Height, Origin) - strictly omit null/empty specs
    const overviewSpecs = useMemo(() => {
        const list = [
            { id: "spec-technique", name: "Technique", value: constructionValue },
            { id: "spec-material", name: "Material", value: materialValue },
        ];
        if (pileHeightValue) {
            list.push({ id: "spec-pile", name: "Pile Height", value: pileHeightValue });
        }
        if (kpsiValue) {
            list.push({ id: "spec-kpsi", name: "Knots Per Sq Inch", value: kpsiValue });
        }
        list.push({ id: "spec-origin", name: "Artisan Origin", value: originValue });
        return list;
    }, [constructionValue, materialValue, pileHeightValue, kpsiValue, originValue]);

    // Dynamic Image Alt Text helper resolving from product.images[] data
    const getImageAltText = (url: string, idx: number) => {
        const matched = product.images.find(i => i.url === url);
        if (matched?.altText && matched.altText.trim().length > 3) {
            return matched.altText.trim();
        }
        return idx === 0
            ? `${product.name} - ${constructionValue} ${materialValue} rug`
            : `${product.name} - ${constructionValue} ${materialValue} rug - view ${idx + 1}`;
    };

    // --- EFFECTS ---

    // Reset size and image when color changes
    // useEffect(() => {
    //     const newSizes = getSizesForColor(selectedColor);
    //     if (newSizes.length > 0 && (!selectedSize || !newSizes.find(s => s.value === selectedSize))) {
    //         setSelectedSize(newSizes[0].value);
    //     }
    //     setSelectedImageIndex(0);
    //     // eslint-disable-next-line react-hooks/exhaustive-deps
    // }, [selectedColor]);
    // Reset image when color changes
    useEffect(() => {
        setSelectedImageIndex(0);
    }, [selectedColor]);

    // --- HANDLERS ---

    const handleOpenGallery = (index: number) => {
        if (lightGalleryRef.current) {
            lightGalleryRef.current.instance.openGallery(index);
        }
    };

    const handleAddToCart = async () => {
        // Validation
        if (!selectedRugSize) {
            toast.error("Please select a size first");
            return;
        }

        if (selectedRugSize.isCustom && (!selectedRugSize.custom.width || !selectedRugSize.custom.length)) {
            toast.error("Please enter your custom width and length measurements");
            return;
        }

        if (!selectedColor && uniqueColors.length > 0) {
            toast.error("Please select a color");
            return;
        }

        setIsAddingToCart(true);

        try {
            const result = await addToCartAction({
                productId: product.id,
                color: selectedColor || undefined,
                size: selectedSizeDescription || undefined,
                shape: selectedRugSize.shape,
                quantity: quantity,
            });

            if (result.success) {
                toast.success(result.message || "Added to your Bag!");
                useCartStore.getState().syncCartCount();
                setQuantity(1);
            } else if (result.requiresAuth) {
                // Seamlessly save to guest quote list
                GuestStorage.addToQuoteList({
                    productId: product.id,
                    name: product.name,
                    slug: product.slug,
                    image: product.images?.[0]?.url,
                    price: Number(price),
                    size: selectedSizeDescription || "Standard",
                    color: selectedColor || "Default",
                    quantity: quantity,
                });
                toast.success("Added to your Shopping Bag!");
                setQuantity(1);
            } else {
                toast.error(result.error || "Failed to add to quote list");
            }
        } catch (error) {
            // Guest fallback
            GuestStorage.addToQuoteList({
                productId: product.id,
                name: product.name,
                slug: product.slug,
                image: product.images?.[0]?.url,
                price: Number(price),
                size: selectedSizeDescription || "Standard",
                color: selectedColor || "Default",
                quantity: quantity,
            });
            toast.success("Added to your Shopping Bag!");
            setQuantity(1);
        } finally {
            setIsAddingToCart(false);
        }
    };

    const handleAddToWishlist = async () => {
        setIsTogglingWishlist(true);

        const previousState = inWishlist;
        setInWishlist(!inWishlist);

        try {
            const result = await toggleWishlistAction(product.id);

            if (result.success) {
                toast.success(result.message || "Wishlist updated");
                setInWishlist(result.isAdded || false);
            } else if (result.requiresAuth) {
                const isNowAdded = GuestStorage.toggleWishlist({
                    productId: product.id,
                    name: product.name,
                    slug: product.slug,
                    image: product.images?.[0]?.url,
                    price: Number(product.basePrice),
                });
                setInWishlist(isNowAdded);
                toast.success(isNowAdded ? "Added to your Wishlist" : "Removed from your Wishlist");
            } else {
                setInWishlist(previousState);
                toast.error(result.error || "Failed to update wishlist");
            }
        } catch (error) {
            const isNowAdded = GuestStorage.toggleWishlist({
                productId: product.id,
                name: product.name,
                slug: product.slug,
                image: product.images?.[0]?.url,
                price: Number(product.basePrice),
            });
            setInWishlist(isNowAdded);
            toast.success(isNowAdded ? "Added to your Wishlist" : "Removed from your Wishlist");
        } finally {
            setIsTogglingWishlist(false);
        }
    };

    return (
        <div className=" bg-white">
            {/* Breadcrumb */}
            <div className="container mx-auto px-4 pt-32 pb-4 mb-8 border-b border-stone-200">
                <Breadcrumbs
                    items={[
                        { name: "Home", href: "/" },
                        { name: "Rugs", href: "/rugs" },
                        ...(product.category ? [{ name: product.category.name, href: `/category/${product.category.slug}` }] : []),
                        { name: product.name },
                    ]}
                    locale={currentLocale}
                    renderJsonLd={false}
                />
            </div>
            {/* <Separator /> */}

            <div className="container mx-auto px-4 lg:px-8">

                {/* =========================================================
                    SECTION 1: MAIN PRODUCT VIEW (2-Column Grid)
                   ========================================================= */}
                {/* Parent Grid ko 5 columns mein divide kiya */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 xl:gap-16 mb-20">

                    {/* --- LEFT: GALLERY (60% Area -> col-span-3) --- */}
                    <div className="lg:col-span-3 lg:sticky lg:top-24 lg:self-start">
                        {/* =========================================
                            A. MOBILE & TABLET CAROUSEL VIEW (< lg screens)
                           ========================================= */}
                        <div className="block lg:hidden">
                            {/* Embla Carousel Viewport with absolute inset-0 for guaranteed dimensions */}
                            <div className="relative rounded-2xl overflow-hidden bg-stone-100 aspect-square shadow-sm w-full max-w-xl mx-auto sm:max-w-2xl lg:max-w-none">
                                <div className="absolute inset-0 overflow-hidden" ref={mobileEmblaRef}>
                                    <div className="flex h-full w-full touch-pan-y">
                                        {currentImages.map((img, idx) => (
                                            <div
                                                key={idx}
                                                className="relative flex-[0_0_100%] min-w-0 h-full cursor-zoom-in select-none"
                                                onClick={() => handleSlideClick(idx)}
                                                onContextMenu={(e) => e.preventDefault()}
                                            >
                                                <Image
                                                    src={getOptimizedImageUrl(img, { width: 1000 })}
                                                    alt={getImageAltText(img, idx)}
                                                    fill
                                                    sizes="(max-width: 1024px) 100vw, 60vw"
                                                    priority={idx === 0}
                                                    loading={idx === 0 ? "eager" : "lazy"}
                                                    className="object-cover select-none"
                                                    draggable={false}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Prev / Next Chevrons on Mobile Carousel */}
                                {currentImages.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                mobileEmblaApi?.scrollPrev();
                                            }}
                                            disabled={selectedImageIndex === 0}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/85 backdrop-blur-md border border-stone-200/80 flex items-center justify-center text-stone-800 shadow-sm transition-all disabled:opacity-0 active:scale-95 cursor-pointer"
                                            aria-label="Previous image"
                                        >
                                            <ChevronLeft className="w-5 h-5" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                mobileEmblaApi?.scrollNext();
                                            }}
                                            disabled={selectedImageIndex === currentImages.length - 1}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/85 backdrop-blur-md border border-stone-200/80 flex items-center justify-center text-stone-800 shadow-sm transition-all disabled:opacity-0 active:scale-95 cursor-pointer"
                                            aria-label="Next image"
                                        >
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                    </>
                                )}

                                {/* Image Counter Badge */}
                                {currentImages.length > 1 && (
                                    <div className="absolute bottom-3 right-3 z-10 bg-stone-900/70 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-1 rounded-full tracking-wider shadow-sm select-none">
                                        {selectedImageIndex + 1} / {currentImages.length}
                                    </div>
                                )}
                            </div>

                            {/* Mobile / Tablet Thumbnails Strip (Scrollbar Completely Hidden) */}
                            {currentImages.length > 1 && (
                                <div
                                    ref={mobileThumbsRef}
                                    className="flex gap-2.5 sm:gap-3.5 overflow-x-auto scrollbar-hide no-scrollbar py-3 px-1 items-center justify-start sm:justify-center mt-2 max-w-xl mx-auto sm:max-w-2xl"
                                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                                >
                                    {currentImages.map((img, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => handleThumbnailClick(idx)}
                                            className={cn(
                                                "relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border transition-all duration-200 cursor-pointer",
                                                selectedImageIndex === idx
                                                    ? "border-stone-900 ring-2 ring-stone-900 ring-offset-2 scale-102"
                                                    : "border-stone-200 opacity-60 hover:opacity-100"
                                            )}
                                        >
                                            <Image
                                                src={getOptimizedImageUrl(img, { width: 160, height: 160, crop: "fill" })}
                                                alt={`${getImageAltText(img, idx)} thumbnail`}
                                                fill
                                                sizes="(max-width: 640px) 64px, 80px"
                                                loading="lazy"
                                                className="object-cover select-none"
                                                draggable={false}
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* =========================================
                            B. DESKTOP GALLERY VIEW (lg+ screens)
                           ========================================= */}
                        <div className="hidden lg:flex gap-4 items-start">
                            {/* Thumbnails Column (No Scrollbar, Sleek Up/Down buttons if needed) */}
                            <div className="relative flex flex-col items-center w-24 shrink-0">
                                {currentImages.length > 4 && (
                                    <button
                                        type="button"
                                        onClick={() => desktopThumbsRef.current?.scrollBy({ top: -140, behavior: "smooth" })}
                                        className="w-full py-1.5 mb-1 flex items-center justify-center text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors"
                                        aria-label="Scroll thumbnails up"
                                    >
                                        <ChevronUp className="w-4 h-4" />
                                    </button>
                                )}

                                <div
                                    ref={desktopThumbsRef}
                                    className="flex flex-col gap-3 overflow-y-auto max-h-[560px] w-full scrollbar-hide no-scrollbar py-0.5"
                                    style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                                >
                                    {currentImages.map((img, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setSelectedImageIndex(idx)}
                                            onContextMenu={(e) => e.preventDefault()}
                                            className={cn(
                                                "relative shrink-0 w-24 h-24 border rounded-xl overflow-hidden transition-all duration-200 group/thumb",
                                                selectedImageIndex === idx
                                                    ? "border-stone-900 ring-2 ring-stone-900 ring-offset-2 shadow-sm"
                                                    : "border-stone-200 opacity-70 hover:opacity-100 hover:border-stone-400"
                                            )}
                                        >
                                            <Image
                                                src={getOptimizedImageUrl(img, { width: 200, height: 200, crop: "fill" })}
                                                alt={`${getImageAltText(img, idx)} thumbnail`}
                                                fill
                                                sizes="96px"
                                                loading="lazy"
                                                className="object-cover select-none group-hover/thumb:scale-[1.025] transition-transform duration-300 ease-out motion-reduce:transition-none"
                                                draggable={false}
                                            />
                                        </button>
                                    ))}
                                </div>

                                {currentImages.length > 4 && (
                                    <button
                                        type="button"
                                        onClick={() => desktopThumbsRef.current?.scrollBy({ top: 140, behavior: "smooth" })}
                                        className="w-full py-1.5 mt-1 flex items-center justify-center text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors"
                                        aria-label="Scroll thumbnails down"
                                    >
                                        <ChevronDown className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            {/* Main Large Image */}
                            <div
                                className="flex-1 relative aspect-square bg-stone-50 rounded-2xl overflow-hidden cursor-zoom-in group shadow-xs border border-stone-100"
                                onClick={() => handleOpenGallery(selectedImageIndex)}
                                onContextMenu={(e) => e.preventDefault()}
                            >
                                <Image
                                    src={getOptimizedImageUrl(currentImages[selectedImageIndex] || '/placeholder-product.jpg', { width: 1200 })}
                                    alt={getImageAltText(currentImages[selectedImageIndex] || "", selectedImageIndex)}
                                    fill
                                    sizes="60vw"
                                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none select-none"
                                    priority
                                    draggable={false}
                                />

                                {/* Subtle Desktop Counter Pill */}
                                {currentImages.length > 1 && (
                                    <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-md text-stone-800 text-xs font-medium px-3 py-1 rounded-full shadow-xs border border-stone-200/50">
                                        {selectedImageIndex + 1} / {currentImages.length}
                                    </div>
                                )}

                                {/* Zoom Hint */}
                                <div className="absolute bottom-4 right-4 bg-white/85 backdrop-blur-md p-2.5 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none text-stone-700">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /><path d="M11 8v6" /><path d="M8 11h6" /></svg>
                                </div>
                            </div>
                        </div>

                        {/* LightGallery Instance */}
                        <LightGallery
                            onInit={(ref) => (lightGalleryRef.current = ref)}
                            dynamic
                            dynamicEl={currentImages.map((img) => ({
                                src: img,
                                thumb: img,
                            }))}
                            plugins={[lgThumbnail, lgZoom, lgPager]}
                            elementClassNames="hidden"
                            download={false}
                            enableDrag={false}
                            enableSwipe={true}
                        />

                        {/* Physical Swatch Strike-Off Banner */}
                        <div className="mt-4 p-4 bg-surface border border-line rounded-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-accent-navy/10 text-accent-navy flex items-center justify-center shrink-0 mt-0.5">
                                    <Sparkles className="w-4 h-4" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-ink">
                                        {isAr ? "عاين ملمس الصوف الطبيعي تحت إضاءة منزلك" : "Feel the natural wool texture in your room lighting"}
                                    </p>
                                    <p className="text-[11px] text-ink-muted mt-0.5">
                                        {isAr ? `اطلب عينة قماش حقيقية 18″ × 18″ (${formattedSwatchPrice} · تُخصم بالكامل عند طلب السجادة)` : `Order an authentic 18″ × 18″ physical strike-off swatch (${formattedSwatchPrice} · 100% credited toward your rug)`}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsSwatchModalOpen(true)}
                                className="px-4 py-2 bg-ink text-bg text-[11px] font-medium uppercase tracking-wider rounded-xs hover:bg-ink/90 transition-colors shrink-0 cursor-pointer shadow-xs self-start sm:self-auto"
                            >
                                {isAr ? "طلب عينة" : "Order Swatch"}
                            </button>
                        </div>
                    </div>

                    {/* --- RIGHT: PRODUCT INFO (40% Area -> col-span-2) --- */}
                    <div className="flex flex-col space-y-6 lg:col-span-2">
                        {/* Collection Name (Conditional) */}
                        {product.collection && (
                            <div className="text-xs uppercase tracking-widest text-stone-500 font-medium">
                                {product.collection.name}
                            </div>
                        )}

                        {/* Title & Price */}
                        <div>
                            {activeOffer && (
                                <div className="mb-2">
                                    <Link
                                        href={activeOffer.offerUrl}
                                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-stone-900 text-amber-300 border border-amber-400/30 text-[11px] font-mono uppercase tracking-wider font-semibold rounded-xs hover:bg-stone-800 transition-colors"
                                    >
                                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                                        <span>{activeOffer.badgeText} · {activeOffer.title}</span>
                                    </Link>
                                </div>
                            )}

                            <h1 className="text-3xl lg:text-4xl font-serif font-medium text-stone-900 leading-tight">
                                {product.name}
                            </h1>
                            <div className="mt-3 flex items-baseline gap-3">
                                {isPriced ? (
                                    activeOffer && activeOffer.salePrice < price ? (
                                        <>
                                            <ClientSafePrice
                                                amount={activeOffer.salePrice}
                                                isPriceVisible={true}
                                                className="text-2xl font-serif font-semibold text-emerald-800"
                                            />
                                            <ClientSafePrice
                                                amount={price}
                                                isPriceVisible={true}
                                                className="text-lg font-serif text-stone-400 line-through"
                                            />
                                            <span className="text-xs text-stone-500 font-sans">
                                                {isAr ? "(شامل جميع الضرائب)" : "(Incl. of all taxes)"}
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <ClientSafePrice
                                                amount={price}
                                                isPriceVisible={true}
                                                className="text-2xl font-serif font-semibold text-stone-900"
                                            />
                                            <span className="text-xs text-stone-500 font-sans">
                                                (Incl. of all taxes)
                                            </span>
                                        </>
                                    )
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl font-serif font-medium text-ink">
                                            {isAr ? "السعر عند الطلب" : "Price on Request"}
                                        </span>
                                        <span className="text-xs text-ink-muted">
                                            &bull; {isAr ? "عرض سعر خاص" : "Bespoke quote"}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Milestone 3-Stage Payment Banner */}
                            <ProductMilestoneBanner
                                price={activeOffer && activeOffer.salePrice < price ? activeOffer.salePrice : price}
                                isPriced={isPriced}
                                isCustomSize={Boolean(selectedRugSize?.isCustom || selectedSizeDescription?.toLowerCase().includes("custom"))}
                                isSampleSize={Boolean(
                                    (selectedRugSize && !selectedRugSize.isCustom && isSampleOrSwatchSize(selectedRugSize.size_ft)) ||
                                    (selectedRugSize && !selectedRugSize.isCustom && isSampleOrSwatchSize(selectedRugSize.size_cm)) ||
                                    isSampleOrSwatchSize(selectedSizeDescription)
                                )}
                            />

                            {/* Free Worldwide Shipping & Export Lead Time Clarity */}
                            <div className="mt-4 p-4 rounded-xs bg-surface border border-line flex flex-col gap-2.5 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="inline-flex items-center gap-2 font-medium text-ink">
                                        <Truck className="w-4 h-4 text-accent-navy" />
                                        {isAr ? "شحن دولي سريع مجاني 100%" : "100% Free Worldwide Express Shipping"}
                                    </span>
                                    <span className="text-[11px] font-medium text-ink-muted bg-bg px-2.5 py-0.5 rounded-xs border border-line">
                                        {isAr ? "جميع الدول" : "All Countries"}
                                    </span>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-ink-muted border-t border-line/70 pt-2">
                                    <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                                        <Clock className="w-3.5 h-3.5 text-accent-navy shrink-0" />
                                        <span>Production &amp; Lead Time:</span>
                                        <span className="font-normal text-ink-muted">
                                            {product.fulfillmentType === "Ready to ship"
                                                ? "5–7 Days Doorstep Express"
                                                : `${product.deliveryProcess || (constructionValue?.toLowerCase().includes("knotted") ? "3–6 Weeks" : "2–4 Weeks")} ${getLeadTimeProcess(constructionValue)}`}
                                        </span>
                                    </span>
                                    <span className="text-ink-muted">
                                        DHL / FedEx Insured Transit
                                    </span>
                                </div>
                                {siteConfig.homeTrial.enabled && siteConfig.homeTrial.regions.length > 0 && (
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-ink-muted border-t border-line/70 pt-2">
                                        <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                                            <Sparkles className="w-3.5 h-3.5 text-accent-terracotta shrink-0" />
                                            <span>Home Trial:</span>
                                            <span className="font-medium text-ink">
                                                Available in {siteConfig.homeTrial.regions.join(", ")}
                                            </span>
                                        </span>
                                        <a
                                            href={`https://wa.me/971544829117?text=${encodeURIComponent(`Hi Knotiq Rugs, I would like to book a home trial for: ${product.name}${selectedSizeDescription ? ` (${selectedSizeDescription})` : ""}`)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 font-medium text-accent-navy hover:underline"
                                        >
                                            Inquire via Concierge →
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Overview Section - Styled identically to Details section without collapsible trigger / minus icon, displaying the 4 key overview items */}
                        <div className="pt-2">
                            <div className="flex items-center justify-between pb-2.5 border-b border-stone-200">
                                <span className="font-semibold text-stone-900 text-sm tracking-wider uppercase">
                                    {isAr ? "نظرة عامة والمواصفات" : "OVERVIEW"}
                                </span>
                            </div>

                            <div className="flex flex-col gap-3 text-sm pt-3">
                                {overviewSpecs.map((spec) => (
                                    <div
                                        key={spec.id || spec.name}
                                        className="flex items-center justify-between border-b border-stone-100 pb-2.5 last:border-0"
                                    >
                                        {/* Name Left Side */}
                                        <span className="font-semibold text-stone-700">
                                            {spec.name}
                                        </span>

                                        {/* Value Right Side */}
                                        <span className="text-stone-600 font-medium text-right max-w-[65%]">
                                            {spec.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator className="bg-stone-200" />

                        {/* Standard Rug Size & Shape Selector */}
                        <div id="pdp-size-selector-anchor" className="scroll-mt-28">
                            <RugSizeSelector
                                productId={product.id}
                                productName={product.name}
                                availableShapes={(product as any).availableShapes}
                                selectedSize={selectedRugSize}
                                onSizeSelect={setSelectedRugSize}
                                basePrice={product.basePrice}
                                variants={product.variants}
                                selectedColor={selectedColor}
                                isPriceVisible={isPriceVisible}
                            />
                        </div>

                        {/* Quantity Selector */}
                        <div className="flex items-center justify-between p-3.5 bg-surface border border-line rounded-xs">
                            <label htmlFor="pdp-quantity" className="text-xs font-medium uppercase tracking-wider text-ink">
                                {isAr ? "الكمية" : "Quantity"}
                            </label>
                            <div className="w-24">
                                <Select
                                    value={String(quantity)}
                                    onValueChange={(val) => setQuantity(Number(val))}
                                >
                                    <SelectTrigger id="pdp-quantity" aria-label="Select quantity" className="w-full h-10 bg-bg border-line text-xs font-medium">
                                        <SelectValue placeholder="1" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-60">
                                        {Array.from({ length: 20 }, (_, i) => i + 1).map((num) => (
                                            <SelectItem key={num} value={String(num)}>
                                                {num}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Rug Color Customizer Modal */}
                        <RugCustomizer
                            isOpen={isCustomizerOpen}
                            onClose={() => setIsCustomizerOpen(false)}
                            product={{
                                id: product.id,
                                name: product.name,
                                basePrice: Number(product.basePrice),
                                images: product.images,
                                dominantColors: (product as any).dominantColors,
                            }}
                            isPriceVisible={isPriceVisible}
                        />

                        {/* Disabled Notice */}
                        {!isSizeReady && (
                            <div className="text-xs text-amber-800 bg-amber-50/90 border border-amber-200 px-3.5 py-2.5 rounded-lg flex items-center gap-2 font-medium">
                                <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
                                <span>
                                    {isPriced
                                        ? "Please select a size above to enable Add to Cart."
                                        : "Select your desired dimensions above to prefill your bespoke quote."}
                                </span>
                            </div>
                        )}

                        {/* Unified Action Suite */}
                        <div className="space-y-3 pt-1">
                            {isPriced ? (
                                <div className="grid grid-cols-4 gap-3">
                                    {/* Add to Cart (Takes 3/4 space) */}
                                    <Button
                                        size="lg"
                                        className="col-span-3 w-full h-14 text-xs sm:text-sm uppercase tracking-wider font-medium bg-ink hover:bg-ink/90 text-bg rounded-xs transition-all flex items-center justify-center gap-2 disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed cursor-pointer shadow-xs"
                                        onClick={handleAddToCart}
                                        disabled={!isSizeReady || isOutOfStock || isAddingToCart}
                                    >
                                        {isAddingToCart ? (
                                            <>
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                                {isAr ? "جاري الإضافة..." : "Adding..."}
                                            </>
                                        ) : !isSizeReady ? (
                                            isAr ? "يرجى اختيار المقاس للإضافة" : "Choose a size to add to cart"
                                        ) : isOutOfStock ? (
                                            isAr ? "غير متوفر حالياً" : "Out of stock"
                                        ) : (
                                            <>
                                                <ShoppingCart className="h-5 w-5" />
                                                {isAr ? "إضافة إلى حقيبة التسوق" : "Add to cart"}
                                            </>
                                        )}
                                    </Button>

                                    {/* Wishlist */}
                                    <Button
                                        size="lg"
                                        variant="outline"
                                        className={cn(
                                            "col-span-1 w-full h-14 border-line bg-surface hover:bg-surface-elevated rounded-xs transition-all flex items-center justify-center cursor-pointer",
                                            inWishlist
                                                ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                                                : "text-ink hover:text-red-600 hover:border-red-200"
                                        )}
                                        onClick={handleAddToWishlist}
                                        disabled={isTogglingWishlist}
                                        title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                                    >
                                        {isTogglingWishlist ? (
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                        ) : (
                                            <Heart className={cn("h-5 w-5", inWishlist && "fill-current text-red-600")} />
                                        )}
                                    </Button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-4 gap-3">
                                    {/* Primary CTA: Request a Quote (WhatsApp) */}
                                    <a
                                        href={whatsAppQuoteUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="col-span-3 w-full h-14 text-xs sm:text-sm bg-ink hover:bg-ink/90 text-bg font-medium uppercase tracking-wider rounded-xs transition-all flex items-center justify-center gap-2.5 shadow-xs active:scale-[0.99] cursor-pointer"
                                    >
                                        <MessageSquare className="w-4 h-4 text-emerald-400" />
                                        <span>{isAr ? "طلب عرض سعر" : "Request a quote"}</span>
                                    </a>

                                    {/* Wishlist */}
                                    <Button
                                        size="lg"
                                        variant="outline"
                                        className={cn(
                                            "col-span-1 w-full h-14 border-line bg-surface hover:bg-surface-elevated rounded-xs transition-all flex items-center justify-center cursor-pointer",
                                            inWishlist
                                                ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                                                : "text-ink hover:text-red-600 hover:border-red-200"
                                        )}
                                        onClick={handleAddToWishlist}
                                        disabled={isTogglingWishlist}
                                        title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                                    >
                                        {isTogglingWishlist ? (
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                        ) : (
                                            <Heart className={cn("h-5 w-5", inWishlist && "fill-current text-red-600")} />
                                        )}
                                    </Button>
                                </div>
                            )}

                            {/* Secondary Actions: Order Swatch ($25 Refundable) + Bespoke Sizing Inquiry */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setIsSwatchModalOpen(true)}
                                    className="w-full h-12 border border-line bg-surface hover:bg-surface-elevated text-ink text-xs font-medium uppercase tracking-wider rounded-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                                >
                                    <Sparkles className="w-3.5 h-3.5 text-accent-navy" />
                                    <span>{isAr ? `طلب عينة ألوان (${formattedSwatchPrice}، مستردة)` : `Order a swatch (${formattedSwatchPrice}, refundable)`}</span>
                                </button>

                                <Link
                                    href={customizeInquiryUrl}
                                    className="w-full h-12 border border-line bg-surface hover:bg-surface-elevated text-ink text-xs font-medium uppercase tracking-wider rounded-xs transition-colors flex items-center justify-center gap-2 text-center shadow-2xs"
                                >
                                    <Ruler className="w-3.5 h-3.5 text-ink-muted" />
                                    <span>{isAr ? "طلب تفصيل بمقاسات خاصة" : "Inquire for bespoke sizing"}</span>
                                </Link>
                            </div>

                            <div className="text-center pt-0.5">
                                <p className="text-[11px] text-ink-muted">
                                    Bespoke dimensions and custom palettes handcrafted to order in Bhadohi
                                </p>
                            </div>
                        </div>

                        {/* See This Rug In Your Room WhatsApp Feature */}

                                                <SeeInRoomCard
                            productId={product.id}
                            productSlug={product.slug}
                            productName={product.name}
                            productImage={currentImages[0] || product.images[0]?.url}
                            selectedSize={selectedSizeDescription || undefined}
                            availableSizes={product.variants?.map((v: any) => v.size).filter(Boolean)}
                            phone={supportPhone}
                        />

                        <Separator className="bg-stone-200" />

                        {/* Accordions */}
                        <Accordion type="single" collapsible className="w-full" defaultValue="specs">

                            {/* Description */}
                            <AccordionItem value="description" className="border-stone-200">
                                <AccordionTrigger className="group flex flex-1 items-center justify-between py-4 font-medium transition-all hover:text-stone-700 text-sm [&>svg:not(.custom-icon)]:hidden">
                                    <span className="font-semibold text-stone-900">{isAr ? "الوصف" : "DESCRIPTION"}</span>

                                    {/* 👇 PLUS ICON */}
                                    <Plus className="custom-icon h-4 w-4 shrink-0 text-stone-900 group-data-[state=open]:hidden" />

                                    {/* 👇 MINUS ICON */}
                                    <Minus className="custom-icon h-4 w-4 shrink-0 text-stone-900 hidden group-data-[state=open]:block" />
                                </AccordionTrigger>

                                <AccordionContent forceMount className="text-stone-600 leading-relaxed space-y-2 pt-2">
                                    <p>{product.description}</p>
                                </AccordionContent>
                            </AccordionItem>

                            {/* Specifications */}
                            {displaySpecs.length > 0 && (
                                <AccordionItem value="specs" className="border-stone-200" >
                                    <AccordionTrigger className="group flex flex-1 items-center justify-between py-4 font-medium transition-all hover:text-stone-700 text-sm [&>svg:not(.custom-icon)]:hidden">
                                        <span className="font-semibold text-stone-900">{isAr ? "المواصفات والتفاصيل" : "DETAILS"}</span>

                                        {/* 👇 PLUS ICON (Closed hone par dikhega) */}
                                        <Plus className="custom-icon h-4 w-4 shrink-0 text-stone-900 group-data-[state=open]:hidden" />

                                        {/* 👇 MINUS ICON (Open hone par dikhega) */}
                                        <Minus className="custom-icon h-4 w-4 shrink-0 text-stone-900 hidden group-data-[state=open]:block" />
                                    </AccordionTrigger>

                                    <AccordionContent>
                                        <div className="flex flex-col gap-3 text-sm pt-3">
                                            {displaySpecs.map((spec) => {
                                                const isSize = /sample\s*size|^size$/i.test(spec.name.trim());
                                                return (
                                                    <div
                                                        key={spec.id || spec.name}
                                                        className="flex flex-col border-b border-stone-100 pb-2.5 last:border-0"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-semibold text-stone-700">
                                                                {isSize ? "Sample size" : spec.name}
                                                            </span>
                                                            <span className="text-stone-600 font-medium text-right">
                                                                {spec.value}
                                                            </span>
                                                        </div>
                                                        {isSize && (
                                                            <span className="text-[11px] text-amber-900 font-medium pt-0.5 text-right">
                                                                Custom sizes and shapes on request
                                                            </span>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            )}

                            {/* Care Instructions */}
                            <AccordionItem value="care" className="border-stone-200">
                                <AccordionTrigger className="group flex flex-1 items-center justify-between py-4 font-medium transition-all hover:text-stone-700 text-sm [&>svg:not(.custom-icon)]:hidden">
                                    <span className="font-semibold text-stone-900">CARE & MAINTENANCE</span>

                                    {/* 👇 PLUS ICON */}
                                    <Plus className="custom-icon h-4 w-4 shrink-0 text-stone-900 group-data-[state=open]:hidden" />

                                    {/* 👇 MINUS ICON */}
                                    <Minus className="custom-icon h-4 w-4 shrink-0 text-stone-900 hidden group-data-[state=open]:block" />
                                </AccordionTrigger>

                                <AccordionContent forceMount className="text-stone-600 leading-relaxed space-y-2 pt-2 text-xs sm:text-sm">
                                    {product.careInstructions ? (
                                        <div className="whitespace-pre-line">
                                            {product.careInstructions}
                                        </div>
                                    ) : (
                                        <>
                                            <p>• Professional cleaning recommended for deep stains every 3–5 years</p>
                                            <p>• Vacuum regularly using suction-only nozzle without a rotating beater bar</p>
                                            <p>• Blot spills immediately with a clean, un-dyed cotton cloth (do not rub)</p>
                                            <p>• Rotate rug 180° periodically to ensure even wear across footpaths</p>
                                            <p>• Use a premium non-slip rug pad to cushion and protect backing</p>
                                        </>
                                    )}
                                    <div className="pt-2">
                                        <Link 
                                            href="/care-guide" 
                                            className="inline-flex items-center gap-1 text-xs text-ink font-medium underline underline-offset-4 hover:text-accent-terracotta transition-colors"
                                        >
                                            <span>Explore per-construction care guide &amp; emergency stain SOS</span>
                                            <span>&rarr;</span>
                                        </Link>
                                    </div>
                                </AccordionContent>
                            </AccordionItem>

                            {/* Shipping & Returns */}
                            <AccordionItem value="shipping" className="border-stone-200">
                                <AccordionTrigger className="group flex flex-1 items-center justify-between py-4 font-medium transition-all hover:text-stone-700 text-sm [&>svg:not(.custom-icon)]:hidden">
                                    <span className="font-semibold text-stone-900">SHIPPING & RETURNS</span>

                                    {/* 👇 PLUS ICON */}
                                    <Plus className="custom-icon h-4 w-4 shrink-0 text-stone-900 group-data-[state=open]:hidden" />

                                    {/* 👇 MINUS ICON */}
                                    <Minus className="custom-icon h-4 w-4 shrink-0 text-stone-900 hidden group-data-[state=open]:block" />
                                </AccordionTrigger>

                                <AccordionContent forceMount className="text-stone-600 leading-relaxed space-y-2 pt-2">
                                    {product.shippingReturns ? (
                                        <div className="whitespace-pre-line">
                                            {product.shippingReturns}
                                        </div>
                                    ) : (
                                        <>
                                            <p>• <strong>100% Free Worldwide Express:</strong> Every order qualifies for fully insured door-to-door express delivery with zero handling fees.</p>
                                            <p>• <strong>Export Destinations:</strong> We ship directly to the USA, UAE (Dubai), UK, European Union, Australia, Canada, India, and 50+ countries worldwide.</p>
                                            <p>• <strong>Delivery Lead Times:</strong> Ready-to-ship stock rugs arrive in 5–7 business days via DHL / FedEx Express. Bespoke made-to-order rugs are meticulously handcrafted in 2–6 weeks (2–4 weeks for tufted/flat-weave, 3–6 weeks for knotted) before insured air express dispatch.</p>
                                            <p>• <strong>Door-to-Door Insurance:</strong> Full transit insurance and real-time tracking number provided upon dispatch.</p>
                                            <p>• <strong>Returns &amp; Guarantee:</strong> 7-day doorstep inspection window on standard catalog sizes in original condition. Bespoke and custom-sized rugs are crafted made-to-order and backed by our Atelier Quality Guarantee. Swatch order fees ({formattedSwatchPrice}) are 100% credited toward your full rug purchase.</p>
                                            <p className="pt-1 text-xs">
                                                <Link href="/refund-policy" className="underline hover:text-ink transition-colors font-medium">
                                                    Read complete inspection &amp; refund policy →
                                                </Link>
                                            </p>
                                        </>
                                    )}
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>

                        {/* Authentic Brand Trust Strip */}
                        <div className="mt-8 pt-6 border-t border-line">
                            <div className="grid grid-cols-2 gap-3 text-left">
                                <div className="flex items-start gap-2.5 p-3.5 rounded-xs bg-surface border border-line">
                                    <ShieldCheck className="w-4 h-4 text-accent-navy shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-semibold text-ink">100% Insured Delivery</p>
                                        <p className="text-[11px] text-ink-muted font-light">Via DHL Express &amp; FedEx</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2.5 p-3.5 rounded-xs bg-surface border border-line">
                                    <Ruler className="w-4 h-4 text-accent-navy shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-semibold text-ink">Bespoke Custom Sizes</p>
                                        <p className="text-[11px] text-ink-muted font-light">Looms up to 30 ft (900 cm)</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2.5 p-3.5 rounded-xs bg-surface border border-line">
                                    <Layers className="w-4 h-4 text-accent-navy shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-semibold text-ink">Direct From Bhadohi</p>
                                        <p className="text-[11px] text-ink-muted font-light">Master weaver artisan atelier</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2.5 p-3.5 rounded-xs bg-surface border border-line">
                                    <RotateCcw className="w-4 h-4 text-accent-navy shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-xs font-semibold text-ink">7-Day Inspection Guarantee</p>
                                        <Link href="/refund-policy" className="text-[11px] text-ink-muted hover:text-ink underline font-light">
                                            Read policy terms &rarr;
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Artisan Profile Card */}
                        {artisan && (
                            <div className="mt-6">
                                <ArtisanCard artisan={artisan} />
                            </div>
                        )}

                    </div>
                </div>

                {/* =========================================================
                        UPDATED SECTION: COLOR SELECTOR (Grid Style)
                    ========================================================= */}
                {uniqueColors.length > 1 && (
                    <div className="mb-6">
                        <h2 className="text-2xl font-serif text-stone-900 mb-8">
                            Available in Other Colors
                        </h2>

                        {/* Grid Layout (Sidebar ke liye cols-3 ya cols-4 best rahega) */}
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {uniqueColors.map((color) => {
                                // 1. Color ki Image dhundo
                                const colorImage = product.images.find(img => img.color === color.name)?.url
                                    || product.images.find(img => img.isMain)?.url
                                    || '/placeholder-product.jpg';

                                const isSelected = selectedColor === color.name;

                                return (
                                    <button
                                        key={color.name}
                                        onClick={() => color.inStock && setSelectedColor(color.name)}
                                        disabled={!color.inStock}
                                        className={cn(
                                            "group text-left relative flex flex-col gap-2",
                                            !color.inStock && "opacity-50 cursor-not-allowed"
                                        )}
                                    >
                                        {/* Image Container */}
                                        <div className={cn(
                                            "aspect-square relative overflow-hidden rounded-lg w-full transition-all duration-300",
                                            isSelected
                                                ? "ring-2 ring-stone-900 ring-offset-2 scale-95" // Thoda sa andar shrink hoga (scale-95) attractive look ke liye
                                                : "ring-1 ring-transparent hover:ring-stone-300 hover:scale-100"
                                        )}>
                                            <Image
                                                src={colorImage}
                                                alt={color.name}
                                                fill
                                                className="object-cover"
                                            />

                                            {/* 👇 SELECTED OVERLAY + CHECK ICON */}
                                            {isSelected && (
                                                <div className="absolute inset-0 bg-black/10 flex items-center justify-center z-10 animate-in fade-in duration-200">
                                                    <div className="bg-white rounded-full p-1 shadow-sm">
                                                        <Check className="w-4 h-4 text-stone-900" strokeWidth={3} />
                                                    </div>
                                                </div>
                                            )}

                                            {/* Out of Stock Overlay */}
                                            {!color.inStock && (
                                                <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10">
                                                    <div className="w-full h-px bg-stone-400 rotate-45 transform" />
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* =========================================================
                    ROOM SIZE GUIDE & PLACEMENT VISUALIZER
                    Placed below product details, above "You May Also Like"
                   ========================================================= */}
                <RoomSizeGuide
                    productId={product.id}
                    productName={product.name}
                    productSlug={product.slug}
                    productImageUrl={currentImages[0] || null}
                    variants={product.variants}
                    availableShapes={(product as any).availableShapes}
                    selectedSize={selectedRugSize}
                    onSelectSize={setSelectedRugSize}
                />

                {/* =========================================================
                    SECTION 3: SIMILAR PRODUCTS
                   ========================================================= */}
                {similarProducts.length > 0 && (
                    <div className="py-16 border-t border-stone-200">
                        <h2 className="text-2xl font-serif text-stone-900 mb-8">
                            You May Also Like
                        </h2>
                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
                            {similarProducts.map((similarProduct) => {
                                // 1. Safe Image Logic: Pehle check karo images array exist karta hai ya nahi
                                const images = similarProduct.images || [];

                                // 2. Main image dhundo, nahi to pehli, nahi to null
                                const mainImageObj = images.find(img => img.isMain) || images[0];
                                const imageUrl = mainImageObj ? mainImageObj.url : null;

                                const firstVariant = similarProduct.variants?.[0]; // Optional chaining safety ke liye
                                const displayPrice = firstVariant ? firstVariant.price : similarProduct.basePrice;

                                return (
                                    <Link
                                        key={similarProduct.id}
                                        href={`/product/${similarProduct.slug}`}
                                        className="group block" // block zaroori hai layout ke liye
                                    >
                                        {/* 3. CSS Fix: 'aspect-[3/4]' use kiya (bracket notation safe hai) aur bg-color dark kiya taaki pata chale box hai ya nahi */}
                                        <div className="aspect-3/4 bg-stone-200 relative overflow-hidden rounded-lg mb-3 w-full">
                                            {imageUrl ? (
                                                <Image
                                                    src={getOptimizedImageUrl(imageUrl, { width: 500 })}
                                                    alt={similarProduct.name || "Product Image"}
                                                    fill
                                                    loading="lazy"
                                                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                                                />
                                            ) : (
                                                <div className="absolute inset-0 flex items-center justify-center text-stone-400 text-xs font-medium">
                                                    No Image Available
                                                </div>
                                            )}
                                        </div>

                                        <h3 className="font-medium text-stone-900 mb-1 line-clamp-2">
                                            {similarProduct.name}
                                        </h3>

                                        {/* <ClientSafePrice
                                            amount={displayPrice}
                                            isPriceVisible={isPriceVisible}
                                            className="text-sm text-stone-600"
                                            contactText="Price on Request"
                                        /> */}

                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Order Swatch Modal */}
            <OrderSwatchModal
                isOpen={isSwatchModalOpen}
                onClose={() => setIsSwatchModalOpen(false)}
                product={{
                    id: product.id,
                    name: product.name,
                    category: product.category,
                    specs: product.specs,
                }}
                selectedColor={selectedColor}
            />

            {/* Sticky Mobile Bar */}
            <div className="fixed bottom-16 left-0 right-0 z-40 bg-bg/95 backdrop-blur-md border-t border-line px-4 py-3 flex items-center justify-between gap-3 shadow-md md:hidden">
                <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-xs font-serif font-medium text-ink truncate">
                        {product.name}
                    </span>
                    {isPriced ? (
                        <ClientSafePrice
                            amount={price}
                            isPriceVisible={true}
                            className="text-xs font-semibold text-ink"
                        />
                    ) : (
                        <span className="text-xs font-medium text-ink-muted">
                            Price on Request
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setIsSwatchModalOpen(true)}
                        className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider rounded-xs border border-line bg-surface text-ink hover:bg-surface-elevated transition-colors cursor-pointer"
                    >
                        Order swatch
                    </button>

                    {isPriced ? (
                        <Button
                            size="sm"
                            className="bg-ink hover:bg-ink/90 text-bg text-[11px] font-medium uppercase tracking-wider py-2 px-3.5 rounded-xs shrink-0 shadow-xs cursor-pointer"
                            onClick={handleAddToCart}
                            disabled={isOutOfStock || isAddingToCart}
                        >
                            {isAddingToCart ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                isOutOfStock ? "Out of stock" : "Add to cart"
                            )}
                        </Button>
                    ) : (
                        <a
                            href={whatsAppQuoteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-ink hover:bg-ink/90 text-bg text-[11px] font-medium uppercase tracking-wider py-2 px-3.5 rounded-xs shrink-0 shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Request quote</span>
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}
