import React from "react";
import type { Metadata } from "next";
import { getPublicApplicationStatus } from "@/actions/trade-application";
import { TradeStatusTracker } from "@/components/trade/TradeStatusTracker";

export const metadata: Metadata = {
  title: "Track Application Status | Knotiq Rugs B2B Trade Program",
  description: "Check the review progress and credential verification status for your Knotiq Rugs trade application.",
  robots: {
    index: false,
    follow: false,
  },
};

interface PageProps {
  searchParams: Promise<{
    ref?: string;
    token?: string;
  }>;
}

export default async function TradeStatusPage({ searchParams }: PageProps) {
  const params = (await searchParams) || {};
  const ref = params.ref || "";
  const token = params.token || "";

  let initialApplication = null;
  let initialError = null;

  if (ref && token) {
    try {
      const result = await getPublicApplicationStatus(ref, token);
      if (result.success && result.application) {
        initialApplication = result.application;
      } else {
        initialError = result.message || "Invalid application reference or security token.";
      }
    } catch {
      initialError = "Failed to load application status. Please try again.";
    }
  }

  return (
    <TradeStatusTracker
      initialRef={ref}
      initialToken={token}
      initialApplication={initialApplication}
      initialError={initialError}
    />
  );
}
