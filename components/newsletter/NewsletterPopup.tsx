"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { X, CheckCircle2, Loader2, ArrowRight, ShieldCheck } from "lucide-react";
import { subscribeToNewsletter } from "@/actions/newsletter";

const DISMISSAL_KEY = "knotiq_newsletter_popup_dismissed_at";
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export default function NewsletterPopup({ locale = "en" }: { locale?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [formLoadedAt, setFormLoadedAt] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    requiresConfirmation?: boolean;
  } | null>(null);

  useEffect(() => {
    // Check if dismissed within last 30 days
    try {
      const dismissedAt = localStorage.getItem(DISMISSAL_KEY);
      if (dismissedAt) {
        const timePassed = Date.now() - parseInt(dismissedAt, 10);
        if (timePassed < THIRTY_DAYS_MS) {
          return;
        }
      }
    } catch {
      // LocalStorage access restricted
    }

    setFormLoadedAt(Date.now());

    let hasTriggered = false;

    // Trigger 1: 35-second timer
    const timer = setTimeout(() => {
      if (!hasTriggered) {
        hasTriggered = true;
        setIsOpen(true);
      }
    }, 35000);

    // Trigger 2: Exit Intent on desktop (mouse leaves top of window)
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 5 && !hasTriggered) {
        hasTriggered = true;
        setIsOpen(true);
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  const handleDismiss = () => {
    setIsOpen(false);
    try {
      localStorage.setItem(DISMISSAL_KEY, Date.now().toString());
    } catch {
      // Ignore
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const formData = new FormData(e.currentTarget as HTMLFormElement);

    startTransition(async () => {
      const res = await subscribeToNewsletter(formData);
      setResult(res);
      if (res.success) {
        try {
          // Permanently dismiss popup on successful submission
          localStorage.setItem(DISMISSAL_KEY, (Date.now() + 365 * 24 * 3600 * 1000).toString());
        } catch {}
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-[#FFFFFF] border border-[#E2D9CB] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative text-[#1F1B16] overflow-hidden">
        {/* Subtle decorative top border */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#A88A4E] via-[#1B2A41] to-[#A88A4E]" />

        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 text-[#5F574D] hover:text-[#1F1B16] p-1 rounded-full transition-colors"
          aria-label="Dismiss newsletter dialogue"
        >
          <X className="w-5 h-5" />
        </button>

        {result?.success ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#EBF4EE] text-[#2C6E49] flex items-center justify-center mx-auto border border-[#C5E0D0]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-2xl font-normal text-[#1F1B16]">
                Please Verify Your Inbox
              </h3>
              <p className="text-xs sm:text-sm text-[#5F574D] max-w-sm mx-auto leading-relaxed">
                {result.message}
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleDismiss}
                className="bg-[#1B2A41] text-white py-2 px-6 rounded-md text-xs font-semibold uppercase tracking-wider hover:bg-[#111C2E] transition-colors"
              >
                Continue Browsing
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5 text-center sm:text-left">
            <div className="space-y-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A88A4E] block">
                The Knotiq Rugs Circle
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#1F1B16] leading-tight">
                Generations of Handloom Art, Delivered with Restraint
              </h3>
              <p className="text-xs sm:text-sm text-[#5F574D] leading-relaxed">
                Receive our curated seasonal lookbooks, weaver craft journals, and private previews of newly off-loom architectural rugs from Bhadohi.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Anti-spam honeypot */}
              <div style={{ display: "none" }} aria-hidden="true">
                <input
                  type="text"
                  name="website_url"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <input type="hidden" name="formLoadedAt" value={formLoadedAt} />
              <input type="hidden" name="source" value="EXIT_INTENT_POPUP" />
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="type" value="RETAIL" />

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  name="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="curator@atelier.com"
                  className="flex-1 bg-[#FAF7F2] border border-[#E2D9CB] rounded-md px-3.5 py-2.5 text-xs text-[#1F1B16] placeholder:text-[#5F574D]/60 focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
                />
                <button
                  type="submit"
                  disabled={isPending || !email}
                  className="bg-[#1B2A41] text-white hover:bg-[#111C2E] px-5 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Enlisting...
                    </>
                  ) : (
                    <>
                      Join Circle
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

              {result && !result.success && (
                <p className="text-xs text-[#902A2A] text-left">{result.message}</p>
              )}

              <div className="flex items-center justify-between text-[11px] text-[#5F574D] pt-1">
                <span>Double opt-in &bull; One-click unsubscribe</span>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="hover:underline text-stone-400 hover:text-stone-600"
                >
                  No thanks, I will browse quietly
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

