/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Dialog, DialogContent, DialogTitle, DialogClose } from "@/components/ui/dialog"; // Ensure DialogClose is imported or use manual button
import { Button } from "@/components/ui/button";
import { ClientSafePrice } from "@/components/ui/SafePrice";
import { ChevronLeft, ChevronRight, X, MessageSquare } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/image-utils";
import { hasPrice, getWhatsAppQuoteUrl } from "@/lib/pricing";

interface QuickViewModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: {
        id: string;
        name: string;
        slug: string;
        basePrice: any;
        images: { url: string; color?: string | null }[];
        variants?: { color?: string | null }[];
        specs?: { name: string; value: string }[];
        description?: string; // Added description optional
    };
    isPriceVisible: boolean;
}

export function QuickViewModal({ isOpen, onClose, product, isPriceVisible }: QuickViewModalProps) {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    if (!product) return null;

    const images = product.images?.length ? product.images : [{ url: "/placeholder.jpg", color: null }];
    const currentImage = images[currentImageIndex]?.url;

    const price = Number(product.basePrice);
    const isPriced = hasPrice(price, isPriceVisible);
    const colors = product.variants
        ? Array.from(new Set(product.variants.map((v) => v.color).filter(Boolean)))
        : [];

    const handleColorClick = (color: string) => {
        const imageIndex = images.findIndex((img) => img.color === color);
        if (imageIndex !== -1) {
            setCurrentImageIndex(imageIndex);
        }
    };

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const getColorImage = (color: string) => {
        return images.find(img => img.color === color)?.url;
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            {/* max-w-4xl: Limits width (not full screen)
                max-h-[90vh]: Limits height so it doesn't cut off
                overflow-hidden: Keeps rounded corners clean
            */}
            <DialogContent className="sm:max-w-4xl w-[95vw] p-0 overflow-hidden bg-white shadow-2xl rounded-xl border-none max-h-[90vh] flex flex-col md:flex-row">
                
                {/* Close Button (Absolute positioned) */}
                <button 
                    onClick={onClose}
                    className="absolute right-4 top-4 z-50 p-2 bg-white/80 rounded-full hover:bg-stone-100 transition-colors"
                >
                    <X className="w-5 h-5 text-stone-500" />
                </button>

                <DialogTitle className="sr-only">Quick View: {product.name}</DialogTitle>

                {/* --- LEFT: IMAGE SECTION (50% Width) --- */}
                <div className="relative w-full md:w-1/2 h-64 md:h-auto bg-stone-50 group flex-shrink-0">
                    <Image
                        src={currentImage}
                        alt={product.name}
                        fill
                        className="object-cover transition-all duration-500"
                    />

                    {/* Carousel Controls */}
                    {images.length > 1 && (
                        <>
                            <button
                                onClick={(e) => { e.stopPropagation(); prevImage(); }}
                                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-stone-900 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all shadow-sm"
                            >
                                <ChevronLeft size={20} />
                            </button>
                            <button
                                onClick={(e) => { e.stopPropagation(); nextImage(); }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-stone-900 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all shadow-sm"
                            >
                                <ChevronRight size={20} />
                            </button>

                            {/* Dots */}
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                                {images.map((_, idx) => (
                                    <div
                                        key={idx}
                                        className={`w-1.5 h-1.5 rounded-full transition-all ${idx === currentImageIndex ? "bg-stone-800 w-3" : "bg-stone-400/50"}`}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* --- RIGHT: DETAILS SECTION (50% Width + Scrollable) --- */}
                {/* overflow-y-auto ensures only this part scrolls if content is long */}
                <div className="flex flex-col w-full md:w-1/2 p-6 md:p-8 overflow-y-auto max-h-[50vh] md:max-h-[85vh]">
                    
                    {/* Header */}
                    <div className="mb-6">
                        <p className="text-xs font-bold tracking-widest text-stone-500 uppercase mb-2">
                            Knotiq Rugs
                        </p>
                        <h2 className="font-serif text-2xl md:text-3xl text-stone-900 leading-tight mb-3">
                            {product.name}
                        </h2>
                        
                        {isPriced ? (
                            <ClientSafePrice
                                amount={price}
                                isPriceVisible={true}
                                className="text-xl font-semibold text-stone-900"
                            />
                        ) : (
                            <span className="text-xl font-serif font-medium text-stone-900">
                                Price on Request
                            </span>
                        )}
                    </div>

                    {/* Divider */}
                    <div className="w-full h-px bg-stone-100 mb-6" />

                    {/* Colors */}
                    
                    {/* {colors.length > 0 && (
                        <div className="mb-8">
                            <span className="text-xs font-bold uppercase tracking-widest text-stone-900 block mb-3">
                                Select Color
                            </span>
                            <div className="flex flex-wrap gap-3">
                                {colors.map((color: any, i) => {
                                    const colorImg = getColorImage(color);
                                    return (
                                        <button 
                                            key={i} 
                                            className="group/color relative w-12 h-12 rounded-full border border-stone-200 overflow-hidden hover:ring-2 hover:ring-stone-900 hover:ring-offset-2 transition-all"
                                            onClick={() => handleColorClick(color)}
                                            title={color}
                                        >
                                            {colorImg ? (
                                                <Image src={colorImg} alt={color} fill className="object-cover" />
                                            ) : (
                                                <div className="w-full h-full" style={{ backgroundColor: color || "#ccc" }} />
                                            )}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )} */}

                    {/* Short Specs (Compact View) */}
                    <div className="bg-stone-50 p-4 rounded-lg mb-8">
                        <h4 className="font-serif text-sm text-stone-900 mb-3">Key Details</h4>
                        {product.specs && product.specs.length > 0 ? (
                            <div className="grid grid-cols-1 gap-2 text-sm">
                                {product.specs.slice(0, 4).map((spec, i) => ( // Show only first 4 specs
                                    <div key={i} className="flex justify-between border-b border-stone-200/50 pb-1 last:border-0">
                                        <span className="text-stone-500 text-xs">{spec.name}</span>
                                        <span className="text-stone-900 font-medium text-xs">{spec.value}</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-stone-400 text-xs italic">See full details on product page.</p>
                        )}
                    </div>

                    {/* CTA Button (Sticks to bottom on mobile, inline on desktop) */}
                    <div className="mt-auto pt-2 space-y-2">
                        {isPriced ? (
                            <Link href={`/product/${product.slug}`} className="block w-full" onClick={onClose}>
                                <Button className="w-full bg-stone-900 hover:bg-stone-800 text-white font-medium tracking-wider uppercase h-12 text-xs rounded-md shadow-lg transition-transform hover:scale-[1.02]">
                                    View details &amp; order
                                </Button>
                            </Link>
                        ) : (
                            <>
                                <a
                                    href={getWhatsAppQuoteUrl({ productName: product.name })}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full bg-stone-900 hover:bg-stone-800 text-white font-medium tracking-wider uppercase h-12 text-xs rounded-md shadow-lg transition-transform hover:scale-[1.02] flex items-center justify-center gap-2"
                                >
                                    <MessageSquare className="w-4 h-4 text-emerald-400" />
                                    <span>Request a quote</span>
                                </a>
                                <Link
                                    href={`/product/${product.slug}`}
                                    className="block w-full text-center py-1 text-xs text-stone-600 hover:text-stone-900 font-medium underline"
                                    onClick={onClose}
                                >
                                    View product details &amp; bespoke inquiry &rarr;
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}