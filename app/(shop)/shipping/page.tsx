import { Suspense } from "react";
import PoliciesClient from "@/components/policies/PoliciesClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping & Return Policy | Knotiq Rugs",
  description:
    "Review Knotiq Rugs' official shipping timelines, domestic and worldwide courier delivery rates, return and refund guidelines, natural variation notices, and store terms.",
};

export default function ShippingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fafaf9] pt-36 pb-20 flex items-center justify-center">
          <div className="text-stone-400 font-sans text-sm animate-pulse">
            Loading policies...
          </div>
        </div>
      }
    >
      <PoliciesClient />
    </Suspense>
  );
}
