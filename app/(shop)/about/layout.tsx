import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Our Brand | Luxury Carpet Weavers | Knotiq Rugs",
  description:
    "Discover the craftsmanship, values, and architectural design principles behind Knotiq Rugs. Handcrafted in Bhadohi for modern interiors.",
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
