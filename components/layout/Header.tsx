/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { Search, Menu, ShoppingCart, Heart } from "lucide-react";
import { navLinks } from "../data/mock";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { Separator } from "@/components/ui/separator";
import UserNav from "./UserNav";
import CurrencySwitcher from "./CurrencySwitcher";
import { useClickOutside } from "@/hooks/use-click-outside";
import { useCartStore } from "@/store/cart-store";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
// import SignInModal from "./SignInModal";
// import SignUpModal from "./SignUpModal";
// import ForgotPasswordModal from "./ForgotPasswordModal";

import dynamic from "next/dynamic";

import ArtisanNavDropdown from "./ArtisanNavDropdown";
import RugsNavDropdown from "./RugsNavDropdown";

// SSR false karne se ye component server pe load hi nahi hoga
// Seedha client pe load hoga, to 'mounted' check ki zaroorat nahi padegi
const SignInModal = dynamic(() => import("./SignInModal"), {
  ssr: false,
});

const SignUpModal = dynamic(() => import("./SignUpModal"), {
  ssr: false,
});

const ForgotPasswordModal = dynamic(() => import("./ForgotPasswordModal"), {
  ssr: false,
});

// Define the shape of a single navigation link
interface NavLink {
  text: string;
  href: string;
}

// Assuming your mock data structure looks like this
interface NavLinksData {
  primary: NavLink[];
  secondary: NavLink[];
}

// 👇 1. Define Settings Interface
interface HeaderProps {
  settings: {
    announcementText: string | null;
    announcementEnabled: boolean;
    isPriceVisible?: boolean;
    // Add other setting fields if needed
  } | null;
}

