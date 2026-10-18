import React from "react";
import Image from "next/image";
import { siteConfig } from "@/lib/siteConfig";

/**
 * Certifications & Standards Badges Component
 * 
 * HARD RULE: Never invent certifications or compliance badges.
 * Renders ONLY when active, verified certifications exist in siteConfig.certifications.
 */
export default function CertificationsBadges() {
  if (!siteConfig.certifications || siteConfig.certifications.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-white border-y border-stone-200">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="text-center mb-8">
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-stone-500">
            Verified Standards & Craftsmanship
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-10">
          {siteConfig.certifications.map((cert) => (
            <div key={cert.id} className="flex items-center gap-3 text-left">
              {cert.imageUrl && (
                <div className="relative w-12 h-12 shrink-0">
                  <Image
                    src={cert.imageUrl}
                    alt={cert.name}
                    fill
                    className="object-contain"
                  />
                </div>
              )}
              <div>
                <h4 className="font-semibold text-stone-900 text-sm">{cert.name}</h4>
                <p className="text-xs text-stone-500">{cert.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
