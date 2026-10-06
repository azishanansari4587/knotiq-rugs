// "use client";

// import React, { useEffect, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import useEmblaCarousel from "embla-carousel-react";
// import Autoplay from "embla-carousel-autoplay";

// interface HeroClientProps {
//     data: {
//         backgroundImage: string | null;
//         images: string[];
//         label: string;
//         title: string;
//         description: string;
//         shopLink: string;
//         aboutLink: string;
//         buttonText: string;
//         buttonEnabled: boolean;
        
//     };
// }

// export default function HeroClient({ data }: HeroClientProps) {
//     // Embla Carousel Hook
//     const [emblaRef] = useEmblaCarousel({ loop: true, duration: 30 }, [
//         Autoplay({ delay: 5000, stopOnInteraction: false }),
//     ]);

//     // Use images array if valid and has more than 1 image
//     const hasMultipleImages = data.images && data.images.length > 1;
//     const displayImages = hasMultipleImages ? data.images : (data.backgroundImage ? [data.backgroundImage] : []);

//     // Fallback if no images
//     if (displayImages.length === 0) {
//         return null; // Or some placeholder
//     }

//     return (
//         <section className="relative h-screen w-full overflow-hidden bg-stone-900">
//             {/* Background Layer */}
//             <div className="absolute inset-0 select-none">
//                 {hasMultipleImages ? (
//                     <div className="h-full w-full" ref={emblaRef}>
//                         <div className="flex h-full w-full">
//                             {displayImages.map((src, index) => (
//                                 <div className="relative flex-[0_0_100%] h-full w-full" key={index}>
//                                     <Image
//                                         src={src}
//                                         alt={`Hero Slide ${index + 1}`}
//                                         fill
//                                         className="object-cover"
//                                         priority={index === 0}
//                                     />
//                                 </div>
//                             ))}
//                         </div>
//                     </div>
//                 ) : (
//                     <Image
//                         src={displayImages[0]}
//                         alt="Hero Banner"
//                         fill
//                         className="object-cover"
//                         priority
//                     />
//                 )}

//                 {/* Gradient Overlay */}
//                 <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/40 pointer-events-none" />
//             </div>

//             {/* Content Content - STATIC */}
//             <div className="relative h-full flex flex-col items-center justify-center text-center px-6 z-10">
//                 <span className="text-white text-xs tracking-[0.3em] mb-6 font-light uppercase animate-in fade-in slide-in-from-bottom-4 duration-1000">
//                     {data.label}
//                 </span>
//                 <h1 className="text-white text-5xl md:text-7xl lg:text-8xl font-serif mb-6 tracking-tight animate-in fade-in slide-in-from-bottom-5 duration-1000 delay-100">
//                     {data.title}
//                 </h1>
//                 <p className="text-white/90 text-base md:text-lg max-w-xl mb-10 font-light leading-relaxed animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
//                     {data.description}
//                 </p>
//                 <div className="flex flex-col sm:flex-row items-center gap-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
//                     {data.buttonEnabled && (
//                         <Link
//                             href={data.shopLink}
//                             className="bg-white text-stone-900 px-8 py-3 text-xs tracking-[0.2em] hover:bg-stone-100 transition-colors font-light"
//                         >
//                             {data.buttonText}
//                         </Link>
//                     )}
//                     <Link
//                         href={data.aboutLink}
//                         className="text-white text-xs tracking-[0.2em] border-b border-white pb-1 hover:opacity-70 transition-opacity font-light"
//                     >
//                         ABOUT COLLABORATION
//                     </Link>
//                 </div>
//             </div>

//             {/* Scroll Indicator */}
//             <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce z-10 pointer-events-none">
//                 <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center pt-2">
//                     <div className="w-1 h-2 bg-white/50 rounded-full" />
//                 </div>
//             </div>
//         </section>
//     );
// }
"use client";

