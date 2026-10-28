import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your Shopping Cart | Handcrafted Luxury | Knotiq Rugs",
  description:
    "Review your selected handmade rugs, bespoke carpets, and accessories before checkout. Enjoy secure payments, insured delivery, and order tracking.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
