"use strict";
"use client";

import { Star, Truck, ShieldCheck } from "lucide-react";

export default function TrustIndicators() {
    const features = [
        {
            icon: Star,
            title: "Authentic Handmade",
            desc: "Woven by master artisans in India",
        },
        {
            icon: Truck,
            title: "Ships Worldwide",
            desc: "Free shipping on orders over ₹50,000",
        },
        {
            icon: ShieldCheck,
            title: "Easy Returns",
            desc: "Hassle-free return policy",
        },
    ];

    return (
        <section className="py-20 bg-white border-b border-gray-50">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                    {features.map((f, i) => (
                        <div key={i} className="flex flex-col items-center space-y-4">
                            <div className="p-4 rounded-full bg-gray-50 text-black">
                                <f.icon className="w-6 h-6 stroke-[1.5px]" />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold uppercase tracking-widest mb-1">{f.title}</h3>
                                <p className="text-xs text-gray-500 font-medium tracking-wide">{f.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
