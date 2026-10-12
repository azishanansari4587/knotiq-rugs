"use client";

import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getWorkshopFeed, WorkshopFeedItem } from "@/actions/workshop-feed";
import { X, MapPin, Sparkles, Truck, PackageCheck, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function WorkshopLiveFeed() {
  const [items, setItems] = useState<WorkshopFeedItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Check sessionStorage on mount & fetch feed items
  useEffect(() => {
    const dismissed = sessionStorage.getItem("knotiq_workshop_feed_dismissed");
    if (dismissed === "true") {
      setIsDismissed(true);
      return;
    }

    async function fetchFeed() {
      try {
        const feed = await getWorkshopFeed();
        if (feed && feed.length > 0) {
          setItems(feed);
          // Show first toast after 3.5 seconds initial delay
          setTimeout(() => setIsVisible(true), 3500);
        }
      } catch (err) {
        console.error("Failed to load workshop feed:", err);
      }
    }

    fetchFeed();
  }, []);

  // Handle auto-rotation cycle
  useEffect(() => {
    if (isDismissed || items.length === 0 || isPaused) return;

    if (isVisible) {
      // Keep visible for 7.5 seconds
      timerRef.current = setTimeout(() => {
        setIsVisible(false);
      }, 7500);
    } else {
      // Wait 6 seconds hidden before showing next item
      timerRef.current = setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % items.length);
        setIsVisible(true);
      }, 6000);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isVisible, isPaused, items.length, isDismissed]);

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsVisible(false);
    setIsDismissed(true);
    sessionStorage.setItem("knotiq_workshop_feed_dismissed", "true");
  };

  if (isDismissed || items.length === 0) return null;

  const currentItem = items[currentIndex];

  return (
    <div className="fixed bottom-4 left-4 z-50 pointer-events-none max-w-[340px] sm:max-w-[380px] w-[calc(100vw-32px)]">
      <AnimatePresence>
        {isVisible && currentItem && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="pointer-events-auto relative overflow-hidden rounded-2xl bg-stone-900/95 backdrop-blur-md text-stone-100 p-4 border border-amber-500/30 shadow-[0_10px_35px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-amber-500/50"
          >
            {/* Ambient Background Glow */}
            <div className="absolute -top-12 -right-12 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />

            {/* Header: Live Indicator & Title */}
            <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-2.5 mb-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-[11px] font-semibold tracking-wider uppercase text-amber-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Recently Made In Our Workshop
                </span>
              </div>

              <button
                onClick={handleClose}
                className="text-stone-400 hover:text-stone-100 hover:bg-stone-800 rounded-full p-1 transition-colors"
                title="Dismiss live feed"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Main Content: Thumbnail & Details */}
            <div className="flex items-start gap-3">
              {/* Product Thumbnail */}
              <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-stone-800 shrink-0 border border-stone-700/60 shadow-inner">
                {currentItem.imageUrl ? (
                  <Image
                    src={currentItem.imageUrl}
                    alt={currentItem.title}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-amber-950/40 text-amber-400">
                    <PackageCheck className="w-6 h-6" />
                  </div>
                )}
              </div>

              {/* Text Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="text-xs font-semibold text-stone-100 truncate pr-1">
                    {currentItem.title}
                  </h4>
                  <span className="text-[10px] text-stone-400 whitespace-nowrap shrink-0">
                    {currentItem.timeAgo}
                  </span>
                </div>

                {currentItem.subtitle && (
                  <p className="text-[11px] text-stone-300 truncate mt-0.5 font-light">
                    {currentItem.subtitle}
                  </p>
                )}

                <div className="flex items-center gap-1.5 text-[11px] text-amber-300/90 font-medium mt-1">
                  <Truck className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="truncate">Shipping to {currentItem.location}</span>
                </div>
              </div>
            </div>

            {/* Footer Status Badge & Link */}
            <div className="mt-3 pt-2 border-t border-stone-800/80 flex items-center justify-between text-[10px]">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-medium border border-amber-500/20">
                <MapPin className="w-2.5 h-2.5 text-amber-400" />
                {currentItem.badgeText}
              </span>

              {currentItem.productSlug ? (
                <Link
                  href={`/products/${currentItem.productSlug}`}
                  className="text-stone-400 hover:text-amber-300 flex items-center gap-0.5 transition-colors font-medium"
                >
                  View Rug <ChevronRight className="w-3 h-3" />
                </Link>
              ) : (
                <span className="text-stone-500 italic">Handcrafted Perfection</span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
