import React from "react";
import { notFound } from "next/navigation";
import LocaleLayout from "@/app/[locale]/layout";
import ShopLayout from "@/app/[locale]/(shop)/layout";
import { isValidLocale } from "@/lib/i18n/config";
import { isValidStoreSubdomain, LIVE_STORE_SUBDOMAINS } from "@/lib/geo-routing";

export const dynamicParams = true;

export async function generateStaticParams() {
  const params: Array<{ store: string; locale: string }> = [];
  for (const store of LIVE_STORE_SUBDOMAINS) {
    for (const locale of ["en", "ar"]) {
      params.push({ store, locale });
    }
  }
  return params;
}

export default async function StoreLocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ store: string; locale: string }>;
}>) {
  const { store, locale } = await params;

  if (!isValidStoreSubdomain(store) || !isValidLocale(locale)) {
    notFound();
  }

  return (
    <LocaleLayout params={Promise.resolve({ locale })}>
      <ShopLayout params={Promise.resolve({ locale })}>{children}</ShopLayout>
    </LocaleLayout>
  );
}
