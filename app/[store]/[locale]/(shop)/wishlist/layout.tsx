import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Saved Wishlist Rugs | Curate Your Space | Knotiq Rugs",
  description:
    "View your curated wishlist of handcrafted luxury rugs and designer carpets. Save your favorite designs, compare sizes, and plan your interior room.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function WishlistLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
