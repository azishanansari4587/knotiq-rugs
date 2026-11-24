"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

// --- DUMMY DATA ---
const projects = [
  {
    title: "The Oberoi Villa",
    subtitle: "Udaipur, Rajasthan",
    slug: "oberoi-villa",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1974&auto=format&fit=crop",
    year: "2024"
  },
  {
    title: "Penthouse 54",
    subtitle: "Marine Drive, Mumbai",
    slug: "penthouse-54",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2053&auto=format&fit=crop",
    year: "2023"
  },
  {
    title: "Minimalist Loft",
    subtitle: "Berlin, Germany",
    slug: "berlin-loft",
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?q=80&w=2070&auto=format&fit=crop",
    year: "2023"
  }
];

export default function ProjectsPage() {
  return (
    <div className="bg-[#fafaf9] min-h-screen pb-20">
      
      {/* Header */}
      <div className="pt-32 pb-16 px-6 md:px-12 max-w-7xl mx-auto">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-serif text-5xl md:text-7xl text-stone-900 mb-6"
        >
          Selected Works
        </motion.h1>
        <p className="text-stone-500 max-w-xl text-lg font-light leading-relaxed">
          Illustrative portfolio concepts &amp; room styling. Dedicated project case studies are published upon completion of formal client non-disclosure agreements.
        </p>
      </div>

      {/* Projects List */}
      <div className="px-6 md:px-12 max-w-7xl mx-auto space-y-24 md:space-y-32">
        {projects.map((project, index) => (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            key={project.slug}
            className={`flex flex-col md:flex-row gap-8 md:gap-16 items-center ${
              index % 2 === 1 ? "md:flex-row-reverse" : ""
            }`}
          >
            {/* Image Side */}
            <div className="w-full md:w-3/5 overflow-hidden group cursor-pointer relative">
               <Link href={`/projects/${project.slug}`}>
                <div className="overflow-hidden">
                  <motion.img
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.6 }}
                    src={project.image}
                    alt={`Illustrative interior design concept — ${project.title}`}
                    className="w-full h-[400px] md:h-[550px] object-cover"
                  />
                </div>
                {/* Overlay Button */}
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <ArrowUpRight className="w-5 h-5 text-stone-900" />
                </div>
              </Link>
            </div>

            {/* Text Side */}
            <div className="w-full md:w-2/5 space-y-4">
              <span className="text-xs font-bold tracking-[0.2em] text-stone-400 uppercase">
                {project.year} — {project.subtitle}
              </span>
              <h2 className="font-serif text-4xl text-stone-900 leading-tight group-hover:underline decoration-stone-300 underline-offset-4 decoration-1 cursor-pointer transition-all">
                <Link href={`/projects/${project.slug}`}>{project.title}</Link>
              </h2>
              <p className="text-stone-500 font-light leading-relaxed">
                Experience the harmony of hand-knotted luxury tailored for this specific space.
              </p>
              <Link 
                href={`/projects/${project.slug}`}
                className="inline-block mt-4 text-xs font-bold uppercase tracking-widest text-stone-900 border-b border-stone-900 pb-1 hover:text-stone-600 hover:border-stone-400 transition-all"
              >
                View Project
              </Link>
            </div>

          </motion.div>
        ))}
      </div>
    </div>
  );
}