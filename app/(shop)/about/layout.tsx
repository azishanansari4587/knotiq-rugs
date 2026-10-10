import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Our Brand | Luxury Carpet Weavers | Knotiq Rugs",
  description:
    "Discover the passion, values, and architectural design vision behind Knotiq Rugs. Creating luxurious handwoven rugs for modern heirloom interiors.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/about",
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
