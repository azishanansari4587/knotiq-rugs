import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Handmade Rug Care Guide | Cleaning Tips | Knotiq Rugs",
  description:
    "Expert cleaning and maintenance advice for wool and silk handmade rugs. Learn how to treat stains, vacuum properly, and preserve heirloom carpets.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/care-guide",
  },
};

export default function CareGuideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
