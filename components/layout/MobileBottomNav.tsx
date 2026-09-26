"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Grid, Heart, ShoppingCart, User } from "lucide-react";
import { useCartStore } from "@/store/cart-store";
import { getUserProfile } from "@/actions/user";
import dynamic from "next/dynamic";

const SignInModal = dynamic(() => import("./SignInModal"), { ssr: false });

export default function MobileBottomNav() {
  const pathname = usePathname();
  const cartCount = useCartStore((state) => state.cartCount);
  const syncCartCount = useCartStore((state) => state.syncCartCount);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const result = await getUserProfile();
        if (result?.success && result?.data) {
          setIsAuthenticated(true);
          syncCartCount();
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
      label: "Home",
      href: "/",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      label: "Shop",
      href: "/rugs",
      icon: Grid,
      isActive: pathname.startsWith("/rugs") || pathname.startsWith("/category"),
    },
    {
      label: "Wishlist",
      href: "/wishlist",
      icon: Heart,
      isActive: pathname === "/wishlist",
    },
    {
      label: "Cart",
      href: "/cart",
      icon: ShoppingCart,
      isActive: pathname === "/cart",
      badge: cartCount > 0 ? (cartCount > 9 ? "9+" : cartCount) : null,
    },
  ];

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-stone-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] md:hidden">
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                  item.isActive
                    ? "text-stone-900 font-semibold"
                    : "text-stone-500 hover:text-stone-900"
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 transition-transform ${item.isActive ? "scale-110" : ""}`} />
                  {item.badge && (
                    <span className="absolute -top-1.5 -right-2.5 h-4 min-w-[16px] px-1 flex items-center justify-center text-[10px] font-bold text-white bg-stone-900 rounded-full border border-white">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] tracking-tight mt-1 font-sans">
                  {item.label}
                </span>
                {item.isActive && (
                  <span className="absolute bottom-1 w-1 h-1 bg-stone-900 rounded-full" />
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
                  ? "text-stone-900 font-semibold"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              <User className={`w-5 h-5 ${pathname.startsWith("/profile") ? "scale-110" : ""}`} />
              <span className="text-[10px] tracking-tight mt-1 font-sans">
                Account
              </span>
              {(pathname.startsWith("/profile") || pathname.startsWith("/admin")) && (
                <span className="absolute bottom-1 w-1 h-1 bg-stone-900 rounded-full" />
              )}
            </Link>
          ) : (
            <button
              onClick={() => setIsSignInOpen(true)}
              className="relative flex flex-col items-center justify-center flex-1 h-full text-stone-500 hover:text-stone-900 transition-colors"
            >
              <User className="w-5 h-5" />
              <span className="text-[10px] tracking-tight mt-1 font-sans">
                Sign In
              </span>
            </button>
          )}
        </div>
      </nav>

      {/* Sign In Modal Trigger for Bottom Nav */}
      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
        onSwitchToSignUp={() => setIsSignInOpen(false)}
        onSwitchToForgot={() => setIsSignInOpen(false)}
      />
    </>
  );
}
