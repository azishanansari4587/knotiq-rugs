import type { Metadata } from "next";
import { Suspense } from "react";
import UnifiedAuthForm from "@/components/auth/UnifiedAuthForm";

export const metadata: Metadata = {
  title: "Create Atelier Account | Knotiq Rugs",
  description: "Register for a Knotiq Rugs account to save custom rugs and manage bespoke inquiries.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-28 md:py-36">
      <Suspense fallback={<div className="w-full max-w-md h-96 bg-white animate-pulse rounded-xl" />}>
        <UnifiedAuthForm mode="page" initialTab="register" />
      </Suspense>
    </div>
  );
}
