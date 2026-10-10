import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Custom Rug Design | Bespoke Made to Order | Knotiq Rugs",
  description:
    "Create custom handmade rugs tailored to your exact size, colors, and pattern vision. Work with expert weavers for residential and trade projects.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/customize-inquiry",
  },
};

export default function CustomInquiryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
