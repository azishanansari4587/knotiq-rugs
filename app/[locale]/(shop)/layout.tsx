import type { Metadata } from "next";
import { ToastProvider } from "@/components/providers/toast-provider";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { getCachedSettings } from "@/lib/cache-helpers";
import { getSameAsUrls } from "@/lib/site-links";
import { SITE_URL } from "@/lib/seo";
import NavigationProgress from "@/components/providers/NavigationProgress";
import dynamic from "next/dynamic";

const WhatsAppFloatingButton = dynamic(
  () => import("@/components/layout/WhatsAppFloatingButton")
);

const NewsletterPopup = dynamic(
  () => import("@/components/newsletter/NewsletterPopup")
);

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
    google: '03Rb3qzQU7WXQhPELszwMZfJLjTVVhp2ixMvUooTORk',
  },
};

import { notFound } from "next/navigation";
import { isValidLocale, SUPPORTED_LOCALES, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionary";
import { I18nProvider } from "@/lib/i18n/context";
import LanguageSuggestionBanner from "@/components/layout/LanguageSuggestionBanner";

export async function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function ShopLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: rawLocale } = await params;
  if (!isValidLocale(rawLocale)) {
    notFound();
  }
  const locale = rawLocale as Locale;
  const messages = await getDictionary(locale, [
    "common",
    "nav",
    "footer",
    "home",
    "shop",
    "product",
    "cart",
    "checkout",
    "trade",
    "errors",
  ]);

  // 👇 Use cached settings instead of fresh DB query
  const settings = await getCachedSettings();

  const phone = settings?.supportPhone || "+971 544829117";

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
        contactPoint: {
          "@type": "ContactPoint",
          telephone: phone,
          contactType: "customer service",
          availableLanguage: ["English", "Hindi", "Arabic"]
        }
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Knotiq Rugs",
        url: SITE_URL,
        publisher: {
          "@id": `${SITE_URL}/#organization`
        }
      }
    ]
  };

  const schemaJsonString = JSON.stringify(orgWebsiteSchema).replace(/</g, "\\u003c");

  return (
    <I18nProvider locale={locale} messages={messages}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: schemaJsonString }}
      />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2.5 focus:bg-ink focus:text-bg focus:text-xs focus:font-medium focus:rounded-xs focus:shadow-xl focus:outline-hidden focus:ring-2 focus:ring-accent-gold"
      >
        Skip to main content
      </a>
      <ToastProvider />
      <NavigationProgress />
      <Header settings={settings} />
      {/* Safety net only: Root-cause overflow bugs have been eliminated from components. */}
      <main id="main-content" className="min-h-screen pb-16 lg:pb-0 w-full max-w-full overflow-x-clip" tabIndex={-1}>{children}</main>
      <Footer settings={settings} />
      <WhatsAppFloatingButton settings={settings} />
      <MobileBottomNav />
      <LanguageSuggestionBanner />
      <NewsletterPopup locale={locale} />
    </I18nProvider>
  );
}
