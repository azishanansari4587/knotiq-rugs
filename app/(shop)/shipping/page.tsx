import { Suspense } from "react";
import PoliciesClient from "@/components/policies/PoliciesClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping Policy | Worldwide Delivery | Knotiq Rugs",
  description:
    "Learn about our insured worldwide shipping, domestic courier timelines, hassle-free returns, transit tracking, and secure doorstep delivery terms.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/shipping",
  },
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
