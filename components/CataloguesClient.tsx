// "use client";

// import { useState } from "react";
// import Image from "next/image";
// import { FileText, Download } from "lucide-react";

// import RequestCatalogueModal from "@/components/RequestCatalogueModal";
// import { Button } from "@/components/ui/button";

// interface Catalogue {
//     id: string;
//     title: string;
//     description: string;
//     coverImage: string;
//     pdfUrl: string;
// }

// interface CataloguesClientProps {
//     catalogues: Catalogue[];
// }

// export default function CataloguesClient({ catalogues }: CataloguesClientProps) {
//     const [selectedCatalogue, setSelectedCatalogue] = useState<Catalogue | null>(null);

//     return (
//         <>
//             <div className="container mx-auto px-4 py-42">
//                 {/* Header */}
//                 <div className="text-center max-w-3xl mx-auto mb-16">
//                     <h1 className="text-4xl md:text-5xl font-serif text-stone-900 mb-4">
//                         Our Catalogues
//                     </h1>
//                     <p className="text-lg text-stone-600">
//                         Explore our curated collections of luxury handcrafted rugs. Request a catalogue to discover the full range.
//                     </p>
//                 </div>

//                 {/* Catalogues Grid */}
//                 {catalogues.length === 0 ? (
//                     <div className="text-center py-16">
//                         <FileText className="h-16 w-16 mx-auto text-stone-300 mb-4" />
//                         <p className="text-stone-500">No catalogues available at the moment.</p>
//                     </div>
//                 ) : (
//                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
//                         {catalogues.map((catalogue) => (
//                             <div
//                                 key={catalogue.id}
//                                 className="group bg-white rounded-lg overflow-hidden border border-stone-200 shadow-sm hover:shadow-xl transition-all duration-300"
//                             >
//                                 {/* Cover Image */}
//                                 <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
//                                     <Image
//                                         src={catalogue.coverImage}
//                                         alt={catalogue.title}
//                                         fill
//                                         className="object-cover transition-transform duration-500 group-hover:scale-105"
//                                     />
//                                     <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
//                                 </div>

//                                 {/* Content */}
//                                 <div className="p-6 space-y-4">
//                                     <div>
//                                         <h3 className="text-xl font-serif text-stone-900 mb-2">
//                                             {catalogue.title}
//                                         </h3>
//                                         <p className="text-sm text-stone-600 line-clamp-3">
//                                             {catalogue.description}
//                                         </p>
//                                     </div>

//                                     {/* Actions */}
//                                     <div className="flex gap-3">
//                                         <Button
//                                             onClick={() => setSelectedCatalogue(catalogue)}
//                                             className="flex-1 bg-stone-900 hover:bg-stone-800 text-white"
//                                         >
//                                             <Download className="mr-2 h-4 w-4" />
//                                             Request Catalogue
//                                         </Button>
//                                         <a
//                                             href={catalogue.pdfUrl}
//                                             target="_blank"
//                                             rel="noopener noreferrer"
//                                             className="flex-shrink-0"
//                                         >
//                                             <Button variant="outline" size="icon" className="border-stone-300">
//                                                 <FileText className="h-4 w-4" />
//                                             </Button>
//                                         </a>
//                                     </div>
//                                 </div>
//                             </div>
//                         ))}
//                     </div>
//                 )}
//             </div>

//             {/* Request Modal */}
//             {selectedCatalogue && (
//                 <RequestCatalogueModal
//                     isOpen={!!selectedCatalogue}
//                     onClose={() => setSelectedCatalogue(null)}
//                     catalogueId={selectedCatalogue.id}
//                     catalogueTitle={selectedCatalogue.title}
//                 />
//             )}
//         </>
//     );
// }

"use client";

