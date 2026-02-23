import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { ToastProvider } from "@/components/providers/toast-provider";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { Playfair_Display } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Newsletter from "@/components/layout/Newsletter";
import CookieConsent from "@/components/CookieConsent";
import AiChatbot from "@/components/AiChatbot";
import { getCachedSettings } from "@/lib/cache-helpers";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com'),
  title: {
    default: 'Splendid Carpet Emporium - Luxury Handmade Rugs & Carpets',
    template: '%s | Splendid Carpet Emporium'
  },
  description: 'Discover premium handmade rugs, carpets, and wall arts. Custom designs, wholesale options, and luxury home decor. Free shipping on orders over ₹50,000.',
  keywords: [
    'luxury rugs',
    'handmade carpets',
    'custom rugs',
    'wall arts',
    'home decor',
    'premium carpets',
    'designer rugs',
    'wholesale rugs',
    'carpet emporium',
    'handwoven rugs'
  ],
  authors: [{ name: 'Splendid Carpet Emporium' }],
  creator: 'Splendid Carpet Emporium',
  publisher: 'Splendid Carpet Emporium',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'Splendid Carpet Emporium',
    title: 'Splendid Carpet Emporium - Luxury Handmade Rugs & Carpets',
    description: 'Discover premium handmade rugs, carpets, and wall arts. Custom designs, wholesale options, and luxury home decor.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Splendid Carpet Emporium'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Splendid Carpet Emporium - Luxury Handmade Rugs',
    description: 'Premium handmade rugs, carpets, and custom designs for luxury homes.',
    images: ['/twitter-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
    // yandex: 'your-yandex-verification-code',
    // yahoo: 'your-yahoo-verification-code',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  // 👇 Use cached settings instead of fresh DB query
  const settings = await getCachedSettings();

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} antialiased`}
      >
        <ToastProvider />
        <Toaster position="top-center" richColors />
        <Header settings={settings} />
        <main className="min-h-screen">{children}</main>
        {/* <AiChatbot /> */}
        {/*<Newsletter />*/}
        <Footer settings={settings} />
        <CookieConsent />
      </body>
    </html>
  );
}
