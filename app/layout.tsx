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
    default: "Luxury Handmade Rugs | Custom Rugs | Knotiq Rugs",
    template: "%s",
  },
  description:
    "Explore luxury handmade & custom rugs and bespoke carpets crafted by master weavers. Book a free home trial. Premium wool, silk blends, and worldwide delivery.",
  keywords: [
    "Book a free home trial",
    "luxury handmade rugs",
    "bespoke carpets",
    "hand-knotted rugs",
    "custom rugs",
    "free home trial rugs",
    "Knotiq Rugs",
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
    title: "Knotiq Rugs | Luxury Handcrafted Rugs",
    description:
      "Discover luxury handmade & custom rugs, bespoke artisan rugs and carpets crafted by master weavers. Custom sizing, wholesale trade programs, and global shipping.",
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
    title: "Knotiq Rugs | Luxury Handcrafted Rugs",
    description:
      "Discover luxury handmade & custom rugs, bespoke artisan rugs and carpets crafted by master weavers.",
    images: ["/og-image.jpg"],
  },
  ...(process.env.NEXT_PUBLIC_FB_APP_ID && {
    facebook: {
      appId: process.env.NEXT_PUBLIC_FB_APP_ID,
    },
  }),
  verification: {
    google: "03Rb3qzQU7WXQhPELszwMZfJLjTVVhp2ixMvUooTORk",
  },
};

import { SITE_URL } from "@/lib/seo";
import { getSameAsUrls } from "@/lib/site-links";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgWebsiteSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Knotiq Rugs",
        url: SITE_URL,
        logo: `${SITE_URL}/android-chrome-512x512.png`,
        sameAs: getSameAsUrls(),
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: "+971582549695",
            contactType: "customer service",
            availableLanguage: ["English", "Hindi", "Arabic"],
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Knotiq Rugs",
        url: SITE_URL,
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
  };

  const schemaJsonString = JSON.stringify(orgWebsiteSchema).replace(/</g, "\\u003c");

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJsonString }}
        />
        <AnalyticsTracker />
        <Analytics />
        {children}
        {/* <AiChatbot /> */}
        {/* <WorkshopLiveFeed /> */}
      </body>
    </html>
  );
}
