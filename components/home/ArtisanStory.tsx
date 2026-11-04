"use strict";
"use client";

import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { Button } from "@/components/ui/button";

export default function ArtisanStory() {
    return (
        <section className="bg-[#f8f8f8]">
            <div className="grid grid-cols-1 md:grid-cols-2 h-auto md:h-[600px]">

                {/* Left: Image (Cinematic) */}
                <div className="relative h-[400px] md:h-full">
                    <Image
                        src="https://images.pexels.com/photos/27553546/pexels-photo-27553546.jpeg" // Weaver/Loom shot
                        alt="Artisan Weaving Rug"
                        fill
                        className="object-cover grayscale hover:grayscale-0 transition-all duration-1000"
                    />
                </div>

                {/* Right: Text */}
                <div className="flex items-center justify-center p-12 md:p-24 bg-[#EAE8E4]">
                    <div className="max-w-md text-center md:text-left">
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500 mb-4">
                            Our Heritage
                        </p>
                        <h2 className="font-serif text-4xl md:text-5xl font-normal text-black mb-6 leading-tight">
                            The Art of <br /> Knotting
                        </h2>
                        <p className="font-sans text-sm md:text-base leading-relaxed text-gray-600 mb-8 tracking-wide">
                            Every rug tells a story. Handcrafted by master artisans in Bhadohi, passing down traditions for generations. We believe in sustaining the art of hand-knotting while bringing timeless design to the modern home.
                        </p>
                        <Button
                            variant="outline"
                            className="rounded-none border-black hover:bg-black hover:text-white uppercase tracking-widest text-xs h-12 px-8 bg-transparent"
                        >
                            Read Our Story
                        </Button>
                    </div>
                </div>

            </div>
        </section>
    );
}
