import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ShieldAlert, ArrowRight, Home } from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Authentication Required | Knotiq Rugs Atelier",
  description: "Sign in to your Knotiq Rugs account to access this restricted atelier section.",
  robots: {
    index: false,
    follow: false,
  },
};

function UnauthorizedContent() {
  return (
    <AuthShell
      title="Sign-In Required"
      subtitle="This page contains privileged atelier features reserved for authenticated account holders"
      badge="Atelier Access"
      icon={<ShieldAlert className="w-4 h-4 text-stone-800" />}
      backHref="/"
      backLabel="Return to Storefront"
    >
      <div className="space-y-6 text-center">
        <div className="w-16 h-16 mx-auto bg-stone-100 border border-stone-200 rounded-full flex items-center justify-center text-stone-800">
          <ShieldAlert className="w-8 h-8 text-stone-700" />
        </div>

        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-xs mx-auto">
          Please sign in to your Knotiq account to access your personalized orders, bespoke quotes, and customer profile.
        </p>

        <div className="space-y-3 pt-2">
          <Link
            href="/login?unauthorized=true"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#11142A] hover:bg-stone-900 text-white text-xs sm:text-sm font-medium tracking-wide uppercase rounded-lg shadow-sm transition-all"
          >
            <span>Sign In Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-stone-300 hover:bg-stone-50 text-stone-800 text-xs font-medium rounded-lg transition"
          >
            <Home className="w-3.5 h-3.5 text-stone-500" />
            <span>Browse Rug Collections</span>
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-24 sm:py-28 md:py-36">
      <Suspense fallback={<div className="w-full max-w-md h-96 bg-white animate-pulse rounded-2xl" />}>
        <UnauthorizedContent />
      </Suspense>
    </div>
  );
}
