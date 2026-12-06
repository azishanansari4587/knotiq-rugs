"use client";
import React from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

// --- DUMMY DATA FOR SINGLE PROJECT ---
// Real app mein: const project = await prisma.project.findUnique(...)
const project = {
    title: "The Oberoi Villa",
    location: "Udaipur, Rajasthan",
    year: "2024",
    description: `Designing for the Oberoi Villa required a deep understanding of heritage and modern luxury. The client wanted a masterpiece that reflected the royal history of Udaipur while maintaining a contemporary comfort.

    We selected pure New Zealand wool mixed with bamboo silk to create a shimmering effect that changes with the daylight. The color palette was inspired by the Lake Pichola at sunset - subtle hues of blue, gold, and ivory.

    Every knot was tied by our master artisans in Bhadohi, taking over 4 months to complete this singular 12x15 ft statement piece.`,
    coverImage: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1974&auto=format&fit=crop",
    gallery: [
        "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2053&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=2070&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1600585154526-990dced4db0d?q=80&w=2070&auto=format&fit=crop"
    ]
};

export default function ProjectDetailPage() {
    return (
        <div className="bg-white min-h-screen">

            {/* 1. HERO SECTION */}
            <div className="relative h-[80vh] w-full">
                <Image
                    src={project.coverImage}
                    alt={project.title}
                    fill
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/20" /> {/* Slight Overlay */}

                <div className="absolute bottom-10 left-6 md:left-12 text-white">
                    <motion.span
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-xs font-bold tracking-[0.3em] uppercase block mb-3"
                    >
                        {project.location} — {project.year}
                    </motion.span>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="font-serif text-5xl md:text-8xl"
                    >
                        {project.title}
                    </motion.h1>
                </div>

                {/* Back Button */}
                <Link href="/projects" className="absolute top-8 left-6 md:left-12 text-white flex items-center gap-2 text-sm font-medium hover:opacity-70 transition-opacity">
                    <ArrowLeft className="w-5 h-5" /> Back to Projects
                </Link>
            </div>

            {/* 2. STORYTELLING SECTION */}
            <div className="max-w-5xl mx-auto px-6 py-20 md:py-32">
                <div className="flex flex-col md:flex-row gap-12">
                    <div className="md:w-1/3">
                        <h3 className="font-serif text-2xl text-stone-900 mb-2">The Concept</h3>
                        <div className="h-1 w-12 bg-stone-900 mb-6" />
                        <div className="space-y-4 text-sm text-stone-500">
                            <div>
                                <span className="block font-bold text-stone-900 uppercase tracking-wide text-xs">Client</span>
                                Private Residence
                            </div>
                            <div>
                                <span className="block font-bold text-stone-900 uppercase tracking-wide text-xs">Services</span>
                                Bespoke Design, Installation
                            </div>
                            <div>
                                <span className="block font-bold text-stone-900 uppercase tracking-wide text-xs">Material</span>
                                Wool & Bamboo Silk
                            </div>
                        </div>
                    </div>

                    <div className="md:w-2/3">
                        <p className="text-stone-600 text-lg leading-relaxed font-light whitespace-pre-line">
                            {project.description}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. GALLERY GRID (Masonry Feel) */}
            <div className="px-4 pb-20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-7xl mx-auto">
                    {project.gallery.map((img, idx) => (
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            key={idx}
                            className={`overflow-hidden ${idx === 2 ? "md:col-span-2" : ""}`} // 3rd image full width
                        >
                            <img
                                src={img}
                                alt={`Gallery ${idx}`}
                                className="w-full h-full object-cover hover:scale-[1.025] transition-transform duration-500 ease-out min-h-[400px] motion-reduce:transition-none"
                            />
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* 4. NEXT PROJECT CTA */}
            <div className="bg-stone-50 py-24 text-center">
                <p className="text-xs font-bold tracking-widest text-stone-400 uppercase mb-4">Next Project</p>
                <Link href="/projects/penthouse-54">
                    <h2 className="font-serif text-4xl md:text-6xl text-stone-900 hover:text-stone-600 transition-colors cursor-pointer">
                        Penthouse 54 <span className="text-2xl align-top">→</span>
                    </h2>
                </Link>
            </div>

        </div>
    );
}