import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client Portal Login | Account Access | Knotiq Rugs",
  description:
    "Log in to your Knotiq Rugs account to track custom rug inquiries, view orders, manage saved wishlists, and access exclusive trade-client benefits.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
