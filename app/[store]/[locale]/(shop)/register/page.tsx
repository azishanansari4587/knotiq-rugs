import type { Metadata } from "next";
import { Suspense } from "react";
import RegisterClient from "./RegisterClient";

export const metadata: Metadata = {
  title: "Create Atelier Account | Knotiq Rugs",
  description: "Register for a Knotiq Rugs atelier account to save custom rugs, track bespoke weaving, and manage inquiries.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-24 sm:py-28 md:py-36">
      <Suspense fallback={<div className="w-full max-w-md h-96 bg-white animate-pulse rounded-2xl" />}>
        <RegisterClient />
      </Suspense>
    </div>
  );
}
