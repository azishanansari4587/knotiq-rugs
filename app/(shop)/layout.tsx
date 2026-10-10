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
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import AiChatbot from "@/components/AiChatbot";
import { getCachedSettings } from "@/lib/cache-helpers";
import NavigationProgress from "@/components/providers/NavigationProgress";
import WhatsAppFloatingButton from "@/components/layout/WhatsAppFloatingButton";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.knotiqrugs.com'),
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icon.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  authors: [{ name: 'Knotiq Rugs' }],
  creator: 'Knotiq Rugs',
  publisher: 'Knotiq Rugs',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://www.knotiqrugs.com',
    siteName: 'Knotiq Rugs',
    title: 'Knotiq Rugs | Luxury Handcrafted Rugs',
    description: 'Discover premium handmade rugs, carpets, and wall arts. Custom designs, wholesale options, and luxury home decor.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Knotiq Rugs - Luxury Handcrafted Rugs & Carpets',
        type: 'image/jpeg',
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Knotiq Rugs | Luxury Handcrafted Rugs',
    description: 'Premium handmade rugs, carpets, and custom designs for luxury homes.',
    images: ['/og-image.jpg'],
  },
  ...(process.env.NEXT_PUBLIC_FB_APP_ID && {
    facebook: {
      appId: process.env.NEXT_PUBLIC_FB_APP_ID,
    },
  }),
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
        <NavigationProgress />
        <Header settings={settings} />
        <main className="min-h-screen pb-16 lg:pb-0">{children}</main>
        {/* <AiChatbot /> */}
        {/*<Newsletter />*/}
        <Footer settings={settings} />
        <WhatsAppFloatingButton settings={settings} />
        <MobileBottomNav />
        <CookieConsent />
      </body>
    </html>
  );
}
