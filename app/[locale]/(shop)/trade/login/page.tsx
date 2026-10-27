import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import UnifiedAuthForm from "@/components/auth/UnifiedAuthForm";
import { Building2, ShieldCheck, Clock, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Trade Portal Sign In | Knotiq Rugs B2B",
  description: "Sign in to the Knotiq Rugs B2B Trade Portal for verified designers, wholesalers, and hospitality specifiers.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TradeLoginPage() {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 pt-28 md:pt-36 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-stone-200 rounded-full text-[11px] font-mono uppercase text-amber-800">
            <Building2 className="w-3.5 h-3.5 text-amber-700" />
            <span>Commercial Trade Portal</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-stone-900">
            Trade &amp; Wholesaler Access
          </h1>
          <p className="text-stone-600 text-sm leading-relaxed">
            Direct Bhadohi atelier manufacturing credentials for certified interior designers, architects, retail stockists, and hospitality procurement directors.
          </p>
        </div>

        {/* Auth Box */}
        <div className="flex justify-center">
          <Suspense fallback={<div className="w-full max-w-md h-96 bg-white animate-pulse rounded-xl" />}>
            <UnifiedAuthForm
              mode="page"
              initialTab="signin"
              redirectUrl="/trade/portal"
            />
          </Suspense>
        </div>

        {/* Not registered / Application prompt */}
        <div className="max-w-md mx-auto text-center p-6 bg-white border border-stone-200 rounded-xl space-y-3 shadow-2xs">
          <h2 className="font-serif text-lg text-stone-900">
            Not a Registered Trade Partner Yet?
          </h2>
          <p className="text-xs text-stone-600 leading-relaxed">
            Apply to access wholesale discount structures, custom CAD strike swatches, and dedicated manufacturing liaisons.
          </p>
          <div className="pt-2">
            <Link
              href="/trade/apply"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-stone-100 hover:bg-[#11142A] hover:text-white text-stone-900 text-xs font-semibold rounded-xs transition"
            >
              <span>Submit Trade Application</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <p className="text-[11px] text-stone-400">
            Review completed within 24 to 48 business hours
          </p>
        </div>
      </div>
    </div>
  );
}
