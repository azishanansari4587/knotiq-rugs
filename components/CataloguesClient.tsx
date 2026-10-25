"use client";

import { useState } from "react";
import Image from "next/image";
import { FileText, Download, Eye, Sparkles } from "lucide-react";

import RequestCatalogueModal from "@/components/RequestCatalogueModal";
import { Button } from "@/components/ui/button";

interface Catalogue {
    id: string;
    title: string;
    description: string;
    coverImage: string;
    pdfUrl: string;
}

interface CataloguesClientProps {
    catalogues: Catalogue[];
}

export default function CataloguesClient({ catalogues }: CataloguesClientProps) {
    const [selectedCatalogue, setSelectedCatalogue] = useState<Catalogue | null>(null);

    return (
        <>
            <main className="min-h-screen bg-bg text-ink selection:bg-surface-raised">
                {/* ========================================
                    1. HERO HEADER
                ======================================== */}
                <section className="relative pt-36 pb-16 md:pt-44 md:pb-20 border-b border-line bg-surface/40">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-line text-xs font-medium uppercase tracking-widest text-ink-muted mb-6">
                            <Sparkles className="w-3.5 h-3.5 text-accent-terracotta" />
                            <span>The Knotiq Archive &bull; Design Library</span>
                        </div>

                        <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-ink leading-tight mb-6">
                            Design Library &amp; Lookbooks
                        </h1>

                        <p className="text-base sm:text-lg text-ink-muted font-light leading-relaxed max-w-2xl mx-auto">
                            Explore our complete portfolio of handcrafted New Zealand wool, hand-knotted, and bespoke commissioned rugs. Download high-resolution lookbooks and technical tear sheets.
                        </p>
                    </div>
                </section>

                {/* ========================================
                    2. CATALOGUES GRID
                ======================================== */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
                    {catalogues.length === 0 ? (
                        <div className="bg-surface rounded-xs p-12 text-center border border-line max-w-md mx-auto">
                            <div className="w-14 h-14 bg-surface-raised border border-line rounded-full flex items-center justify-center mx-auto mb-4">
                                <FileText className="h-6 w-6 text-ink-muted" />
                            </div>
                            <h3 className="text-xl font-serif text-ink mb-2">Curating New Editions</h3>
                            <p className="text-sm text-ink-muted leading-relaxed">
                                Our atelier is preparing new seasonal lookbooks. Inquire with our concierge for private tear sheets.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
                            {catalogues.map((catalogue) => (
                                <div
                                    key={catalogue.id}
                                    className="group bg-surface rounded-xs overflow-hidden border border-line hover:border-ink/40 transition-all duration-300 flex flex-col h-full shadow-xs"
                                >
                                    {/* Image Wrapper */}
                                    <div
                                        className="relative aspect-[4/5] bg-surface-raised overflow-hidden cursor-pointer"
                                        onClick={() => setSelectedCatalogue(catalogue)}
                                    >
                                        <Image
                                            src={catalogue.coverImage}
                                            alt={catalogue.title}
                                            fill
                                            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                                        />

                                        {/* Overlay on Hover */}
                                        <div className="absolute inset-0 bg-ink/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                                            <div className="bg-bg/90 text-ink px-5 py-2.5 rounded-xs border border-line flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                                                <Download className="w-4 h-4 text-accent-terracotta" />
                                                <span className="text-xs font-medium uppercase tracking-wider">Request Lookbook</span>
                                            </div>
                                        </div>

                                        {/* Badge */}
                                        <div className="absolute top-3.5 right-3.5 bg-bg/90 backdrop-blur-xs text-ink text-[10px] font-medium px-2.5 py-1 rounded-xs uppercase tracking-widest border border-line">
                                            Edition PDF
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-6 sm:p-7 flex flex-col flex-grow">
                                        <div className="flex-grow">
                                            <h3 className="text-xl sm:text-2xl font-serif text-ink mb-2.5 group-hover:text-accent-terracotta transition-colors">
                                                {catalogue.title}
                                            </h3>
                                            <p className="text-xs sm:text-sm text-ink-muted leading-relaxed line-clamp-3 mb-6 font-light">
                                                {catalogue.description}
                                            </p>
                                        </div>

                                        <div className="h-px w-full bg-line mb-6"></div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-3">
                                            <Button
                                                onClick={() => setSelectedCatalogue(catalogue)}
                                                className="flex-1 bg-accent-navy hover:bg-accent-navy-hover text-bg h-11 rounded-xs text-xs uppercase tracking-wider font-medium transition-colors cursor-pointer"
                                            >
                                                Request Lookbook
                                            </Button>

                                            {catalogue.pdfUrl && (
                                                <a
                                                    href={catalogue.pdfUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="shrink-0"
                                                    title="Open PDF Document"
                                                >
                                                    <div className="h-11 w-11 rounded-xs border border-line flex items-center justify-center text-ink-muted hover:text-ink hover:border-ink bg-surface-raised transition-colors">
                                                        <Eye className="h-4 w-4" />
                                                    </div>
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            {/* Request Modal */}
            {selectedCatalogue && (
                <RequestCatalogueModal
                    isOpen={!!selectedCatalogue}
                    onClose={() => setSelectedCatalogue(null)}
                    catalogueId={selectedCatalogue.id}
                    catalogueTitle={selectedCatalogue.title}
                />
            )}
        </>
    );
}