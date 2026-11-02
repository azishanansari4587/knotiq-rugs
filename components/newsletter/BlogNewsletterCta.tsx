"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, Sparkles, ShieldCheck } from "lucide-react";
import { subscribeToNewsletter } from "@/actions/newsletter";

interface Props {
  source?: string;
  locale?: string;
  className?: string;
}

export default function BlogNewsletterCta({
  source = "BLOG_ARTICLE",
  locale = "en",
  className = "",
}: Props) {
  const [email, setEmail] = useState("");
  const [formLoadedAt, setFormLoadedAt] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    requiresConfirmation?: boolean;
  } | null>(null);

  useEffect(() => {
    setFormLoadedAt(Date.now());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const formData = new FormData(e.currentTarget as HTMLFormElement);

    startTransition(async () => {
      const res = await subscribeToNewsletter(formData);
      setResult(res);
      if (res.success) {
        setEmail("");
      }
    });
  };

  return (
    <div
      className={`bg-[#FAF7F2] border border-[#E2D9CB] rounded-2xl p-6 sm:p-8 text-[#1F1B16] my-8 shadow-xs ${className}`}
    >
      {result?.success ? (
        <div className="text-center py-4 space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#EBF4EE] text-[#2C6E49] flex items-center justify-center mx-auto border border-[#C5E0D0]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-normal text-[#1F1B16]">
            Please Verify Your Email
          </h3>
          <p className="text-xs sm:text-sm text-[#5F574D] max-w-md mx-auto leading-relaxed">
            {result.message}
          </p>
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#A88A4E]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verification link valid for 7 days</span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A88A4E] block">
              Atelier Journal &bull; Quarterly Dispatch
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-normal text-[#1F1B16]">
              Deepen Your Knowledge of Handcrafted Loom Art
            </h3>
            <p className="text-xs sm:text-sm text-[#5F574D] leading-relaxed max-w-xl">
              Receive scholarly care guides, natural dyeing journals, and private lookbook previews knot-by-knot from Bhadohi. No spam, zero aggressive discounting.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 pt-1">
            {/* Honeypot trap */}
            <div style={{ display: "none" }} aria-hidden="true">
              <input
                type="text"
                name="website_url"
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            {/* Time-trap & Source */}
            <input type="hidden" name="formLoadedAt" value={formLoadedAt} />
            <input type="hidden" name="source" value={source} />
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
                className="flex-1 bg-white border border-[#E2D9CB] rounded-md px-3.5 py-2.5 text-xs text-[#1F1B16] placeholder:text-[#5F574D]/60 focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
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
                    <ArrowRight className="w-3 h-3" />
                  </>
                )}
              </button>
            </div>

            {result && !result.success && (
              <p className="text-xs text-[#902A2A]">{result.message}</p>
            )}

            <div className="flex items-center justify-between text-[11px] text-[#5F574D] pt-1">
              <span>Double opt-in &bull; One-click unsubscribe anytime</span>
              <Link href="/privacy" className="underline hover:text-[#1F1B16]">
                Privacy Policy
              </Link>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

