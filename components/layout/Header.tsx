"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { Search, Menu, ShoppingCart, Heart, X, ChevronRight, User } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import UserNav from "./UserNav";
import { useClickOutside } from "@/hooks/use-click-outside";
import { useCartStore } from "@/store/cart-store";
import { useTranslations } from "@/lib/i18n/context";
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
import LanguageSwitcher from "./LanguageSwitcher";
import CurrencySwitcher from "./CurrencySwitcher";

const AuthModal = dynamic(() => import("@/components/auth/AuthModal"), { ssr: false });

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
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const isRtl = tCommon.direction === "rtl";

  // Navigation Links
  const primaryNav = [
    { text: tNav("rugs"), href: "/rugs", hasMegaMenu: true },
    { text: tNav("collections"), href: "/collections" },
    { text: tNav("carpetTiles"), href: "/carpet-tiles" },
    { text: tNav("custom"), href: "/custom-rugs" },
    { text: tNav("wholesale"), href: "/wholesale" },
    { text: tNav("trade"), href: "/trade", badge: tNav("tradeBadge") },
    // { text: tNav("about"), href: "/about" },
    { text: tNav("contact"), href: "/contact" },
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

  // Top Bar Announcements (Continuous Marquee Ticker)
  const announcements = useMemo(() => {
    const defaultList = [
      tNav("announcements.0"),
      tNav("announcements.1"),
      tNav("announcements.2"),
    ];

    if (settings?.announcementEnabled && settings?.announcementText?.trim()) {
      const custom = settings.announcementText.trim();
      // Support pipe or newline-separated custom announcements from Admin
      const customItems = custom
        .split(/[|\n]/)
        .map((item) => item.trim())
        .filter(Boolean);

      if (customItems.length > 0) {
        return [...customItems, ...defaultList.filter((item) => !customItems.includes(item))];
      }
    }
    return defaultList;
  }, [settings?.announcementEnabled, settings?.announcementText, tNav]);

  // Ensure ample items in the track so marquee never leaves empty space on any screen size
  const marqueeItems = useMemo(() => {
    if (announcements.length === 0) return [];
    if (announcements.length === 1) {
      return [announcements[0], announcements[0], announcements[0], announcements[0]];
    }
    if (announcements.length === 2) {
      return [...announcements, ...announcements];
    }
    return announcements;
  }, [announcements]);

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
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 w-full max-w-full ${
        isVisible ? "translate-y-0" : "-translate-y-full"
      } ${headerContainerClass}`}
    >
      {/* 1. TOP BAR ANNOUNCEMENT MARQUEE (CONTINUOUS RUNNING TICKER, PAUSE ON HOVER) */}
      <div
        className={`w-full py-1.5 px-4 sm:px-8 lg:px-12 border-b transition-colors select-none overflow-hidden pause-marquee-on-hover ${
          isTransparent
            ? "border-white/10 bg-black/25 text-white/90"
            : "border-line bg-surface text-ink-muted"
        }`}
        aria-label="Announcements"
      >
        <div className="max-w-[1280px] mx-auto flex items-center justify-between min-h-[24px]">
          {/* Left spacer for visual balance with right switchers on desktop */}
          <div className="hidden lg:block w-48 shrink-0" />

          {/* Center Announcement Marquee */}
          <div className="flex-1 overflow-hidden px-2 relative mask-marquee">
            <div className="flex w-max items-center">
              {/* Primary Sequence (Accessible to Screen Readers) */}
              <div className="flex shrink-0 items-center animate-topbar-marquee">
                {marqueeItems.map((text, idx) => (
                  <div key={`ann-primary-${idx}`} className="flex items-center shrink-0">
                    <span className="text-[11px] sm:text-xs font-normal tracking-wider font-sans whitespace-nowrap">
                      {text}
                    </span>
                    <span
                      className="mx-4 sm:mx-6 text-accent-terracotta/75 text-[10px] select-none"
                      aria-hidden="true"
                    >
                      ✦
                    </span>
                  </div>
                ))}
              </div>

              {/* Duplicate Sequence (Seamless Infinite Loop, Hidden from Screen Readers) */}
              <div
                className="flex shrink-0 items-center animate-topbar-marquee"
                aria-hidden="true"
              >
                {marqueeItems.map((text, idx) => (
                  <div key={`ann-dup-${idx}`} className="flex items-center shrink-0">
                    <span className="text-[11px] sm:text-xs font-normal tracking-wider font-sans whitespace-nowrap">
                      {text}
                    </span>
                    <span
                      className="mx-4 sm:mx-6 text-accent-terracotta/75 text-[10px] select-none"
                      aria-hidden="true"
                    >
                      ✦
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Currency & Language Switchers (Desktop/Tablet TopBar) */}
          <div className="hidden sm:flex items-center justify-end gap-2 w-auto lg:w-48 shrink-0 z-10">
            <LanguageSwitcher
              textColor={isTransparent ? "text-white" : "text-ink"}
              className={`py-0.5 px-2 text-[11px] h-6 border-current/20 ${
                isTransparent ? "bg-white/10 hover:bg-white/20" : "bg-bg hover:bg-surface border-line"
              }`}
              align="end"
            />
            <CurrencySwitcher
              textColor={isTransparent ? "text-white" : "text-ink"}
              className={`py-0.5 px-2 text-[11px] h-6 border-current/20 ${
                isTransparent ? "bg-white/10 hover:bg-white/20" : "bg-bg hover:bg-surface border-line"
              }`}
            />
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION BAR */}
      <nav
        aria-label="Main navigation"
        className={`transition-all duration-300 ${isScrolled ? "py-2.5 sm:py-3" : "py-3.5 sm:py-4.5"}`}
      >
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
                    className={`p-2 -ms-2 rounded-xs transition-colors ${textColor} ${hoverBgColor}`}
                  >
                    <Menu className="w-5 h-5" />
                  </button>
                </SheetTrigger>
                <SheetContent side={isRtl ? "right" : "left"} className={`w-[85vw] sm:w-[360px] p-0 border-line bg-bg text-ink ${isRtl ? "border-l" : "border-r"}`}>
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
                        <div className="flex flex-col text-start justify-center">
                          <span
                            lang="ar"
                            dir="rtl"
                            className="text-[18px] font-sans font-medium tracking-wide leading-none mb-1 text-ink-muted select-none"
                          >
                            نوتيك راجز
                          </span>
                          <span className="font-serif text-base font-medium text-ink leading-none">
                            Knotiq Rugs
                          </span>
                        </div>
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
                            <span className="text-xs font-semibold text-ink">Quote List</span>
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
                                  <ChevronRight className="w-4 h-4 text-ink-muted rtl:rotate-180" />
                                )}
                              </Link>
                            </SheetClose>

                            {/* Sub-categories for Rugs */}
                            {item.hasMegaMenu && (
                              <div className="ps-3 pt-2 space-y-1.5 border-s border-line mt-1">
                                {[
                                  { name: tNav("construction.handKnotted"), href: "/category/hand-knotted-rugs" },
                                  { name: tNav("construction.handTufted"), href: "/category/hand-tufted-rugs" },
                                  { name: tNav("construction.handLoom"), href: "/category/hand-loom-rugs" },
                                  { name: tNav("construction.flatWeave"), href: "/category/flat-weave-rugs" },
                                  { name: tNav("construction.customSizing"), href: "/customize-inquiry" },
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
                          <Link
                            href="/login"
                            className="flex items-center gap-2 py-1.5 px-3 rounded-xs border border-line bg-surface text-ink font-medium hover:border-ink transition-colors"
                          >
                            <User className="w-4 h-4 text-ink-muted" />
                            <span>{tNav("signInAccount")}</span>
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link href="/wholesale" className="block py-1 text-accent-terracotta font-medium hover:underline">
                            {tNav("wholesaleB2B")}
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link href="/custom-rugs" className="block py-1 font-medium hover:text-ink">
                            {tNav("bespokeCustom")}
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link href="/private-label" className="block py-1 hover:text-ink">
                            {tNav("privateLabel")}
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link href="/size-guide" className="block py-1 hover:text-ink">
                            {tNav("sizeGuide")}
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link href="/shipping" className="block py-1 hover:text-ink">
                            {tNav("shippingDelivery")}
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link href="/refund-policy" className="block py-1 hover:text-ink">
                            {tNav("returnPolicy")}
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link href="/company-profile" className="block py-1 hover:text-ink">
                            {tNav("companyProfile")}
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link href="/care-guide" className="block py-1 hover:text-ink">
                            {tNav("careGuide")}
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link href="/faq" className="block py-1 hover:text-ink">
                            {tNav("faq")}
                          </Link>
                        </SheetClose>
                      </div>
                    </div>

                    {/* Mobile Drawer Footer with Language & Currency Switchers */}
                    <div className="p-5 border-t border-line bg-surface space-y-3">
                      <div className="flex items-center justify-between gap-2.5">
                        <LanguageSwitcher
                          align="start"
                          className="flex-1 justify-center py-2 text-xs bg-bg border-line shadow-2xs"
                        />
                        <CurrencySwitcher
                          className="flex-1 justify-center py-2 text-xs bg-bg border-line shadow-2xs"
                        />
                      </div>
                      <p className="text-[11px] text-ink-muted text-center font-sans">
                        {tNav("conciergeFooter")}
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
              <div className="flex flex-col text-start justify-center">
                <span
                  lang="ar"
                  dir="rtl"
                  className={`text-[18px] sm:text-[11px] font-sans font-medium tracking-wide leading-none mb-1 select-none transition-colors ${
                    isTransparent ? "text-white/85" : "text-ink-muted"
                  }`}
                >
                  نوتيك راجز
                </span>
                <span className={`font-serif text-base sm:text-lg font-medium tracking-tight leading-none ${textColor}`}>
                  Knotiq Rugs
                </span>
              </div>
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
              aria-label={tCommon("aria.search")}
            >
              <Search className="w-4 h-4" />
              {/* <span className="hidden xl:inline text-xs tracking-wide">{tCommon("search")}</span> */}
            </button>

            {/* Wishlist Link */}
            <Link
              href="/wishlist"
              className={`p-2 rounded-xs transition-colors ${textColor} ${hoverBgColor}`}
              aria-label={tCommon("aria.wishlist")}
            >
              <Heart className="w-4 h-4" />
            </Link>

            {/* Quote List Link */}
            <Link
              href="/cart"
              title={tCommon("cart")}
              className={`relative p-2 rounded-xs transition-colors ${textColor} ${hoverBgColor}`}
              aria-label={cartCount > 0 ? `${tCommon("cart")}, ${cartCount}` : tCommon("cart")}
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute top-0.5 end-0.5 h-4 min-w-[16px] px-1 flex items-center justify-center text-[10px] font-bold text-bg bg-accent-navy rounded-xs">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {/* User Account / Sign In */}
            <div className="hidden sm:block ps-1">
              <UserNav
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
                <Search className="absolute start-0 top-3.5 w-5 h-5 text-ink-muted" />
                <input
                  type="text"
                  id="header-search-input"
                  aria-label={tCommon("searchPlaceholder")}
                  placeholder={tCommon("searchPlaceholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full border-b border-line pb-3.5 ps-8 pe-16 text-lg sm:text-xl font-serif text-ink bg-transparent focus:outline-none focus:border-ink placeholder:text-ink-muted font-normal"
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
                  <div className="absolute end-12 top-2">
                    <div className="w-5 h-5 border-2 border-line border-t-accent-navy rounded-full animate-spin" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  className="absolute end-0 top-2 text-ink-muted hover:text-ink transition-colors p-1"
                  aria-label={tCommon("aria.close")}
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
                          <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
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

      {/* Unified Auth Modal */}
      <AuthModal
        isOpen={isSignInOpen || isSignUpOpen || isForgotOpen}
        initialTab={isSignUpOpen ? "register" : isForgotOpen ? "forgot" : "signin"}
        onClose={() => {
          setIsSignInOpen(false);
          setIsSignUpOpen(false);
          setIsForgotOpen(false);
        }}
      />
    </header>
  );
}
