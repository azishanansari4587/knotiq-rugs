import type { Metadata } from "next";
import { Suspense } from "react";
import ForgotPasswordClient from "./ForgotPasswordClient";

export const metadata: Metadata = {
  title: "Reset Your Password | Knotiq Rugs Atelier",
  description: "Request a secure 6-digit verification code to reset your Knotiq Rugs atelier password.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-24 sm:py-28 md:py-36">
      <Suspense fallback={<div className="w-full max-w-md h-96 bg-white animate-pulse rounded-2xl" />}>
        <ForgotPasswordClient />
      </Suspense>
    </div>
  );
}
