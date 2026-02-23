import Link from "next/link";
import { Home, Grid3x3, ArrowRight } from "lucide-react";

export default function NotFound() {
    return (
        <div className="min-h-screen w-full bg-[#fafaf9] flex items-center justify-center pt-24 px-6">
            <div className="max-w-4xl w-full">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">

                    {/* Left Side - Content */}
                    <div className="text-center lg:text-left space-y-8">
                        {/* 404 Number - Large Serif */}
                        <div className="space-y-4">
                            <h1 className="font-serif text-8xl md:text-9xl font-light text-stone-900 tracking-tight">
                                404
                            </h1>
                            <div className="w-16 h-px bg-stone-300 mx-auto lg:mx-0" />
                        </div>

                        {/* Headline */}
                        <div className="space-y-3">
                            <h2 className="font-serif text-3xl md:text-4xl text-stone-900 font-normal">
                                Lost in the Weave
                            </h2>
                            <p className="text-stone-600 text-base md:text-lg font-light leading-relaxed max-w-md mx-auto lg:mx-0">
                                The page you are looking for has been moved or no longer exists.
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
                            {/* Primary Button */}
                            <Link
                                href="/"
                                className="group inline-flex items-center justify-center gap-3 bg-stone-900 text-white px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-stone-800 transition-all duration-300"
                            >
                                <Home className="w-4 h-4" />
                                <span>Return Home</span>
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                            </Link>

                            {/* Secondary Link */}
                            <Link
                                href="/collections"
                                className="group inline-flex items-center justify-center gap-3 text-stone-900 px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] border-b-2 border-transparent hover:border-stone-900 transition-all duration-300"
                            >
                                <Grid3x3 className="w-4 h-4" />
                                <span>View Collections</span>
                            </Link>
                        </div>

                        {/* Additional Help Text */}
                        <div className="pt-8 border-t border-stone-200">
                            <p className="text-xs text-stone-500 uppercase tracking-widest">
                                Need assistance?
                            </p>
                            <p className="text-sm text-stone-600 mt-2 font-light">
                                Contact us at{" "}
                                <a
                                    href="tel:972-585-5703"
                                    className="text-stone-900 hover:underline font-medium"
                                >
                                    972-585-5703
                                </a>
                            </p>
                        </div>
                    </div>

                    {/* Right Side - Decorative Pattern */}
                    <div className="hidden lg:block relative">
                        {/* Parent div ko flex banaya taaki text center ho sake */}
                        <div className="aspect-square w-full relative overflow-hidden bg-stone-100 flex items-center justify-center">
                            
                            {/* Abstract Geometric Pattern (Ab absolute background ban gaya hai) */}
                            <svg
                                className="absolute inset-0 w-full h-full opacity-20"
                                viewBox="0 0 400 400"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                {/* Geometric rug-inspired pattern */}
                                <pattern
                                    id="rug-pattern"
                                    x="0"
                                    y="0"
                                    width="100"
                                    height="100"
                                    patternUnits="userSpaceOnUse"
                                >
                                    <rect x="0" y="0" width="50" height="50" fill="#1c1917" opacity="0.1" />
                                    <rect x="50" y="50" width="50" height="50" fill="#1c1917" opacity="0.1" />
                                    <circle cx="25" cy="25" r="15" stroke="#1c1917" strokeWidth="1" fill="none" />
                                    <circle cx="75" cy="75" r="15" stroke="#1c1917" strokeWidth="1" fill="none" />
                                    <line x1="0" y1="0" x2="100" y2="100" stroke="#1c1917" strokeWidth="0.5" />
                                    <line x1="100" y1="0" x2="0" y2="100" stroke="#1c1917" strokeWidth="0.5" />
                                </pattern>
                                <rect width="400" height="400" fill="url(#rug-pattern)" />
                            </svg>

                            {/* Overlay gradient */}
                            <div className="absolute inset-0 bg-gradient-to-br from-stone-50/50 to-transparent pointer-events-none" />

                            {/* 👇 NAYA TEXT OVERLAY YAHAN HAI 👇 */}
                            <div className="relative z-10 text-center p-8 bg-white/70 backdrop-blur-sm border border-stone-200/50 rounded shadow-sm max-w-[80%]">
                                <h2 className="text-3xl md:text-4xl font-serif text-stone-800 tracking-wide">
                                    Splendid Carpet
                                </h2>
                                <div className="flex items-center justify-center gap-4 mt-3">
                                    <div className="h-px bg-stone-400 w-8"></div>
                                    <p className="text-sm uppercase tracking-[0.3em] text-stone-600 font-medium">
                                        Emporium
                                    </p>
                                    <div className="h-px bg-stone-400 w-8"></div>
                                </div>
                            </div>

                        </div>

                        {/* Decorative corner elements */}
                        <div className="absolute -top-4 -right-4 w-24 h-24 border-t-2 border-r-2 border-stone-300" />
                        <div className="absolute -bottom-4 -left-4 w-24 h-24 border-b-2 border-l-2 border-stone-300" />
                    </div>
                </div>

                {/* Bottom Breadcrumb-style hint */}
                <div className="mt-16 pt-8 border-t border-stone-200 text-center lg:text-left">
                    <p className="text-xs text-stone-400 uppercase tracking-widest font-light">
                        Popular Pages
                    </p>
                    <div className="flex flex-wrap gap-4 mt-4 justify-center lg:justify-start">
                        <Link
                            href="/about"
                            className="text-sm text-stone-600 hover:text-stone-900 transition-colors"
                        >
                            About Us
                        </Link>
                        <span className="text-stone-300">•</span>
                        <Link
                            href="/contact"
                            className="text-sm text-stone-600 hover:text-stone-900 transition-colors"
                        >
                            Contact
                        </Link>
                        <span className="text-stone-300">•</span>
                        <Link
                            href="/collections"
                            className="text-sm text-stone-600 hover:text-stone-900 transition-colors"
                        >
                            Collections
                        </Link>
                        <span className="text-stone-300">•</span>
                        <Link
                            href="/customize-inquiry"
                            className="text-sm text-stone-600 hover:text-stone-900 transition-colors"
                        >
                            Custom Rugs
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
