import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicProjectShare } from "@/actions/trade-portal";
import Image from "next/image";
import { Sparkles, Layers, ShieldCheck, MapPin } from "lucide-react";

export async function generateMetadata(props: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const data = await getPublicProjectShare(params.token);
  if (!data) return { title: "Curated Rug Selection" };
  return {
    title: `${data.projectName} | Curated Rug Selection`,
    robots: { index: false, follow: false },
  };
}

export default async function PublicProjectSharePage(props: {
  params: Promise<{ token: string }>;
}) {
  const params = await props.params;
  const project = await getPublicProjectShare(params.token);

  if (!project) {
    notFound();
  }

  // Group items by room label
  const groupedRooms: { [room: string]: typeof project.items } = {};
  project.items.forEach((item) => {
    const room = item.roomLabel || "Curated Shortlist";
    if (!groupedRooms[room]) groupedRooms[room] = [];
    groupedRooms[room].push(item);
  });

  return (
    <div className="w-full min-h-screen bg-[#faf9f5] dark:bg-[#0d0f12] text-stone-900 dark:text-stone-100 pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Atelier Presentation Banner */}
        <div className="text-center space-y-4 max-w-2xl mx-auto pt-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-widest bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Curated Artisan Collection</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-stone-900 dark:text-stone-100">
            {project.projectName}
          </h1>

          {project.clientName && (
            <p className="text-sm font-serif italic text-stone-500 dark:text-stone-400">
              Prepared for {project.clientName}
            </p>
          )}

          <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-wider text-stone-400 font-semibold pt-1">
            <span>Curated by {project.designerCompany}</span>
            <span>&bull;</span>
            <span>Crafted by Knotiq Rugs Atelier, Bhadohi</span>
          </div>

          {project.notes && (
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed max-w-xl mx-auto pt-2">
              &ldquo;{project.notes}&rdquo;
            </p>
          )}
        </div>

        {/* Room Presentations */}
        <div className="space-y-16">
          {Object.entries(groupedRooms).map(([room, items]) => (
            <div key={room} className="space-y-6">
              <div className="border-b border-stone-200 dark:border-stone-800 pb-3 flex items-baseline justify-between">
                <h2 className="font-serif text-2xl font-medium text-stone-900 dark:text-stone-100">
                  {room}
                </h2>
                <span className="text-xs uppercase tracking-wider text-stone-400 font-semibold">
                  {items.length} {items.length === 1 ? "Bespoke Design" : "Bespoke Designs"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {items.map((item) => {
                  const rug = item.rug;
                  if (!rug) return null;
                  return (
                    <div
                      key={item.id}
                      className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                    >
                      <div>
                        {/* High-Res Rug Showcase Image */}
                        <div className="relative aspect-[4/3] bg-stone-100 dark:bg-stone-800">
                          <Image
                            src={rug.images[0] || "/placeholder-rug.jpg"}
                            alt={rug.name}
                            fill
                            className="object-cover"
                          />
                        </div>

                        <div className="p-6 space-y-3">
                          <h3 className="font-serif text-xl font-medium text-stone-900 dark:text-stone-100">
                            {rug.name}
                          </h3>

                          <div className="space-y-1.5 text-xs text-stone-600 dark:text-stone-400">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-stone-900 dark:text-stone-200">Construction:</span>
                              <span>{rug.craft || "Hand-Knotted"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-stone-900 dark:text-stone-200">Material:</span>
                              <span>{rug.material || "100% Wool & Botanical Silk"}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-stone-900 dark:text-stone-200">Dimensions:</span>
                              <span>{rug.size}</span>
                            </div>
                          </div>

                          {item.notes && (
                            <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 italic">
                              &ldquo;{item.notes}&rdquo;
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="p-6 pt-0">
                        <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-[11px] text-stone-400">
                          <span className="flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Authentic Bhadohi Loom</span>
                          </span>
                          <span>Bespoke Hand-Craft</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Guarantee */}
        <div className="pt-12 text-center text-xs text-stone-400 border-t border-stone-200 dark:border-stone-800 space-y-1">
          <p>
            Curated presentation prepared for client interior review.
          </p>
          <p>
            Knotiq Rugs &bull; Hand-knotted heirloom carpets direct from the master looms of Uttar Pradesh.
          </p>
        </div>
      </div>
    </div>
  );
}
