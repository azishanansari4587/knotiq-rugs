import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { Playfair_Display } from "next/font/google";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import Analytics from "@/components/Analytics";
import AiChatbot from "@/components/AiChatbot";
import WorkshopLiveFeed from "@/components/frontend/WorkshopLiveFeed";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.knotiqrugs.com'),
  title: {
    default: "Knotiq Rugs | Luxury Handcrafted Rugs & Bespoke Carpets",
    template: "%s | Knotiq Rugs",
  },
  description:
    "Discover luxury hand-knotted, bespoke artisan rugs and carpets crafted by master weavers. Custom sizing, wholesale trade programs, and global shipping.",
  keywords: [
    "luxury rugs",
    "handmade carpets",
    "custom rugs",
    "bespoke carpets",
    "handwoven rugs",
    "interior design rugs",
    "knotiq rugs",
  ],
  alternates: {
    canonical: "https://www.knotiqrugs.com",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.knotiqrugs.com",
    siteName: "Knotiq Rugs",
    title: "Knotiq Rugs | Luxury Handcrafted Rugs & Bespoke Carpets",
    description:
      "Discover luxury hand-knotted, bespoke artisan rugs and carpets crafted by master weavers. Custom sizing, wholesale trade programs, and global shipping.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Knotiq Rugs - Luxury Handcrafted Rugs & Carpets",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Knotiq Rugs | Luxury Handcrafted Rugs & Bespoke Carpets",
    description:
      "Discover luxury hand-knotted, bespoke artisan rugs and carpets crafted by master weavers.",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} antialiased`}
      >
        <AnalyticsTracker /> {/* 👈 Ye line add kar de */}
        <Analytics />
        {children}
        {/* <AiChatbot /> */}
        {/* <WorkshopLiveFeed /> */}
      </body>
    </html>
  );
}
