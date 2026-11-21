import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, Playfair_Display, Geist, Geist_Mono, Noto_Sans_Arabic } from "next/font/google";
import "../globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic-sans",
  display: "swap",
});

import AnalyticsTracker from "@/components/AnalyticsTracker";
import Analytics from "@/components/Analytics";
import ConsentInitScript from "@/components/consent/ConsentInitScript";
import ConsentBannerWrapper from "@/components/consent/ConsentBannerWrapper";
import { SITE_URL } from "@/lib/seo";
import { getSameAsUrls } from "@/lib/site-links";
import { getLocaleDirection, DEFAULT_LOCALE, isValidLocale, type Locale } from "@/lib/i18n/config";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.knotiqrugs.com'),
  title: {
    default: "Luxury Handmade Rugs | Custom Rugs | Knotiq Rugs",
    template: "%s",
  },
  description:
    "Explore luxury handmade & custom rugs and bespoke carpets crafted by master weavers in Bhadohi. Premium New Zealand wool, silk blends, and insured worldwide delivery.",
  alternates: {
    canonical: "https://www.knotiqrugs.com",
    languages: {
      en: "https://www.knotiqrugs.com",
      ar: "https://www.knotiqrugs.com/ar",
      "x-default": "https://www.knotiqrugs.com",
    },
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
    other: {
      "p:domain_verify": "3a7e7d051b013ab7fee10840508959e4",
    },
  },
};

export async function generateStaticParams() {
  return [
    { locale: "en" },
    { locale: "ar" },
  ];
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: rawLocale } = await params;
  const locale: Locale = (rawLocale && isValidLocale(rawLocale)) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const dir = getLocaleDirection(locale);

  const orgWebsiteSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Knotiq Rugs",
        url: SITE_URL,
        logo: `${SITE_URL}/android-chrome-512x512.png`,
        email: "info@knotiqrugs.com",
        telephone: "+971544829117",
        sameAs: getSameAsUrls(),
        address: [
          {
            "@type": "PostalAddress",
            streetAddress: "Devpurwa, Bhadohi-Mirzapur Road",
            addressLocality: "Bhadohi",
            addressRegion: "Uttar Pradesh",
            postalCode: "231001",
            addressCountry: "IN",
          },
          {
            "@type": "PostalAddress",
            addressLocality: "Dubai",
            addressRegion: "Dubai",
            addressCountry: "AE",
          },
        ],
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: "+971544829117",
            contactType: "customer service",
            email: "info@knotiqrugs.com",
            availableLanguage: ["English", "Hindi", "Arabic"],
            areaServed: ["AE", "US", "GB", "IN", "Worldwide"],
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
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
        <meta name="facebook-domain-verification" content="xgwho38v4fe4kngxbav3djaw3fz9ka" />
        <ConsentInitScript />
      </head>
      <body
        className={`${cormorant.variable} ${inter.variable} ${playfair.variable} ${geistSans.variable} ${geistMono.variable} ${notoSansArabic.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaJsonString }}
        />
        <AnalyticsTracker />
        <Analytics />
        {children}
        <ConsentBannerWrapper />
      </body>
    </html>
  );
}
