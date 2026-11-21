import Link from "next/link";
import { Home, Grid3x3, ArrowRight, Search, Compass } from "lucide-react";
import { siteConfig } from "@/lib/siteConfig";
import "./globals.css";

const POPULAR_HUBS = [
  { name: "Hand-Knotted Rugs", href: "/category/hand-knotted-rugs", desc: "Heirloom pure wool & silk carpets" },
  { name: "Hand-Tufted Rugs", href: "/category/hand-tufted-rugs", desc: "Sculptural architectural piles" },
  { name: "Bespoke Commissions", href: "/customize-inquiry", desc: "Tailored sizing, dyes & motifs" },
  { name: "The Knotiq Journal", href: "/blog", desc: "KPSI, sizing guides & weaving rituals" },
  { name: "Care & Preservation", href: "/care-guide", desc: "Stain treatment & wool maintenance" },
];

export default function NotFound() {
  return (
    <html lang="en">
      <body className="font-sans antialiased bg-[#fafaf9]">
        <div className="min-h-screen w-full bg-[#fafaf9] flex items-center justify-center pt-28 pb-16 px-6">
      <div className="max-w-5xl w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Side: 404 Headline & Search */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <span className="text-xs uppercase tracking-[0.25em] font-semibold text-[#8a5a2b] block">
                Error 404 &bull; Page Not Found
              </span>
              <h1 className="font-serif text-6xl sm:text-7xl font-light text-stone-900 tracking-tight">
                Lost in the Weave
              </h1>
              <p className="text-stone-600 text-base md:text-lg font-light leading-relaxed max-w-lg">
                The atelier record or carpet page you are looking for has been moved, renamed, or retired.
              </p>
            </div>

            {/* Direct Search Bar */}
            <form action="/rugs" method="GET" className="max-w-md">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-stone-400 absolute left-4 pointer-events-none" />
                <input
                  type="text"
                  name="search"
                  placeholder="Search rugs by name, style, or color..."
                  aria-label="Search artisan rugs"
                  className="w-full bg-white border border-stone-200 text-stone-900 pl-11 pr-28 py-3.5 text-xs rounded-xs shadow-xs focus:outline-none focus:border-stone-900 transition-colors"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 bottom-1.5 bg-stone-900 text-white px-4 text-[11px] font-semibold uppercase tracking-wider rounded-xs hover:bg-stone-800 transition-colors"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/"
                className="group inline-flex items-center gap-2.5 bg-stone-900 text-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] hover:bg-stone-800 transition-all rounded-xs shadow-xs"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Return Home</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/collections"
                className="group inline-flex items-center gap-2.5 bg-white border border-stone-200 text-stone-900 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] hover:border-stone-900 transition-all rounded-xs shadow-xs"
              >
                <Grid3x3 className="w-3.5 h-3.5" />
                <span>View Collections</span>
              </Link>
            </div>

            {/* Concierge Help */}
            <div className="pt-6 border-t border-stone-200 text-xs text-stone-600 space-y-1">
              <p className="font-medium text-stone-900">Need personal assistance finding a rug?</p>
              <p>
                Email our concierge at{" "}
                <a href={`mailto:${siteConfig.contact.email}`} className="text-stone-900 underline font-medium">
                  {siteConfig.contact.email}
                </a>{" "}
                or WhatsApp us at{" "}
                <a
                  href={`https://wa.me/${siteConfig.contact.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-stone-900 underline font-medium"
                >
                  +{siteConfig.contact.whatsappNumber}
                </a>
                .
              </p>
            </div>
          </div>

          {/* Right Side: Popular Directory Hubs */}
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center gap-2 text-stone-900">
              <Compass className="w-4 h-4 text-[#8a5a2b]" />
              <h2 className="font-serif text-lg font-medium">Popular Atelier Hubs</h2>
            </div>

            <div className="space-y-3">
              {POPULAR_HUBS.map((hub) => (
                <Link
                  key={hub.href}
                  href={hub.href}
                  className="group block p-3.5 rounded-xl border border-stone-100 hover:border-stone-300 hover:bg-stone-50/60 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-900 tracking-wide group-hover:text-[#8a5a2b] transition-colors">
                      {hub.name}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <p className="text-[11px] text-stone-500 font-light mt-0.5">{hub.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </body>
</html>
);
}
