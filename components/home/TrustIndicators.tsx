"use strict";
"use client";

import { Star, Truck, ShieldCheck, Palette } from "lucide-react";

export default function TrustIndicators() {
    const features = [
        {
            icon: Star,
            title: "Authentic Handmade",
            desc: "Woven by master artisans in Bhadohi, India's rug-weaving capital",
        },
        {
            icon: ShieldCheck,
            title: "Direct from Manufacturer",
            desc: "Factory-direct pricing with no middlemen",
        },
        {
            icon: Truck,
            title: "Free Worldwide Shipping",
            desc: "Fast air express to USA, UAE, UK, EU, India & 50+ countries with door-to-door tracking",
        },
        {
            icon: Palette,
            title: "Custom Sizes & Designs",
            desc: "Made to order in your size, colour and pattern",
        },
    ];

    return (
        <section className="py-20 bg-white border-b border-gray-50">
            <div className="container mx-auto px-4">
                <h2 className="sr-only">Why Choose Knotiq Rugs</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
                    {features.map((f, i) => (
                        <div key={i} className="flex flex-col items-center space-y-4">
                            <div className="p-4 rounded-full bg-gray-50 text-black">
                                <f.icon className="w-6 h-6 stroke-[1.5px]" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold uppercase tracking-widest mb-1">{f.title}</h3>
                                <p className="text-xs text-stone-600 font-medium tracking-wide">{f.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
