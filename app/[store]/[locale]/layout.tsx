import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import localFont from "next/font/local";
import "../../globals.css";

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

const notoSansArabic = localFont({
  src: "../../fonts/NotoSansArabic.woff2",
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
import { notFound } from "next/navigation";
import { isValidStoreSubdomain, LIVE_STORE_SUBDOMAINS } from "@/lib/geo-routing";
import { getStoreBySubdomain } from "@/lib/geo-config";

export const dynamicParams = true;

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
  const params: Array<{ store: string; locale: string }> = [];
  for (const store of LIVE_STORE_SUBDOMAINS) {
    for (const locale of ["en", "ar"]) {
      params.push({ store, locale });
    }
  }
  return params;
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ store?: string; locale: string }>;
}>) {
  const { store: rawStore = "www", locale: rawLocale } = await params;
  if (!isValidStoreSubdomain(rawStore)) {
    notFound();
  }
  const storeConfig = getStoreBySubdomain(rawStore);
  const locale: Locale = (rawLocale && isValidLocale(rawLocale)) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const dir = getLocaleDirection(locale);
  const contentLanguage = locale === "ar" ? storeConfig.contentLanguageAr : storeConfig.contentLanguage;
  const storeOrigin = storeConfig.origin;

  const orgWebsiteSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${storeOrigin}/#organization`,
        name: "Knotiq Rugs",
        url: storeOrigin,
        logo: `${storeOrigin}/android-chrome-512x512.png`,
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
        "@id": `${storeOrigin}/#website`,
        name: "Knotiq Rugs",
        url: storeOrigin,
        publisher: {
          "@id": `${storeOrigin}/#organization`,
        },
      },
    ],
  };

  const schemaJsonString = JSON.stringify(orgWebsiteSchema).replace(/</g, "\\u003c");

  const fontVariables = dir === "rtl"
    ? `${cormorant.variable} ${inter.variable} ${notoSansArabic.variable}`
    : `${cormorant.variable} ${inter.variable}`;

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
        <meta httpEquiv="content-language" content={contentLanguage} />
        <meta name="facebook-domain-verification" content="xgwho38v4fe4kngxbav3djaw3fz9ka" />
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
        <ConsentInitScript />
      </head>
      <body
        className={`${fontVariables} font-sans antialiased`}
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
