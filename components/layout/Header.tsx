"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { Search, Menu, ShoppingCart, Heart, X, ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import UserNav from "./UserNav";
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
import dynamic from "next/dynamic";
import RugsNavDropdown from "./RugsNavDropdown";

const SignInModal = dynamic(() => import("./SignInModal"), { ssr: false });
const SignUpModal = dynamic(() => import("./SignUpModal"), { ssr: false });
const ForgotPasswordModal = dynamic(() => import("./ForgotPasswordModal"), { ssr: false });

interface HeaderProps {
  settings: {
    announcementText: string | null;
    announcementEnabled: boolean;
    isPriceVisible?: boolean;
    supportEmail?: string;
    supportPhone?: string;
  } | null;
}

export default function Header({ settings }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === "/";

  // Navigation Links
  const primaryNav = [
    { text: "Rugs", href: "/rugs", hasMegaMenu: true },
    { text: "Collections", href: "/collections" },
    { text: "Custom Rugs", href: "/customize-inquiry" },
    { text: "Trade", href: "/trade", badge: "B2B" },
    { text: "Our Story", href: "/about" },
    { text: "Contact", href: "/contact" },
  ];

  // States
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [isRugsHovered, setIsRugsHovered] = useState(false);
  const rugsHoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  // Cart
  const cartCount = useCartStore((state) => state.cartCount);
  const syncCartCount = useCartStore((state) => state.syncCartCount);

  useEffect(() => {
    syncCartCount();
  }, [syncCartCount]);

  // Rugs mega menu hover handlers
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

  // Scroll detection for sticky shrink & hide/show
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 120) {
        setIsVisible(false);
        setIsRugsHovered(false);
      } else {
        setIsVisible(true);
      }
      setIsScrolled(currentScrollY > 50);
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  // Single Slim Announcement Line (No Emojis, Quiet Luxury, 3 Messages)
  const announcements = useMemo(() => {
    const list = [
      "Complimentary insured worldwide delivery • Direct from Bhadohi master looms",
      "Bespoke custom sizes, palettes & architectural forms handcrafted to order",
      "Global interior trade program & dedicated concierge service in Dubai",
    ];
    if (settings?.announcementEnabled && settings?.announcementText?.trim()) {
      const custom = settings.announcementText.trim();
      if (!list.includes(custom)) {
        return [custom, list[1], list[2]];
      }
    }
    return list;
  }, [settings?.announcementEnabled, settings?.announcementText]);

  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [isAnnouncementPaused, setIsAnnouncementPaused] = useState(false);

  useEffect(() => {
    if (announcements.length <= 1 || isAnnouncementPaused) return;
    const interval = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % announcements.length);
    }, 4800);
    return () => clearInterval(interval);
  }, [announcements.length, isAnnouncementPaused]);

  // Search logic
  const [searchQuery, setSearchQuery] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [redirectUrl, setRedirectUrl] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // @ts-expect-error - useClickOutside ref type
  useClickOutside(searchRef, () => {
    if (isSearchOpen) setIsSearchOpen(false);
  });

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 0) {
        setIsSearching(true);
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
    }, 280);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Visual header styling classes based on scroll state
  const isTransparent = isHomePage && !isScrolled;
  const headerContainerClass = isTransparent
    ? "bg-gradient-to-b from-black/75 via-black/35 to-transparent text-white"
    : "bg-bg/95 backdrop-blur-md text-ink border-b border-line shadow-xs";

  const textColor = isTransparent ? "text-white" : "text-ink";
  const textMutedColor = isTransparent ? "text-white/80" : "text-ink-muted";
  const hoverBgColor = isTransparent
    ? "hover:bg-white/10"
    : "hover:bg-surface";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isVisible ? "translate-y-0" : "-translate-y-full"
      } ${headerContainerClass}`}
    >
      {/* 1. SINGLE SLIM ANNOUNCEMENT BAR (ROTATING, NO EMOJIS, QUIET LUXURY) */}
      <div
        className={`w-full py-1.5 px-4 text-center border-b transition-colors select-none ${
          isTransparent
            ? "border-white/10 bg-black/25 text-white/90"
            : "border-line bg-surface text-ink-muted"
        }`}
        onMouseEnter={() => setIsAnnouncementPaused(true)}
        onMouseLeave={() => setIsAnnouncementPaused(false)}
      >
        <div className="max-w-[1280px] mx-auto flex items-center justify-center relative min-h-[22px]">
          <p className="text-[11px] sm:text-xs font-normal tracking-wide transition-opacity duration-300 font-sans">
            {announcements[announcementIdx]}
          </p>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION BAR */}
      <nav className={`transition-all duration-300 ${isScrolled ? "py-2.5 sm:py-3" : "py-3.5 sm:py-4.5"}`}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 flex items-center justify-between">
          
          {/* Left: Mobile Menu Trigger + Brand Logo */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Mobile Menu Trigger */}
            <div className="lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    aria-label="Open mobile navigation menu"
                    className={`p-2 -ml-2 rounded-xs transition-colors ${textColor} ${hoverBgColor}`}
                  >
                    <Menu className="w-5 h-5" />
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[85vw] sm:w-[360px] p-0 border-r border-line bg-bg text-ink">
                  <SheetTitle className="sr-only">Site Navigation</SheetTitle>
                  <SheetDescription className="sr-only">
                    Explore handcrafted luxury rugs, custom bespoke commissions, and atelier craftsmanship.
                  </SheetDescription>
                  
                  <div className="flex flex-col h-full">
                    {/* Mobile Drawer Header */}
                    <div className="p-5 border-b border-line flex items-center justify-between bg-surface">
                      <div className="flex items-center gap-2.5">
                        <Image
                          src="/logo.png"
                          width={32}
                          height={32}
                          alt="Knotiq Rugs"
                          className="w-8 h-8 object-contain"
                        />
                        <span className="font-serif text-lg font-medium text-ink">
                          Knotiq Rugs
                        </span>
                      </div>
                    </div>

                    {/* Mobile Quick Cart & Wishlist */}
                    <div className="grid grid-cols-2 gap-2.5 p-4 border-b border-line bg-bg">
                      <SheetClose asChild>
                        <Link
                          href="/cart"
                          className="flex items-center justify-between p-3 rounded-xs border border-line bg-surface hover:border-ink transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <ShoppingCart className="w-4 h-4 text-ink" />
                            <span className="text-xs font-semibold text-ink">Cart</span>
                          </div>
                          {cartCount > 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-accent-navy text-bg rounded-xs">
                              {cartCount}
                            </span>
                          )}
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link
                          href="/wishlist"
                          className="flex items-center justify-between p-3 rounded-xs border border-line bg-surface hover:border-ink transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <Heart className="w-4 h-4 text-ink" />
                            <span className="text-xs font-semibold text-ink">Wishlist</span>
                          </div>
                        </Link>
                      </SheetClose>
                    </div>

                    {/* Mobile Menu Links */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-4">
                      <nav className="flex flex-col space-y-3">
                        {primaryNav.map((item, idx) => (
                          <div key={idx} className="border-b border-line pb-3">
                            <SheetClose asChild>
                              <Link
                                href={item.href}
                                className="flex items-center justify-between font-serif text-lg text-ink hover:text-accent-terracotta transition-colors py-1"
                              >
                                <span>{item.text}</span>
                                {item.badge ? (
                                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-xs bg-surface text-ink-muted border border-line">
                                    {item.badge}
                                  </span>
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-ink-muted" />
                                )}
                              </Link>
                            </SheetClose>

                            {/* Sub-categories for Rugs */}
                            {item.hasMegaMenu && (
                              <div className="pl-3 pt-2 space-y-1.5 border-l border-line mt-1">
                                {[
                                  { name: "Hand-Knotted Rugs", href: "/category/hand-knotted-rugs" },
                                  { name: "Hand-Tufted Rugs", href: "/category/hand-tufted-rugs" },
                                  { name: "Hand-Loom Rugs", href: "/category/hand-loom-rugs" },
                                  { name: "Flat-Weave Rugs", href: "/category/flat-weave-rugs" },
                                  { name: "Bespoke Custom Sizing", href: "/customize-inquiry" },
                                ].map((sub) => (
                                  <SheetClose key={sub.href} asChild>
                                    <Link
                                      href={sub.href}
                                      className="block text-xs text-ink-muted hover:text-ink py-1 font-sans"
                                    >
                                      {sub.name}
                                    </Link>
                                  </SheetClose>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </nav>

                      {/* Supporting Links */}
                      <div className="pt-2 space-y-2 text-xs text-ink-muted font-sans">
                        <SheetClose asChild>
                          <Link href="/company-profile" className="block py-1 hover:text-ink">
                            Company Profile &amp; Export
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link href="/care-guide" className="block py-1 hover:text-ink">
                            Rug Care Guide
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link href="/faq" className="block py-1 hover:text-ink">
                            Frequently Asked Questions
                          </Link>
                        </SheetClose>
                      </div>
                    </div>

                    {/* Mobile Drawer Footer */}
                    <div className="p-5 border-t border-line bg-surface">
                      <p className="text-[11px] text-ink-muted text-center font-sans">
                        Concierge: Dubai, UAE &bull; Atelier: Bhadohi, India
                      </p>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* Brand Logo & Wordmark */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <Image
                src="/logo.png"
                width={48}
                height={48}
                alt="Knotiq Rugs"
                priority
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain transition-transform duration-300 group-hover:scale-103"
              />
              <span className={`font-serif text-lg sm:text-xl font-medium tracking-tight ${textColor}`}>
                Knotiq Rugs
              </span>
            </Link>
          </div>

          {/* Center: Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-7">
            {primaryNav.map((item, index) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              if (item.hasMegaMenu) {
                return (
                  <div
                    key={index}
                    className="relative py-2"
                    onMouseEnter={handleRugsMouseEnter}
                    onMouseLeave={handleRugsMouseLeave}
                  >
                    <Link
                      href={item.href}
                      className={`text-sm tracking-wide font-normal transition-colors flex items-center gap-1 py-1 ${
                        isActive
                          ? `${textColor} font-semibold border-b border-current`
                          : `${textMutedColor} hover:${textColor}`
                      }`}
                    >
                      <span>{item.text}</span>
                      <svg
                        className={`w-3 h-3 transition-transform duration-200 opacity-60 ${
                          isRugsHovered ? "rotate-180" : ""
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" />
                      </svg>
                    </Link>
                  </div>
                );
              }

              return (
                <Link
                  key={index}
                  href={item.href}
                  className={`text-sm tracking-wide font-normal transition-colors flex items-center gap-1.5 py-1 ${
                    isActive
                      ? `${textColor} font-semibold border-b border-current`
                      : `${textMutedColor} hover:${textColor}`
                  }`}
                >
                  <span>{item.text}</span>
                  {item.badge && (
                    <span className="text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded-xs bg-accent-gold/20 text-accent-gold border border-accent-gold/40">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right: Actions (Search, Wishlist, Cart, Account) */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className={`p-2 rounded-xs transition-colors ${textColor} ${hoverBgColor} flex items-center gap-1.5 text-sm`}
              aria-label="Search Catalog"
            >
              <Search className="w-4 h-4" />
              <span className="hidden xl:inline text-xs tracking-wide">Search</span>
            </button>

            {/* Wishlist Link */}
            <Link
              href="/wishlist"
              className={`p-2 rounded-xs transition-colors ${textColor} ${hoverBgColor}`}
              aria-label="Wishlist"
            >
              <Heart className="w-4 h-4" />
            </Link>

            {/* Cart Link */}
            <Link
              href="/cart"
              className={`relative p-2 rounded-xs transition-colors ${textColor} ${hoverBgColor}`}
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 right-0.5 h-4 min-w-[16px] px-1 flex items-center justify-center text-[10px] font-bold text-bg bg-accent-navy rounded-xs">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {/* User Account / Sign In */}
            <div className="hidden sm:block pl-1">
              <UserNav
                onSignInClick={() => setIsSignInOpen(true)}
                textColor={textColor}
                borderColor={isTransparent ? "border-white/30" : "border-line"}
                buttonHoverBg={hoverBgColor}
              />
            </div>
          </div>
        </div>
      </nav>

      {/* 3. MEGA MENU DROPDOWN (Rugs) */}
      {isRugsHovered && (
        <div
          className="absolute top-full left-0 right-0 w-full z-50 animate-in fade-in-0 duration-200"
          onMouseEnter={handleRugsMouseEnter}
          onMouseLeave={handleRugsMouseLeave}
        >
          <RugsNavDropdown onClose={() => setIsRugsHovered(false)} />
        </div>
      )}

      {/* 4. FULL-WIDTH SEARCH OVERLAY */}
      {isSearchOpen && (
        <div
          ref={searchRef}
          className="absolute top-full left-0 right-0 bg-bg text-ink border-t border-line shadow-2xl animate-in slide-in-from-top-2 duration-200 max-h-[85vh] overflow-y-auto"
        >
          <div className="max-w-[1280px] mx-auto px-6 lg:px-12 py-8">
            <div className="relative max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-0 top-3.5 w-5 h-5 text-ink-muted" />
                <input
                  type="text"
                  placeholder="Search by collection, construction, or fiber..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full border-b border-line pb-3.5 pl-8 pr-16 text-lg sm:text-xl font-serif text-ink bg-transparent focus:outline-none focus:border-ink placeholder:text-ink-muted font-normal"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const targetUrl = redirectUrl || `/rugs?q=${encodeURIComponent(searchQuery)}`;
                      router.push(targetUrl);
                      setIsSearchOpen(false);
                    }
                  }}
                />
                {isSearching && (
                  <div className="absolute right-12 top-2">
                    <div className="w-5 h-5 border-2 border-line border-t-accent-navy rounded-full animate-spin" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="absolute right-0 top-2 text-ink-muted hover:text-ink transition-colors p-1"
                  aria-label="Close search"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="mt-8 max-w-2xl mx-auto">
              {searchQuery.length > 0 ? (
                <div>
                  {searchResults.length > 0 ? (
                    <div className="space-y-4">
                      <p className="text-eyebrow text-ink-muted">
                        Matching Designs ({searchResults.length})
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {searchResults.slice(0, 6).map((product) => (
                          <Link
                            key={product.id}
                            href={`/product/${product.slug}`}
                            onClick={() => setIsSearchOpen(false)}
                            className="flex items-center gap-3 p-2 bg-surface hover:bg-surface-raised border border-line rounded-xs transition-colors group"
                          >
                            <div className="relative w-14 h-14 bg-stone-200 rounded-xs overflow-hidden shrink-0">
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                className="object-cover group-hover:scale-103 transition-transform duration-300"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-serif text-sm font-medium text-ink group-hover:text-accent-navy truncate">
                                {product.name}
                              </h4>
                              <p className="text-[11px] text-ink-muted truncate font-sans">
                                {product.category || "Handcrafted Rug"}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                      <div className="text-center pt-2">
                        <Link
                          href={redirectUrl || `/rugs?q=${encodeURIComponent(searchQuery)}`}
                          onClick={() => setIsSearchOpen(false)}
                          className="text-xs font-semibold text-accent-navy hover:underline inline-flex items-center gap-1"
                        >
                          <span>View all results</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ) : (
                    !isSearching && (
                      <div className="text-center py-10 text-ink-muted font-sans text-sm">
                        <p>No designs found matching &quot;{searchQuery}&quot;</p>
                        <p className="text-xs mt-1">Try searching for &quot;Abstract&quot;, &quot;Hand-Knotted&quot;, or &quot;Wool&quot;.</p>
                      </div>
                    )
                  )}
                </div>
              ) : (
                <div>
                  <p className="text-eyebrow text-ink-muted mb-3">
                    Popular Collections &amp; Styles
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: "Modern Abstract", href: "/collections/abstract-collection" },
                      { name: "Hand-Knotted Heirloom", href: "/category/hand-knotted-rugs" },
                      { name: "Plush Shaggy", href: "/collections/shaggy-collections" },
                      { name: "Geometric Architecture", href: "/collections/geometric-collections" },
                      { name: "Natural Wool & Jute", href: "/rugs?material=Wool" },
                      { name: "Custom Made-to-Order", href: "/customize-inquiry" },
                    ].map((tag) => (
                      <Link
                        key={tag.name}
                        href={tag.href}
                        onClick={() => setIsSearchOpen(false)}
                        className="text-xs px-3.5 py-1.5 bg-surface hover:bg-ink hover:text-bg text-ink border border-line rounded-xs transition-colors font-sans"
                      >
                        {tag.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Auth Modals */}
      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
        onSwitchToSignUp={() => {
          setIsSignInOpen(false);
          setTimeout(() => setIsSignUpOpen(true), 250);
        }}
        onSwitchToForgot={() => {
          setIsSignInOpen(false);
          setIsForgotOpen(true);
        }}
      />

      <SignUpModal
        isOpen={isSignUpOpen}
        onClose={() => setIsSignUpOpen(false)}
        onSwitchToSignIn={() => {
          setIsSignUpOpen(false);
          setTimeout(() => setIsSignInOpen(true), 250);
        }}
      />

      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        onBackToSignIn={() => {
          setIsForgotOpen(false);
          setIsSignInOpen(true);
        }}
      />
    </header>
  );
}
