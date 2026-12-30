/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useParams } from "next/navigation";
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
    FileText,
    ArrowRight,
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
import RecentlyViewedSection from "@/components/product/RecentlyViewedSection";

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
const RugCustomizer = dynamic(() => import("@/components/customizer/RugCustomizer"), { ssr: false });
import ArtisanCard from "@/components/frontend/ArtisanCard";
import SeeInRoomCard from "@/components/frontend/SeeInRoomCard";
const OrderSwatchModal = dynamic(() => import("@/components/modals/OrderSwatchModal"), { ssr: false });

// Server Actions
import { addToCartAction } from "@/actions/cart";
import { toggleWishlistAction } from "@/actions/wishlist";
import { getUserProfile } from "@/actions/user";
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
        discountType: "PERCENTAGE" | "FIXED";
        discountValue: number;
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

    const params = useParams();
    const currentLocale = (params?.locale as string) || "en";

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

    // shortcut: duplicates the UserNav request to detect approved B2B trade accounts without layout shift
    const [isTradeApproved, setIsTradeApproved] = useState(false);

    useEffect(() => {
        let mounted = true;
        async function checkTradeStatus() {
            try {
                const profile = await getUserProfile();
                if (mounted && profile?.success && (profile.data as any)?.tradeStatus === "APPROVED") {
                    setIsTradeApproved(true);
                }
            } catch {
                // Guests safely stay on default D2C CTAs
            }
        }
        checkTradeStatus();
        return () => {
            mounted = false;
        };
    }, []);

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

    // Initialize selectedColor with first available color for clean, deterministic SSR
    const [selectedColor, setSelectedColor] = useState<string | null>(
        uniqueColors.length > 0 ? uniqueColors[0].name : null
    );

    // Sync with optional ?selectedColor= URL query on client mount without triggering SSR bailout
    useEffect(() => {
        if (typeof window !== "undefined") {
            const sp = new URLSearchParams(window.location.search);
            const urlColor = sp.get("selectedColor");
            if (urlColor && uniqueColors.some((c) => c.name === urlColor)) {
                setSelectedColor(urlColor);
            }
        }
    }, [uniqueColors]);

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

    // Embla Carousel Hook for Gallery
    const [emblaRef, emblaApi] = useEmblaCarousel({
        loop: false,
        align: "start",
        direction: isAr ? "rtl" : "ltr",
    });

    const thumbsRef = useRef<HTMLDivElement>(null);

    // Sync Embla slide with selectedImageIndex on swipe
    const onSelect = useCallback(() => {
        if (!emblaApi) return;
        const newIndex = emblaApi.selectedScrollSnap();
        setSelectedImageIndex(newIndex);
    }, [emblaApi]);

    useEffect(() => {
        if (!emblaApi) return;
        emblaApi.on("select", onSelect);
        return () => {
            emblaApi.off("select", onSelect);
        };
    }, [emblaApi, onSelect]);

    // Handle thumbnail click
    const handleThumbnailClick = (idx: number) => {
        setSelectedImageIndex(idx);
        if (emblaApi) {
            emblaApi.scrollTo(idx);
        }
    };

    const isDraggingRef = useRef(false);

    useEffect(() => {
        if (!emblaApi) return;
        const onPointerDown = () => {
            isDraggingRef.current = false;
        };
        const onScroll = () => {
            isDraggingRef.current = true;
        };
        emblaApi.on("pointerDown", onPointerDown);
        emblaApi.on("scroll", onScroll);
        return () => {
            emblaApi.off("pointerDown", onPointerDown);
            emblaApi.off("scroll", onScroll);
        };
    }, [emblaApi]);

    // Handle slide click - only open gallery if not dragging/swiping
    const handleSlideClick = (index: number) => {
        if (isDraggingRef.current) {
            return;
        }
        handleOpenGallery(index);
    };

    // When selectedImageIndex changes externally, scroll Embla
    useEffect(() => {
        if (emblaApi && emblaApi.selectedScrollSnap() !== selectedImageIndex) {
            emblaApi.scrollTo(selectedImageIndex);
        }
    }, [selectedImageIndex, emblaApi]);

    // Re-initialize Embla when color/images change
    useEffect(() => {
        if (emblaApi) {
            emblaApi.reInit();
            emblaApi.scrollTo(0, true);
        }
    }, [currentImages, emblaApi]);

    // Scroll active thumbnail into view
    useEffect(() => {
        if (thumbsRef.current) {
            const activeThumb = thumbsRef.current.children[selectedImageIndex] as HTMLElement;
            if (activeThumb) {
                activeThumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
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

    // Offer price for the *selected* size/colour (offer.salePrice is based on the cheapest basePrice only)
    const offerPrice = useMemo(() => {
        if (!activeOffer || !(price > 0)) return null;
        const v = activeOffer.discountValue;
        const sale = activeOffer.discountType === "PERCENTAGE"
            ? Math.round(price * (1 - v / 100))
            : Math.round(price - v);
        return Math.max(0, sale) < price ? Math.max(0, sale) : null;
    }, [activeOffer, price]);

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

    const handleAddToRfq = () => {
        if (!selectedRugSize) {
            toast.error(isAr ? "يرجى اختيار المقاس أولاً" : "Please select a size first");
            return;
        }

        if (selectedRugSize.isCustom && (!selectedRugSize.custom.width || !selectedRugSize.custom.length)) {
            toast.error(isAr ? "يرجى إدخال المقاسات المخصصة" : "Please enter your custom width and length measurements");
            return;
        }

        try {
            const existingStr = sessionStorage.getItem("knotiq_trade_rfq_basket");
            const existing = existingStr ? JSON.parse(existingStr) : [];
            const chosenSize = selectedSizeDescription || "Standard";
            const newItem = {
                productId: product.id,
                productName: product.name,
                productSlug: product.slug,
                productImage: currentImages[0] || product.images?.[0]?.url,
                craft: constructionValue || (product as any).craft || "Handcrafted",
                size: chosenSize,
                quantity: quantity,
                unitPrice: price > 0 ? Number(price) : undefined,
            };

            const existingIdx = existing.findIndex(
                (i: any) => i.productId === product.id && i.size === chosenSize
            );

            if (existingIdx > -1) {
                existing[existingIdx].quantity += quantity;
            } else {
                existing.push(newItem);
            }

            sessionStorage.setItem("knotiq_trade_rfq_basket", JSON.stringify(existing));
            window.dispatchEvent(new Event("knotiq_rfq_updated"));
            toast.success(isAr ? `تمت إضافة ${product.name} إلى سلة عروض الأسعار (RFQ)` : `Added ${product.name} to RFQ basket`);
        } catch {
            toast.error(isAr ? "فشل تحديث سلة RFQ. يرجى المحاولة مرة أخرى." : "Failed to update RFQ basket. Please try again.");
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
                            SINGLE RESPONSIVE GALLERY (Mobile + Desktop)
                           ========================================= */}
                        <div className="flex flex-col lg:flex-row gap-4 items-start">
                            {/* Thumbnails: horizontal snap-scroll on mobile, vertical column on desktop */}
                            {currentImages.length > 1 && (
                                <div className="order-2 lg:order-1 relative flex lg:flex-col items-center w-full lg:w-24 shrink-0">
                                    {/* Desktop Scroll Up Button */}
                                    {currentImages.length > 4 && (
                                        <button
                                            type="button"
                                            onClick={() => thumbsRef.current?.scrollBy({ top: -140, behavior: "smooth" })}
                                            className="hidden lg:flex w-full py-1.5 mb-1 items-center justify-center text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors"
                                            aria-label="Scroll thumbnails up"
                                        >
                                            <ChevronUp className="w-4 h-4" />
                                        </button>
                                    )}

                                    {/* Thumbnails container */}
                                    <div
                                        ref={thumbsRef}
                                        role="tablist"
                                        aria-label="Product thumbnails"
                                        className={cn(
                                            "flex w-full scrollbar-hide no-scrollbar",
                                            // Mobile: horizontal snap-scroll
                                            "flex-row gap-2.5 sm:gap-3.5 overflow-x-auto snap-x snap-mandatory py-2 px-1 justify-start sm:justify-center max-w-xl mx-auto sm:max-w-2xl",
                                            // Desktop: vertical column
                                            "lg:flex-col lg:gap-3 lg:overflow-y-auto lg:max-h-[560px] lg:py-0.5 lg:px-0 lg:max-w-none"
                                        )}
                                        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                                    >
                                        {currentImages.map((img, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                role="tab"
                                                aria-selected={selectedImageIndex === idx}
                                                aria-label={`View image ${idx + 1} of ${currentImages.length}`}
                                                onClick={() => handleThumbnailClick(idx)}
                                                onContextMenu={(e) => e.preventDefault()}
                                                className={cn(
                                                    "relative shrink-0 rounded-xl overflow-hidden border transition-all duration-200 cursor-pointer snap-start group/thumb",
                                                    // Mobile sizing
                                                    "w-16 h-16 sm:w-20 sm:h-20",
                                                    // Desktop sizing
                                                    "lg:w-24 lg:h-24",
                                                    selectedImageIndex === idx
                                                        ? "border-stone-900 ring-2 ring-stone-900 ring-offset-2 shadow-sm scale-102 lg:scale-100"
                                                        : "border-stone-200 opacity-65 hover:opacity-100 hover:border-stone-400"
                                                )}
                                            >
                                                <Image
                                                    src={getOptimizedImageUrl(img, { width: 200, height: 200, crop: "fill" })}
                                                    alt={`${getImageAltText(img, idx)} thumbnail`}
                                                    fill
                                                    sizes="(max-width: 640px) 64px, (max-width: 1024px) 80px, 96px"
                                                    loading="lazy"
                                                    className="object-cover select-none group-hover/thumb:scale-[1.025] transition-transform duration-300 ease-out motion-reduce:transition-none"
                                                    draggable={false}
                                                />
                                            </button>
                                        ))}
                                    </div>

                                    {/* Desktop Scroll Down Button */}
                                    {currentImages.length > 4 && (
                                        <button
                                            type="button"
                                            onClick={() => thumbsRef.current?.scrollBy({ top: 140, behavior: "smooth" })}
                                            className="hidden lg:flex w-full py-1.5 mt-1 items-center justify-center text-stone-400 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors"
                                            aria-label="Scroll thumbnails down"
                                        >
                                            <ChevronDown className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Main Gallery Viewport */}
                            <div className="order-1 lg:order-2 flex-1 relative aspect-square w-full rounded-2xl overflow-hidden bg-stone-100 shadow-sm border border-stone-100 max-w-xl mx-auto sm:max-w-2xl lg:max-w-none group">
                                <div
                                    className="absolute inset-0 overflow-hidden"
                                    ref={emblaRef}
                                    tabIndex={0}
                                    role="region"
                                    aria-roledescription="carousel"
                                    aria-label="Product images gallery"
                                    onKeyDown={(e) => {
                                        if (e.key === "ArrowLeft") {
                                            e.preventDefault();
                                            emblaApi?.scrollPrev();
                                        } else if (e.key === "ArrowRight") {
                                            e.preventDefault();
                                            emblaApi?.scrollNext();
                                        }
                                    }}
                                >
                                    <div className="flex h-full w-full touch-pan-y">
                                        {currentImages.map((img, idx) => (
                                            <div
                                                key={idx}
                                                className="relative flex-[0_0_100%] min-w-0 h-full cursor-zoom-in select-none"
                                                onClick={() => handleSlideClick(idx)}
                                                onContextMenu={(e) => e.preventDefault()}
                                                role="button"
                                                tabIndex={selectedImageIndex === idx ? 0 : -1}
                                                aria-label={`Enlarge image ${idx + 1}`}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" || e.key === " ") {
                                                        e.preventDefault();
                                                        handleOpenGallery(idx);
                                                    }
                                                }}
                                            >
                                                <Image
                                                    src={getOptimizedImageUrl(img, { width: 1200 })}
                                                    alt={getImageAltText(img, idx)}
                                                    fill
                                                    sizes="(max-width: 1024px) 100vw, 60vw"
                                                    priority={idx === 0}
                                                    loading={idx === 0 ? "eager" : "lazy"}
                                                    className="object-cover select-none transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                                                    draggable={false}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Prev / Next Navigation Chevrons */}
                                {currentImages.length > 1 && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                emblaApi?.scrollPrev();
                                            }}
                                            disabled={selectedImageIndex === 0}
                                            className="absolute start-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/85 backdrop-blur-md border border-stone-200/80 flex items-center justify-center text-stone-800 shadow-sm transition-all disabled:opacity-0 active:scale-95 cursor-pointer lg:opacity-0 lg:group-hover:opacity-100 lg:disabled:opacity-0"
                                            aria-label="Previous image"
                                        >
                                            <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                emblaApi?.scrollNext();
                                            }}
                                            disabled={selectedImageIndex === currentImages.length - 1}
                                            className="absolute end-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/85 backdrop-blur-md border border-stone-200/80 flex items-center justify-center text-stone-800 shadow-sm transition-all disabled:opacity-0 active:scale-95 cursor-pointer lg:opacity-0 lg:group-hover:opacity-100 lg:disabled:opacity-0"
                                            aria-label="Next image"
                                        >
                                            <ChevronRight className="w-5 h-5 rtl:rotate-180" />
                                        </button>
                                    </>
                                )}

                                {/* Exactly ONE Image Counter Badge (responsive placement & style) */}
                                {currentImages.length > 1 && (
                                    <div className="absolute bottom-3 end-3 lg:bottom-auto lg:top-4 lg:end-4 z-10 bg-stone-900/75 lg:bg-white/85 backdrop-blur-md text-white lg:text-stone-800 text-[11px] lg:text-xs font-medium px-2.5 lg:px-3 py-1 rounded-full shadow-sm lg:border lg:border-stone-200/50 select-none pointer-events-none">
                                        {selectedImageIndex + 1} / {currentImages.length}
                                    </div>
                                )}

                                {/* Desktop Hover Zoom Icon Hint */}
                                <div className="hidden lg:flex absolute bottom-4 end-4 bg-white/85 backdrop-blur-md p-2.5 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none text-stone-700 z-10">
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
                                    offerPrice !== null ? (
                                        <>
                                            <ClientSafePrice
                                                amount={offerPrice}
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
                                price={offerPrice ?? price}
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

                        {/* Rug Color Customizer Modal (only mounted when opened to preserve clean SSR) */}
                        {isCustomizerOpen && (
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
                        )}

                        {/* Disabled Notice */}
                        {!isSizeReady && (
                            <div className="text-xs text-amber-800 bg-amber-50/90 border border-amber-200 px-3.5 py-2.5 rounded-lg flex items-center gap-2 font-medium">
                                <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" />
                                <span>
                                    {isTradeApproved
                                        ? (isAr ? "يرجى اختيار المقاس أعلاه لتمكين الإضافة إلى طلب الأسعار (RFQ)." : "Please select a size above to enable Add to RFQ.")
                                        : isPriced
                                            ? (isAr ? "يرجى اختيار المقاس أعلاه للإضافة إلى حقيبة التسوق." : "Please select a size above to enable Add to Cart.")
                                            : (isAr ? "حدد الأبعاد المطلوبة أعلاه لطلب عرض السعر." : "Select your desired dimensions above to prefill your bespoke quote.")}
                                </span>
                            </div>
                        )}

                        {/* Unified Action Suite */}
                        <div className="space-y-3 pt-1">
                            <div className="grid grid-cols-4 gap-3">
                                {/* Primary CTA (Takes 3/4 space) */}
                                {isTradeApproved ? (
                                    /* State 1: Approved Trade Account */
                                    <Button
                                        size="lg"
                                        className="col-span-3 w-full h-14 text-xs sm:text-sm uppercase tracking-wider font-medium bg-ink hover:bg-ink/90 text-bg rounded-xs transition-all flex items-center justify-center gap-2 disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed cursor-pointer shadow-xs"
                                        onClick={handleAddToRfq}
                                        disabled={!isSizeReady}
                                    >
                                        {!isSizeReady ? (
                                            isAr ? "اختر مقاساً للإضافة إلى RFQ" : "Choose a size to add to RFQ"
                                        ) : (
                                            <>
                                                <Layers className="h-5 w-5" />
                                                {isAr ? "إضافة إلى طلب الأسعار (RFQ)" : "Add to RFQ"}
                                            </>
                                        )}
                                    </Button>
                                ) : isPriced ? (
                                    /* State 2A: Public Visitor - Priced Catalog Item */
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
                                ) : (
                                    /* State 2B: Public Visitor - Unpriced / Quote Item */
                                    <Button
                                        size="lg"
                                        className="col-span-3 w-full h-14 text-xs sm:text-sm uppercase tracking-wider font-medium bg-ink hover:bg-ink/90 text-bg rounded-xs transition-all flex items-center justify-center gap-2 disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed cursor-pointer shadow-xs"
                                        onClick={handleAddToCart}
                                        disabled={!isSizeReady || isAddingToCart}
                                    >
                                        {isAddingToCart ? (
                                            <>
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                                {isAr ? "جاري الإضافة..." : "Adding..."}
                                            </>
                                        ) : !isSizeReady ? (
                                            isAr ? "اختر مقاساً لطلب عرض سعر" : "Choose a size to request quote"
                                        ) : (
                                            <>
                                                <FileText className="h-5 w-5" />
                                                {isAr ? "إضافة إلى قائمة عروض الأسعار" : "Add to quote list"}
                                            </>
                                        )}
                                    </Button>
                                )}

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

                            {/* Secondary Action: Order Swatch (Credited) */}
                            <div className="pt-1">
                                {isTradeApproved ? (
                                    <Link href="/trade/portal/samples" className="group w-full flex items-center gap-4 border border-line bg-surface hover:border-ink hover:bg-surface-elevated rounded-xs px-4 py-3.5 text-start transition-colors cursor-pointer">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface-elevated">
                                    <Sparkles className="w-4 h-4 text-accent-navy" />
                                </span>
                                <span className="flex-1 min-w-0">
                                    <span className="block text-xs font-semibold uppercase tracking-wider text-ink">{isAr ? "طلب عينات تجارية" : "Request trade swatches"}</span>
                                    <span className="block mt-0.5 text-xs text-ink-muted">{isAr ? "عينات مخصصة لحسابك التجاري" : "Sent to your trade account"}</span>
                                </span>
                                <ArrowRight className="w-4 h-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                                    </Link>
                                ) : (
                                    <button type="button" onClick={() => setIsSwatchModalOpen(true)} className="group w-full flex items-center gap-4 border border-line bg-surface hover:border-ink hover:bg-surface-elevated rounded-xs px-4 py-3.5 text-start transition-colors cursor-pointer">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface-elevated">
                                    <Sparkles className="w-4 h-4 text-accent-navy" />
                                </span>
                                <span className="flex-1 min-w-0">
                                    <span className="block text-xs font-semibold uppercase tracking-wider text-ink">{isAr ? "اطلب عينة ألوان" : "Order a swatch"}</span>
                                    <span className="block mt-0.5 text-xs text-ink-muted">{isAr ? `${formattedSwatchPrice} · تُخصم من طلبك` : `${formattedSwatchPrice} · credited on your order`}</span>
                                </span>
                                <ArrowRight className="w-4 h-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
                                    </button>
                                )}
                            </div>

                            {/* Secondary WhatsApp Quote Link (Shown only for unpriced public visitors, never adjacent to SeeInRoom) */}
                            {!isTradeApproved && !isPriced && (
                                <div className="pt-1 text-center">
                                    <a
                                        href={whatsAppQuoteUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs text-stone-700 hover:text-stone-900 font-medium transition-colors underline decoration-stone-300 underline-offset-4"
                                    >
                                        <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                                        <span>{isAr ? "أو اطلب عرض سعر فوري عبر واتساب" : "Or request an instant quote via WhatsApp"}</span>
                                    </a>
                                </div>
                            )}

                            {/* Quiet Audience Pathway Links */}
                            <div className="text-center pt-1">
                                {isTradeApproved ? (
                                    <Link
                                        href="/trade/portal/rfq"
                                        className="text-xs text-ink-muted hover:text-ink underline decoration-stone-300 underline-offset-4 transition-colors inline-flex items-center gap-1"
                                    >
                                        <span>{isAr ? "عرض سلة عروض الأسعار في بوابة التجارة" : "View active RFQ basket in Trade Portal"}</span>
                                        <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                                    </Link>
                                ) : (
                                    <Link
                                        href="/trade"
                                        className="text-xs text-ink-muted hover:text-ink underline decoration-stone-300 underline-offset-4 transition-colors inline-flex items-center gap-1"
                                    >
                                        <span>{isAr ? "مصمم ديكور أو مشتري تجاري؟ قدّم طلبك أو سجّل الدخول" : "Designer or trade? Apply or sign in"}</span>
                                        <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                                    </Link>
                                )}
                            </div>

                            <div className="text-center pt-0.5">
                                <p className="text-[11px] text-ink-muted">
                                    {isAr
                                        ? "أبعاد خاصة ولوحات ألوان حصرية تُحاك يدوياً حسب الطلب في بهادوهي"
                                        : "Bespoke dimensions and custom palettes handcrafted to order in Bhadohi"}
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

                {/* =========================================================
                    SECTION 4: RECENTLY VIEWED PRODUCTS
                   ========================================================= */}
                <RecentlyViewedSection
                    currentProductId={product.id}
                    currentProductSlug={product.slug}
                    variant="pdp"
                    isPriceVisible={isPriceVisible}
                    minItems={2}
                />
            </div>

            {/* Order Swatch Modal (only mounted when opened to preserve clean SSR) */}
            {isSwatchModalOpen && (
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
            )}

            {/* Sticky Mobile Bar */}
            <div className="fixed bottom-16 left-0 right-0 z-40 bg-bg/95 backdrop-blur-md border-t border-line px-4 py-3 flex items-center justify-between gap-3 shadow-md md:hidden">
                <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-xs font-serif font-medium text-ink truncate">
                        {product.name}
                    </span>
                    {isTradeApproved ? (
                        <span className="text-xs font-medium text-accent-navy">
                            {isAr ? "حساب تجاري نشط" : "Trade Account Active"}
                        </span>
                    ) : isPriced ? (
                        <ClientSafePrice
                            amount={price}
                            isPriceVisible={true}
                            className="text-xs font-semibold text-ink"
                        />
                    ) : (
                        <span className="text-xs font-medium text-ink-muted">
                            {isAr ? "السعر عند الطلب" : "Price on Request"}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {isTradeApproved ? (
                        <Link
                            href="/trade/portal/samples"
                            className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider rounded-xs border border-line bg-surface text-ink hover:bg-surface-elevated transition-colors cursor-pointer text-center"
                        >
                            {isAr ? "طلب عينات تجارية" : "Request trade swatches"}
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setIsSwatchModalOpen(true)}
                            className="px-3 py-2 text-[11px] font-medium uppercase tracking-wider rounded-xs border border-line bg-surface text-ink hover:bg-surface-elevated transition-colors cursor-pointer"
                        >
                            {isAr ? "طلب عينة" : "Order swatch"}
                        </button>
                    )}

                    {isTradeApproved ? (
                        <Button
                            size="sm"
                            className="bg-ink hover:bg-ink/90 text-bg text-[11px] font-medium uppercase tracking-wider py-2 px-3.5 rounded-xs shrink-0 shadow-xs cursor-pointer"
                            onClick={handleAddToRfq}
                            disabled={!isSizeReady}
                        >
                            {isAr ? "إضافة لـ RFQ" : "Add to RFQ"}
                        </Button>
                    ) : isPriced ? (
                        <Button
                            size="sm"
                            className="bg-ink hover:bg-ink/90 text-bg text-[11px] font-medium uppercase tracking-wider py-2 px-3.5 rounded-xs shrink-0 shadow-xs cursor-pointer"
                            onClick={handleAddToCart}
                            disabled={!isSizeReady || isOutOfStock || isAddingToCart}
                        >
                            {isAddingToCart ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : !isSizeReady ? (
                                isAr ? "اختر مقاساً" : "Select size"
                            ) : isOutOfStock ? (
                                isAr ? "غير متوفر" : "Out of stock"
                            ) : (
                                isAr ? "إضافة للحقيبة" : "Add to cart"
                            )}
                        </Button>
                    ) : (
                        <Button
                            size="sm"
                            className="bg-ink hover:bg-ink/90 text-bg text-[11px] font-medium uppercase tracking-wider py-2 px-3.5 rounded-xs shrink-0 shadow-xs cursor-pointer"
                            onClick={handleAddToCart}
                            disabled={!isSizeReady || isAddingToCart}
                        >
                            {isAddingToCart ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : !isSizeReady ? (
                                isAr ? "اختر مقاساً" : "Select size"
                            ) : (
                                isAr ? "طلب عرض سعر" : "Add to quote"
                            )}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
