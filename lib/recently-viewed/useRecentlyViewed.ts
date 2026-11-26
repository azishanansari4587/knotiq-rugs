"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  getRecentlyViewed,
  recordRecentlyViewed,
  removeRecentlyViewed,
  clearRecentlyViewed,
  RECENTLY_VIEWED_EVENT,
} from "./storage";
import { HydratedRecentlyViewedCard } from "./types";
import { hydrateRecentlyViewedAction } from "@/actions/recently-viewed";

interface UseRecentlyViewedOptions {
  currentProductId?: string;
  currentProductSlug?: string;
  minItems?: number;
}

export function useRecentlyViewed(options: UseRecentlyViewedOptions = {}) {
  const { currentProductId, currentProductSlug, minItems = 2 } = options;

  const [cards, setCards] = useState<HydratedRecentlyViewedCard[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMounted, setIsMounted] = useState<boolean>(false);
  const recordedRef = useRef<boolean>(false);

  // Hydrate items from the database
  const loadCards = useCallback(async () => {
    const items = getRecentlyViewed(currentProductId);
    if (items.length === 0) {
      setCards([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const productIds = items.map((i) => i.productId);
      const hydrated = await hydrateRecentlyViewedAction(productIds);
      setCards(hydrated);
    } catch (err) {
      console.warn("Could not hydrate recently viewed cards:", err);
      setCards([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentProductId]);

  // 1. Initial mount and hydration
  useEffect(() => {
    setIsMounted(true);
    loadCards();

    const handleUpdate = () => {
      loadCards();
    };

    window.addEventListener(RECENTLY_VIEWED_EVENT, handleUpdate);
    return () => {
      window.removeEventListener(RECENTLY_VIEWED_EVENT, handleUpdate);
    };
  }, [loadCards]);

  // 2. 2-second dwell-time timer for recording PDP view
  useEffect(() => {
    if (!currentProductId || !currentProductSlug || recordedRef.current) {
      return;
    }

    let timeoutId: NodeJS.Timeout | null = null;
    let startTime = Date.now();

    const registerView = () => {
      if (!recordedRef.current && document.visibilityState === "visible") {
        recordRecentlyViewed({
          productId: currentProductId,
          slug: currentProductSlug,
        });
        recordedRef.current = true;
      }
    };

    // Wait 2000ms (2 seconds) of visible dwell time
    timeoutId = setTimeout(() => {
      registerView();
    }, 2000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        // Paused or left early before 2s elapsed
        if (timeoutId && Date.now() - startTime < 2000) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
      } else if (document.visibilityState === "visible" && !recordedRef.current && !timeoutId) {
        // Resumed visibility
        startTime = Date.now();
        timeoutId = setTimeout(registerView, 2000);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [currentProductId, currentProductSlug]);

  const handleRemove = useCallback((productId: string) => {
    removeRecentlyViewed(productId);
    setCards((prev) => prev.filter((c) => c.id !== productId));
  }, []);

  const handleClearAll = useCallback(() => {
    clearRecentlyViewed();
    setCards([]);
  }, []);

  const isVisible = isMounted && !isLoading && cards.length >= minItems;

  return {
    cards,
    isLoading,
    isMounted,
    isVisible,
    remove: handleRemove,
    clearAll: handleClearAll,
  };
}