import React, { useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/image-utils";

interface HeroClientProps {
    data: {
        images: string | string[] | null; 
        backgroundImage: string | null;
        label: string;
        title: string;
        description: string;
        shopLink: string;
        aboutLink: string;
        buttonText: string;
        buttonEnabled: boolean;
    };
}

export default function HeroClient({ data }: HeroClientProps) {
    // 1. Embla Configuration (Slower Speed)
    const [emblaRef, emblaApi] = useEmblaCarousel({ 
        loop: true, 
        duration: 50 // Smooth sliding
    }, [
        Autoplay({ delay: 10000, stopOnInteraction: true }) // 8 Seconds delay
    ]);

    // 2. Navigation
    const scrollPrev = useCallback(() => { if (emblaApi) emblaApi.scrollPrev(); }, [emblaApi]);
    const scrollNext = useCallback(() => { if (emblaApi) emblaApi.scrollNext(); }, [emblaApi]);

    // 3. Data Logic
    const displayImages = useMemo(() => {
        let imgs: string[] = [];
        if (data.images) {
            if (Array.isArray(data.images)) {
                imgs = data.images;
            } else if (typeof data.images === "string") {
                try {
                    const parsed = JSON.parse(data.images);
                    if (Array.isArray(parsed)) imgs = parsed;
                } catch (e) {
                    imgs = [data.images];
                }
            }
        }
        if (imgs.length === 0 && data.backgroundImage) {
            imgs = [data.backgroundImage];
        }
        return imgs;
    }, [data.images, data.backgroundImage]);

    if (displayImages.length === 0) return null;

    return (
        <section className="relative h-[55vh] min-h-[380px] sm:h-[70vh] md:h-screen w-full overflow-hidden bg-stone-900 group">
            
            {/* ==========================
                BACKGROUND LAYER
               ========================== */}
            <div className="absolute inset-0 select-none">
                {displayImages.length > 1 ? (
                    <div className="h-full w-full" ref={emblaRef}>
                        <div className="flex h-full w-full touch-pan-y cursor-grab active:cursor-grabbing">
                            {displayImages.map((src, index) => (
                                <div className="relative flex-[0_0_100%] min-w-0 h-full w-full" key={index}>
                                    <Image
                                        src={getOptimizedImageUrl(src, { width: 1920 })}
                                        alt={`Hero Slide ${index + 1}`}
                                        fill
                                        sizes="100vw"
                                        className="object-cover"
                                        priority={index === 0}
                                        loading={index === 0 ? "eager" : "lazy"}
                                    />
                                    <div className="absolute inset-0 bg-black/20" /> {/* Thoda halka overlay slider ke liye */}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        <Image
                            src={getOptimizedImageUrl(displayImages[0], { width: 1920 })}
                            alt="Hero Banner"
                            fill
                            sizes="100vw"
                            className="object-cover"
                            priority
                        />
                        <div className="absolute inset-0 bg-black/40" />
                    </>
                )}
                
                {/* Gradient sirf tab dikhao jab Text aana ho (Single Image) */}
                {displayImages.length === 1 && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />
                )}
            </div>

            {/* ==========================
                ARROWS (Slider Only)
               ========================== */}
            {displayImages.length > 1 && (
                <>
                    <button onClick={scrollPrev} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center rounded-full border border-white/30 text-white hover:bg-white hover:text-stone-900 transition-all opacity-0 group-hover:opacity-100 duration-300">
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button onClick={scrollNext} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center rounded-full border border-white/30 text-white hover:bg-white hover:text-stone-900 transition-all opacity-0 group-hover:opacity-100 duration-300">
                        <ChevronRight className="w-6 h-6" />
                    </button>
                </>
            )}

            {/* ==========================
                TEXT CONTENT LAYER
                Condition: Only show if Single Image
               ========================== */}
            {displayImages.length === 1 && (
                <div className="relative h-full flex flex-col items-center justify-center text-center px-6 z-10 pointer-events-none">
                    <div className="pointer-events-auto"> 
                        <span className="text-amber-400 text-xs tracking-[0.3em] mb-6 font-bold uppercase animate-in fade-in slide-in-from-bottom-4 duration-1000">
                            {data.label || "New Collection"}
                        </span>
                        <h1 className="text-white text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-serif mb-4 md:mb-6 tracking-tight animate-in fade-in slide-in-from-bottom-5 duration-1000 delay-100 drop-shadow-lg">
                            {data.title}
                        </h1>
                        <p className="text-stone-200 text-base md:text-xl max-w-2xl mb-10 font-light leading-relaxed animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200 drop-shadow-md mx-auto">
                            {data.description}
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
                            {data.buttonEnabled && (
                                <Link
                                    href={data.shopLink || "/products"}
                                    className="text-white text-xs tracking-[0.2em] border-b border-white/50 pb-1 hover:text-amber-400 hover:border-amber-400 transition-all font-medium uppercase"
                                    // className="bg-white text-stone-900 px-10 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-stone-200 transition-colors shadow-lg rounded-sm"
                                >
                                    {data.buttonText}
                                </Link>
                            )}
                            {/* {data.aboutLink && (
                                <Link
                                    href={data.aboutLink}
                                    className="text-white text-xs tracking-[0.2em] border-b border-white/50 pb-1 hover:text-amber-400 hover:border-amber-400 transition-all font-medium uppercase"
                                >
                                    About The Collection
                                </Link>
                            )} */}
                        </div>
                    </div>
                </div>
            )}

            {/* ==========================
                DOTS INDICATOR (Slider Only)
               ========================== */}
            {displayImages.length > 1 && (
                 <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-20">
                    {displayImages.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => emblaApi && emblaApi.scrollTo(i)}
                            className="w-2.5 h-2.5 rounded-full bg-white/40 hover:bg-white transition-colors shadow-sm"
                            aria-label={`Go to slide ${i + 1}`}
                        />
                    ))}
                 </div>
            )}
        </section>
    );
}