import { useState } from "react";
import Image from "next/image";
import { FileText, Download, Eye, ChevronRight } from "lucide-react";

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
            <main className="min-h-screen bg-stone-50">
                {/* ========================================
                    1. HERO SECTION (Dark & Moody)
                ======================================== */}
                <section className="relative bg-stone-900 py-24 md:py-42 px-4 overflow-hidden">
                    {/* Decorative Background Pattern */}
                    <div className="absolute inset-0 z-0">
                    <Image 
                        src="https://images.pexels.com/photos/7314471/pexels-photo-7314471.jpeg"
                        alt="Catalogue Background"
                        fill // Ye parent div ko pura fill karega
                        className="object-cover " // Opacity adjust kar lena (10-20 achi lagegi)
                    />
                    {/* Dark Overlay taaki text padha jaye */}
                    <div className="absolute inset-0 bg-stone-900/80" /> 
                    </div>
                    {/* <div className="absolute inset-0 opacity-10" 
                    // style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', 
                    style={ { backgroundImage: 'https://images.pexels.com/photos/7314471/pexels-photo-7314471.jpeg',
                    // backgroundSize: '40px 40px' 
                    }}></div> */}
                    
                    <div className="relative container mx-auto text-center max-w-3xl z-10">
                        <span className="text-amber-500 font-bold tracking-[0.2em] uppercase text-xs md:text-sm mb-4 block">
                            Curated Collections
                        </span>
                        <h1 className="text-4xl md:text-6xl font-serif text-white mb-6 leading-tight">
                            The Design Library
                        </h1>
                        <p className="text-lg text-stone-300 font-light leading-relaxed">
                            Dive into our world of craftsmanship. Download our exclusive catalogues to explore detailed specifications, patterns, and the stories behind our heritage rugs.
                        </p>
                    </div>
                </section>

                {/* ========================================
                    2. CATALOGUES GRID
                ======================================== */}
                <section className="container mx-auto px-4 py-20 -mt-16 relative z-20">
                    {catalogues.length === 0 ? (
                        <div className="bg-white rounded-2xl p-12 text-center shadow-xl border border-stone-100 max-w-md mx-auto">
                            <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FileText className="h-8 w-8 text-stone-400" />
                            </div>
                            <h3 className="text-xl font-serif text-stone-900 mb-2">Coming Soon</h3>
                            <p className="text-stone-500">We are curating new collections. Check back shortly.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
                            {catalogues.map((catalogue) => (
                                <div
                                    key={catalogue.id}
                                    className="group bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 flex flex-col h-full border border-stone-100/50"
                                >
                                    {/* Image Wrapper with "Book" feel */}
                                    <div className="relative aspect-[4/5] bg-stone-100 overflow-hidden cursor-pointer" onClick={() => setSelectedCatalogue(catalogue)}>
                                        <Image
                                            src={catalogue.coverImage}
                                            alt={catalogue.title}
                                            fill
                                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                        
                                        {/* Dark Overlay on Hover */}
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
                                            <div className="bg-white/20 backdrop-blur-md text-white px-6 py-3 rounded-full border border-white/30 flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                                                <Download className="w-4 h-4" />
                                                <span className="text-sm font-medium tracking-wide">Request Access</span>
                                            </div>
                                        </div>

                                        {/* Floating Badge */}
                                        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur text-stone-900 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">
                                            PDF
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-8 flex flex-col flex-grow">
                                        <div className="flex-grow">
                                            <h3 className="text-2xl font-serif text-stone-900 mb-3 group-hover:text-amber-700 transition-colors">
                                                {catalogue.title}
                                            </h3>
                                            <p className="text-sm text-stone-500 leading-relaxed line-clamp-3 mb-6">
                                                {catalogue.description}
                                            </p>
                                        </div>

                                        {/* Divider */}
                                        <div className="h-px w-full bg-stone-100 mb-6 group-hover:bg-amber-100 transition-colors"></div>

                                        {/* Action Buttons */}
                                        <div className="flex items-center gap-3">
                                            <Button
                                                onClick={() => setSelectedCatalogue(catalogue)}
                                                className="flex-1 bg-stone-900 hover:bg-stone-800 text-white h-12 rounded-lg text-xs uppercase tracking-widest font-bold shadow-md hover:shadow-lg transition-all"
                                            >
                                                Get Catalogue
                                            </Button>
                                            
                                            {/* Preview Button (Direct Link) */}
                                            <a
                                                href={catalogue.pdfUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex-shrink-0"
                                                title="Preview PDF"
                                            >
                                                <div className="h-12 w-12 rounded-lg border border-stone-200 flex items-center justify-center text-stone-400 hover:text-amber-600 hover:border-amber-200 hover:bg-amber-50 transition-all duration-300">
                                                    <Eye className="h-5 w-5" />
                                                </div>
                                            </a>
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