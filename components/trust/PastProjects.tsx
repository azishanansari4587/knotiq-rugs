import React from "react";
import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/siteConfig";

/**
 * Past Bespoke Projects Showcase
 * 
 * HARD RULE: Never invent client projects or locations.
 * Renders ONLY when verified project data exists in siteConfig.pastProjects.
 */
export default function PastProjects() {
  if (!siteConfig.pastProjects || siteConfig.pastProjects.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-stone-900 text-stone-100">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <span className="text-xs font-semibold tracking-[0.25em] uppercase text-amber-400 block mb-3">
              Portfolio
            </span>
            <h2 className="text-3xl md:text-5xl font-serif tracking-tight text-white">
              Bespoke Architectural Installations
            </h2>
          </div>
          <Link
            href="/projects"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-300 hover:text-white border-b border-stone-600 hover:border-white pb-1 transition-colors self-start md:self-auto"
          >
            Explore All Projects →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {siteConfig.pastProjects.map((p) => (
            <div key={p.id} className="group overflow-hidden rounded-xl bg-stone-800">
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={p.imageUrl}
                  alt={p.title}
                  fill
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between text-xs text-amber-400 mb-2">
                  <span>{p.category}</span>
                  <span className="text-stone-400">{p.location}</span>
                </div>
                <h3 className="font-serif text-xl text-white mb-2">{p.title}</h3>
                {p.description && (
                  <p className="text-stone-400 text-xs font-light line-clamp-2">
                    {p.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
