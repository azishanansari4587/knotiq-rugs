import type { Metadata } from "next";
import { Suspense } from "react";
import ResetPasswordClient from "./ResetPasswordClient";

export const metadata: Metadata = {
  title: "Set New Password | Knotiq Rugs Atelier",
  description: "Verify your reset code and choose a new secure password for your Knotiq Rugs account.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-24 sm:py-28 md:py-36">
      <Suspense fallback={<div className="w-full max-w-md h-96 bg-white animate-pulse rounded-2xl" />}>
        <ResetPasswordClient />
      </Suspense>
    </div>
  );
}