const Header: React.FC<HeaderProps> = ({ settings }) => {
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isSignInOpen, setIsSignInOpen] = useState<boolean>(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [isArtisanHovered, setIsArtisanHovered] = useState<boolean>(false);
  const [isRugsHovered, setIsRugsHovered] = useState<boolean>(false);
  const rugsHoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const cartCount = useCartStore((state) => state.cartCount);
  const syncCartCount = useCartStore((state) => state.syncCartCount);

  useEffect(() => {
    syncCartCount();
  }, [syncCartCount]);

  const handleRugsMouseEnter = () => {
    if (rugsHoverTimeoutRef.current) {
      clearTimeout(rugsHoverTimeoutRef.current);
    }
    setIsRugsHovered(true);
  };

  const handleRugsMouseLeave = () => {
    rugsHoverTimeoutRef.current = setTimeout(() => {
      setIsRugsHovered(false);
    }, 180);
  };
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [lastScrollY, setLastScrollY] = useState<number>(0);

  // Announcement Carousel State & Slides
  const defaultAnnouncements = useMemo(
    () => [
      "✈️ Free Worldwide Insured Shipping • USA · UAE · UK · India",
      "✨ Handcrafted in Bhadohi, India • Generational Artisan Legacy",
      "🏛️ Dubai Concierge & Bespoke Custom Rugs Direct From Atelier",
    ],
    []
  );

  const announcements = useMemo(() => {
    if (settings?.announcementEnabled && settings?.announcementText?.trim()) {
      const raw = settings.announcementText.trim();
      if (raw.includes("|") || raw.includes("\n")) {
        const parts = raw
          .split(/[|\n]/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (parts.length > 0) return parts;
      }
      return [raw, defaultAnnouncements[1], defaultAnnouncements[2]];
    }
    return defaultAnnouncements;
  }, [settings?.announcementEnabled, settings?.announcementText, defaultAnnouncements]);

  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [isAnnouncementPaused, setIsAnnouncementPaused] = useState(false);

  useEffect(() => {
    if (announcements.length <= 1 || isAnnouncementPaused) return;
    const interval = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % announcements.length);
    }, 4200);
    return () => clearInterval(interval);
  }, [announcements.length, isAnnouncementPaused]);

  // Search States
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const router = useRouter();

  const searchRef = useRef<HTMLDivElement>(null);

  // Close search on outside click
  // @ts-ignore
  useClickOutside(searchRef, () => {
    if (isSearchOpen) setIsSearchOpen(false);
  });

  // Debounce Logic
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 0) {
        setIsSearching(true);
        // Dynamically import the action to avoid build issues if it's not available at build time
        const { searchProducts } = await import("@/actions/product");
        const res = await searchProducts(searchQuery);
        if (res.success) {
          setSearchResults(res.data || []);
          setRedirectUrl(res.redirectUrl || null);
        }
        setIsSearching(false);
      } else {
        setSearchResults([]);
        setRedirectUrl(null);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);


  const openSignUp = () => {
    setIsSignInOpen(false);
    setTimeout(() => {
      setIsSignUpOpen(true);
    }, 300);
  };

  const openSignIn = () => {
    setIsSignUpOpen(false);
    setIsForgotOpen(false);
    setTimeout(() => {
      setIsSignInOpen(true);
    }, 300);
  };

  const openForgot = () => {
    setIsSignInOpen(false);
    setIsForgotOpen(true);
  };

  const pathname = usePathname();
  const isHomePage = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setIsScrolled(currentScrollY > 100);
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const headerBg =
    isHomePage && !isScrolled ? "bg-transparent" : "bg-white shadow-sm";
  const textColor = isHomePage && !isScrolled ? "text-white" : "text-stone-900";
  const borderColor =
    isHomePage && !isScrolled ? "border-white" : "border-stone-900";
  const buttonHoverBg =
    isHomePage && !isScrolled
      ? "hover:bg-white hover:text-stone-900"
      : "hover:bg-stone-900 hover:text-white";

  const links = navLinks as NavLinksData;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isVisible ? "translate-y-0" : "-translate-y-full"
        } ${headerBg}`}
    >
      {/* Secondary Navigation */}
      <nav className=" bg-transparent">
        <div className="max-w-480 mx-auto px-6 lg:px-12">
          <div className="flex justify-between items-center py-1">
            {/* Left - Secondary Links */}
            <div className="hidden md:flex items-center space-x-6">
              {links.secondary.map((link: NavLink, index: number) => {
                const isActive = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
                const isTrade = link.href === '/trade';
                return (
                  <Link
                    key={index}
                    href={link.href}
                    prefetch={true}
                    className={`${textColor} text-xs tracking-wide hover:opacity-70 transition-opacity font-light flex items-center gap-1.5 ${isActive ? 'border-b border-current font-medium' : ''}`}
                  >
                    <span>{link.text}</span>
                    {isTrade && (
                      <span className="text-[9px] uppercase tracking-wider font-semibold px-1 py-0.5 bg-amber-500/15 text-amber-600 border border-amber-500/30 rounded">
                        B2B
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Center - Announcement Carousel */}
            <div
              className="flex-1 max-w-xl mx-auto flex items-center justify-center px-2 relative h-5 overflow-hidden select-none group"
              onMouseEnter={() => setIsAnnouncementPaused(true)}
              onMouseLeave={() => setIsAnnouncementPaused(false)}
            >
              {announcements.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setAnnouncementIdx(
                      (prev) => (prev - 1 + announcements.length) % announcements.length
                    )
                  }
                  className={`hidden md:flex absolute left-0 z-10 p-0.5 opacity-0 group-hover:opacity-70 hover:opacity-100 transition-opacity ${textColor}`}
                  aria-label="Previous announcement"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              )}

              {announcements.map((text, idx) => {
                const isActive = idx === announcementIdx;
                const isPrev =
                  idx ===
                  (announcementIdx - 1 + announcements.length) %
                    announcements.length;
                return (
                  <div
                    key={idx}
                    className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ease-in-out px-4 ${
                      isActive
                        ? "opacity-100 translate-y-0"
                        : isPrev
                        ? "opacity-0 -translate-y-4 pointer-events-none"
                        : "opacity-0 translate-y-4 pointer-events-none"
                    }`}
                  >
                    <span
                      className={`${textColor} text-[11px] md:text-xs font-medium tracking-[0.12em] uppercase truncate text-center`}
                    >
                      {text}
                    </span>
                  </div>
                );
              })}

              {announcements.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setAnnouncementIdx((prev) => (prev + 1) % announcements.length)
                  }
                  className={`hidden md:flex absolute right-0 z-10 p-0.5 opacity-0 group-hover:opacity-70 hover:opacity-100 transition-opacity ${textColor}`}
                  aria-label="Next announcement"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )}
            </div>

            {/* Right - User Navigation & Currency Switcher */}
            <div className="flex items-center space-x-3">
              <CurrencySwitcher textColor={textColor} />
              <UserNav
                onSignInClick={() => setIsSignInOpen(!isSignInOpen)}
                textColor={textColor}
                borderColor={borderColor}
                buttonHoverBg={buttonHoverBg}
              />
            </div>
          </div>
        </div>
      </nav>
      <Separator className="border-b border-gray-200" />

      {/* Primary Navigation */}
      <nav className="bg-transparent">
        <div className="max-w-480 mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Trigger (Hamburger) */}
            <div className="lg:hidden flex items-center mr-4">
              <Sheet>
                <SheetTrigger asChild>
                  <button
                    aria-label="Open menu"
                    className={`${textColor} p-2 -ml-2 hover:bg-stone-100/10 rounded-full transition-colors`}
                  >
                    <Menu className="w-6 h-6" aria-hidden="true" />
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[85vw] sm:w-87.5 p-0 border-r-0 bg-white">
                  <SheetTitle className="sr-only">Site Navigation Menu</SheetTitle>
                  <SheetDescription className="sr-only">
                    Browse handmade rugs, categories, collections, and manage account
                  </SheetDescription>
                  <div className="flex flex-col h-full">
                    {/* Mobile Menu Header */}
                    <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
                      <span className="font-serif text-xl text-stone-900 font-medium">
                        Menu
                      </span>
                      <CurrencySwitcher />
                    </div>

                    {/* Mobile Quick Action Buttons: Cart & Wishlist */}
                    <div className="grid grid-cols-2 gap-3 px-6 pt-5 pb-2">
                      <SheetClose asChild>
                        <Link
                          href="/cart"
                          className="flex items-center justify-between p-3 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 transition-colors shadow-2xs"
                        >
                          <div className="flex items-center gap-2">
                            <ShoppingCart className="w-4 h-4 text-stone-800" />
                            <span className="text-xs font-semibold text-stone-900">Cart</span>
                          </div>
                          {cartCount > 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-stone-900 text-white rounded-full">
                              {cartCount > 9 ? "9+" : cartCount}
                            </span>
                          )}
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link
                          href="/wishlist"
                          className="flex items-center justify-between p-3 rounded-xl border border-stone-200 bg-stone-50 hover:bg-stone-100 transition-colors shadow-2xs"
                        >
                          <div className="flex items-center gap-2">
                            <Heart className="w-4 h-4 text-red-500 fill-red-50" />
                            <span className="text-xs font-semibold text-stone-900">Wishlist</span>
                          </div>
                        </Link>
                      </SheetClose>
                    </div>

                    {/* Mobile Menu Links */}
                    <div className="flex-1 overflow-y-auto py-6 px-6">
                      <nav className="flex flex-col space-y-6">
                        <div className="flex flex-col space-y-4">
                          {links.primary.map((link, idx) => {
                            const isRugs = link.text === "Rugs" || link.href === "/rugs" || link.href === "/category/rugs";
                            return (
                              <div key={idx} className="flex flex-col space-y-2">
                                <SheetClose asChild>
                                  <Link
                                    href={link.href === "/category/rugs" ? "/rugs" : link.href}
                                    className={`text-xl font-serif text-stone-900 hover:text-[#b8860b] transition-colors flex items-center justify-between ${
                                      link.href === "/artisans" ? "font-bold text-amber-800" : ""
                                    }`}
                                  >
                                    <span>{link.text}</span>
                                    {link.href === "/artisans" && (
                                      <span className="text-xs bg-amber-100 border border-amber-300 text-amber-900 font-sans font-semibold px-2.5 py-0.5 rounded-full">
                                        Craftspeople
                                      </span>
                                    )}
                                  </Link>
                                </SheetClose>

                                {isRugs && (
                                  <div className="pl-4 flex flex-col space-y-2 border-l-2 border-stone-200 my-1">
                                    {[
                                      { name: "All Rugs", href: "/rugs" },
                                      { name: "Hand-Knotted Rugs", href: "/category/hand-knotted-rugs" },
                                      { name: "Hand-Tufted Rugs", href: "/category/hand-tufted-rugs" },
                                      { name: "Hand-Loom Rugs", href: "/category/hand-loom-rugs" },
                                      { name: "Flat-Weave Rugs", href: "/category/flat-weave-rugs" },
                                    ].map((cat) => (
                                      <SheetClose key={cat.href} asChild>
                                        <Link
                                          href={cat.href}
                                          className="text-sm font-sans text-stone-600 hover:text-stone-950 transition-colors py-0.5"
                                        >
                                          {cat.name}
                                        </Link>
                                      </SheetClose>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        <Separator className="bg-stone-100" />
                        <div className="flex flex-col space-y-3">
                          {links.secondary.map((link, idx) => {
                            const isTrade = link.href === "/trade";
                            return (
                              <SheetClose key={idx} asChild>
                                <Link
                                  href={link.href}
                                  className={`text-base transition-colors font-light flex items-center justify-between ${
                                    isTrade ? "text-amber-800 font-medium" : "text-stone-500 hover:text-stone-900"
                                  }`}
                                >
                                  <span>{link.text}</span>
                                  {isTrade && (
                                    <span className="text-[10px] tracking-wider uppercase bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full font-semibold">
                                      B2B
                                    </span>
                                  )}
                                </Link>
                              </SheetClose>
                            );
                          })}
                        </div>
                      </nav>
                    </div>

                    {/* Mobile Menu Footer */}
                    <div className="p-6 bg-stone-50 border-t border-stone-100">
                      <div className="flex flex-col space-y-4">
                        {!isSignInOpen ? (
                          <button
                            onClick={() => setIsSignInOpen(true)}
                            className="w-full py-3 bg-stone-900 text-white text-sm font-medium uppercase tracking-wider rounded-full"
                          >
                            Sign In
                          </button>
                        ) : null}
                        <p className="text-xs text-center text-stone-400">
                          © {new Date().getFullYear()} Knotiq Rugs
                        </p>
                      </div>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Logo */}
            <Link href="/" className="shrink-0 relative z-10">
              <Image
                src="/logo.png"
                width={70}
                height={70}
                className="w-12.5 h-12.5 md:w-17.5 md:h-17.5 object-contain"
                alt="Knotiq Rugs"
              />
            </Link>

            {/* Center - Primary Links (Desktop) */}
            <div className="hidden lg:flex items-center space-x-8">
              {links.primary.map((link: NavLink, index: number) => {
                const isActive = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
                const isArtisansLink = link.href === '/artisans';
                const isRugsLink = link.text === "Rugs" || link.href === "/rugs" || link.href === "/category/rugs";

                if (isRugsLink) {
                  return (
                    <div
                      key={index}
                      className="relative py-4"
                      onMouseEnter={handleRugsMouseEnter}
                      onMouseLeave={handleRugsMouseLeave}
                    >
                      <Link
                        href={link.href}
                        prefetch={true}
                        className={`${textColor} text-sm tracking-wide hover:opacity-70 transition-opacity font-light flex items-center gap-1.5 ${
                          isActive ? 'border-b border-current font-medium' : ''
                        }`}
                      >
                        {link.text}
                        <svg
                          className={`w-3 h-3 transition-transform duration-200 opacity-60 ${
                            isRugsHovered ? 'rotate-180' : ''
                          }`}
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </Link>
                    </div>
                  );
                }

                if (isArtisansLink) {
                  return (
                    <div
                      key={index}
                      className="relative py-4"
                      onMouseEnter={() => setIsArtisanHovered(true)}
                      onMouseLeave={() => setIsArtisanHovered(false)}
                    >
                      <Link
                        href={link.href}
                        prefetch={true}
                        className={`${textColor} text-sm tracking-wide hover:opacity-70 transition-opacity font-light flex items-center gap-1.5 ${
                          isActive ? 'border-b border-current font-medium' : ''
                        }`}
                      >
                        {link.text}
                        <span className="text-[10px] bg-amber-500/15 text-amber-500 font-semibold px-1.5 py-0.5 rounded-full uppercase tracking-wider border border-amber-500/30">
                          Story
                        </span>
                      </Link>

                      {isArtisanHovered && (
                        <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50">
                          <ArtisanNavDropdown onClose={() => setIsArtisanHovered(false)} />
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={index}
                    href={link.href}
                    prefetch={true}
                    className={`${textColor} text-sm tracking-wide hover:opacity-70 transition-opacity font-light ${
                      isActive ? 'border-b border-current font-medium' : ''
                    }`}
                  >
                    {link.text}
                  </Link>
                );
              })}
            </div>

            {/* Right - Search & Icons */}
            <div className="flex items-center gap-2 md:gap-4">
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className={`flex items-center ${textColor} text-sm tracking-wide hover:opacity-70 transition-opacity font-light`}
                aria-label="Search"
              >
                <Search className="w-5 h-5 md:w-4 md:h-4 md:mr-2" />
                <span className="hidden md:inline">Search</span>
              </button>

              {/* Mobile Header Quick Wishlist & Cart icons */}
              <div className="flex items-center gap-1 lg:hidden">
                <Link
                  href="/wishlist"
                  className={`p-2 rounded-full hover:bg-black/5 transition-colors ${textColor}`}
                  aria-label="Wishlist"
                  title="Wishlist"
                >
                  <Heart className="w-5 h-5" />
                </Link>
                <Link
                  href="/cart"
                  className={`relative p-2 rounded-full hover:bg-black/5 transition-colors ${textColor}`}
                  aria-label="Shopping Cart"
                  title="Cart"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 h-4 min-w-[16px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-stone-900 rounded-full border border-white">
                      {cartCount > 9 ? "9+" : cartCount}
                    </span>
                  )}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Loloi Rugs-Style Full-Width E-commerce Mega Menu */}
      {isRugsHovered && (
        <div
          className="absolute top-full left-0 right-0 w-full z-50 animate-in fade-in-0 duration-200"
          onMouseEnter={handleRugsMouseEnter}
          onMouseLeave={handleRugsMouseLeave}
        >
          <RugsNavDropdown onClose={() => setIsRugsHovered(false)} />
        </div>
      )}

      {/* Search Overlay */}
      {isSearchOpen && (
        <div
          ref={searchRef}
          className="absolute top-full left-0 right-0 bg-white shadow-xl animate-in slide-in-from-top-2 duration-200 border-t border-stone-100 max-h-[80vh] overflow-y-auto"
        >
          <div className="max-w-480 mx-auto px-6 lg:px-12 py-6 md:py-8">
            <div className="relative max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-0 top-3 w-5 h-5 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search for rugs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full border-b border-stone-300 pb-3 pl-8 text-lg focus:outline-none focus:border-stone-900 font-light placeholder:text-stone-300"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const targetUrl = redirectUrl || `/rugs?q=${searchQuery}`;
                      router.push(targetUrl);
                      setIsSearchOpen(false);
                    }
                  }}
                />
                {isSearching && (
                  <div className="absolute right-12 top-0">
                    <div className="w-5 h-5 border-2 border-stone-300 border-t-stone-900 rounded-full animate-spin"></div>
                  </div>
                )}
                <button
                  onClick={() => setIsSearchOpen(false)}
                  className="absolute right-0 top-0 text-stone-500 hover:text-stone-900 transition-colors"
                >
                  <span className="text-sm uppercase tracking-wider font-medium">Close</span>
                </button>
              </div>
            </div>

            <div className="mt-8 max-w-2xl mx-auto min-h-15">
              {/* Results */}
              {searchQuery.length > 0 ? (
                <div>
                  {searchResults.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                      <p className="text-xs text-stone-500 tracking-wide mb-2 uppercase">
                        Products ({searchResults.length})
                      </p>
                      {searchResults.map((product) => (
                        <Link
                          key={product.id}
                          href={`/product/${product.slug}`}
                          onClick={() => setIsSearchOpen(false)}
                          className="flex items-center gap-4 p-2 hover:bg-stone-50 rounded-lg transition-colors group"
                        >
                          <div className="relative w-16 h-16 bg-stone-100 rounded-md overflow-hidden shrink-0">
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-serif text-stone-900 group-hover:text-[#b8860b] transition-colors">
                              {product.name}
                            </h4>
                            <p className="text-xs text-stone-500">{product.category}</p>
                          </div>
                          {settings?.isPriceVisible && (
                            <div className="text-sm font-medium text-stone-900">
                              ${product.price.toFixed(2)}
                            </div>
                          )}
                        </Link>
                      ))}
                      <div className="text-center mt-4">
                        <Link href={redirectUrl || `/rugs?q=${searchQuery}`} onClick={() => setIsSearchOpen(false)} className="text-xs text-stone-500 hover:text-stone-900 underline underline-offset-4">
                          View all results
                        </Link>
                      </div>
                    </div>
                  ) : (
                    !isSearching && (
                      <div className="text-center py-10 text-stone-400">
                        <p>No products found for &quot;{searchQuery}&quot;</p>
                      </div>
                    )
                  )}
                </div>
              ) : (
                /* Default Suggestions */
                <div>
                  <p className="text-xs text-stone-500 tracking-wide mb-3 uppercase">
                    Popular Collections
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href="/rugs"
                      className="text-sm px-4 py-2 bg-stone-100 text-stone-700 hover:bg-stone-900 hover:text-white transition-colors rounded-full"
                    >
                      All Rugs
                    </Link>
                    <Link
                      href="/category/wall-arts"
                      className="text-sm px-4 py-2 bg-stone-100 text-stone-700 hover:bg-stone-900 hover:text-white transition-colors rounded-full"
                    >
                      Wall Arts
                    </Link>
                    <Link
                      href="/category/pillows"
                      className="text-sm px-4 py-2 bg-stone-100 text-stone-700 hover:bg-stone-900 hover:text-white transition-colors rounded-full"
                    >
                      Pillows
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
        onSwitchToSignUp={openSignUp}
        onSwitchToForgot={openForgot}
      />

      <SignUpModal
        isOpen={isSignUpOpen}
        onClose={() => setIsSignUpOpen(false)}
        onSwitchToSignIn={openSignIn}
      />

      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        onBackToSignIn={openSignIn}
      />
    </header>
  );
};

export default Header;
