"use client";

import React, { useState, useEffect } from "react";
import { Link } from "@/lib/i18n/navigation";
import { usePathname } from "next/navigation";
import { Home, Grid, Heart, ShoppingCart, User } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { getUserProfile } from "@/actions/user";
import dynamic from "next/dynamic";

import { useTranslations } from "@/lib/i18n/context";

const AuthModal = dynamic(() => import("@/components/auth/AuthModal"), { ssr: false });

export default function MobileBottomNav() {
  const pathname = usePathname();
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const cartCount = useCartStore((state) => state.cartCount);
  const syncCartCount = useCartStore((state) => state.syncCartCount);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);

  useEffect(() => {
    syncCartCount();
    async function checkAuth() {
      try {
        const result = await getUserProfile();
        if (result?.success && result?.data) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      }
    }
    checkAuth();
  }, [syncCartCount]);

  const navItems = [
    {
      label: tNav("home"),
      href: "/",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      label: tNav("shop"),
      href: "/rugs",
      icon: Grid,
      isActive: pathname.startsWith("/rugs") || pathname.startsWith("/category"),
    },
    {
      label: tCommon("wishlist"),
      href: "/wishlist",
      icon: Heart,
      isActive: pathname === "/wishlist",
    },
    {
      label: tCommon("cart"),
      href: "/cart",
      icon: ShoppingCart,
      isActive: pathname === "/cart",
      badge: cartCount > 0 ? (cartCount > 9 ? "9+" : cartCount) : null,
    },
  ];

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-35 bg-bg/95 backdrop-blur-md border-t border-line shadow-xs lg:hidden"
      >
        <div className="flex items-center justify-around h-15 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                  item.isActive
                    ? "text-ink font-semibold"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                <div className="relative">
                  <Icon className={`w-4.5 h-4.5 transition-transform ${item.isActive ? "scale-105" : ""}`} />
                  {item.badge && (
                    <span className="absolute -top-1.5 -end-2.5 h-3.5 min-w-[14px] px-1 flex items-center justify-center text-[9px] font-bold text-bg bg-accent-navy rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] tracking-tight mt-1 font-sans">
                  {item.label}
                </span>
                {item.isActive && (
                  <span className="absolute bottom-1 w-1 h-1 bg-accent-navy rounded-full" />
                )}
              </Link>
            );
          })}

          {/* Account Tab */}
          {isAuthenticated ? (
            <Link
              href="/profile"
              className={`relative flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                pathname.startsWith("/profile") || pathname.startsWith("/admin")
                  ? "text-ink font-semibold"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <User className={`w-4.5 h-4.5 ${pathname.startsWith("/profile") ? "scale-105" : ""}`} />
              <span className="text-[10px] tracking-tight mt-1 font-sans">
                {tCommon("account")}
              </span>
              {(pathname.startsWith("/profile") || pathname.startsWith("/admin")) && (
                <span className="absolute bottom-1 w-1 h-1 bg-accent-navy rounded-full" />
              )}
            </Link>
          ) : (
            <button
              onClick={() => setIsSignInOpen(true)}
              className="relative flex flex-col items-center justify-center flex-1 h-full text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              <User className="w-4.5 h-4.5" />
              <span className="text-[10px] tracking-tight mt-1 font-sans">
                {tCommon("signIn")}
              </span>
            </button>
          )}
        </div>
      </nav>

      {/* Auth Modal Trigger for Bottom Nav */}
      <AuthModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
      />
    </>
  );
}
