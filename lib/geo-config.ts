/**
 * Knotiq Rugs - Global Multi-Region & Subdomain Configuration
 * Single source of truth for country subdomains, currencies, hreflang,
 * localized delivery copy, contact details, and SEO metadata templates.
 */

export const ROOT_DOMAIN = "knotiqrugs.com";
export const COOKIE_DOMAIN = `.${ROOT_DOMAIN}`;

export type StoreSubdomain = "www" | "ae" | "in" | "us" | "uk" | "ca" | "au";
export type StoreCurrency = "USD" | "AED" | "INR" | "GBP" | "CAD" | "AUD";

export interface HreflangMapping {
  code: string;
  locale: "en" | "ar";
}

export interface StoreConfig {
  subdomain: StoreSubdomain;
  host: string;
  origin: string;
  currency: StoreCurrency;
  countryCode: string;
  countryName: string;
  countryNameAr: string;
  flag: string;
  contentLanguage: string;
  contentLanguageAr: string;
  hreflangEntries: HreflangMapping[];
  shipping: {
    deliveryTimeEn: string;
    deliveryTimeAr: string;
    badgeEn: string;
    badgeAr: string;
  };
  contact: {
    phone: string;
    whatsappNumber: string;
    whatsappDisplay: string;
  };
  hero: {
    headlineEn: string;
    headlineAr: string;
    subheadlineEn: string;
    subheadlineAr: string;
  };
  seo: {
    homeTitleEn: string;
    homeDescriptionEn: string;
    homeTitleAr: string;
    homeDescriptionAr: string;
    localKeywords: string[];
  };
}

export const STORE_CONFIGS: Record<StoreSubdomain, StoreConfig> = {
  www: {
    subdomain: "www",
    host: `www.${ROOT_DOMAIN}`,
    origin: `https://www.${ROOT_DOMAIN}`,
    currency: "USD",
    countryCode: "US",
    countryName: "Global (Rest of World)",
    countryNameAr: "المتجر العالمي",
    flag: "🌐",
    contentLanguage: "en",
    contentLanguageAr: "ar",
    hreflangEntries: [],
    shipping: {
      deliveryTimeEn: "5–9 business days insured worldwide delivery via DHL Express & FedEx",
      deliveryTimeAr: "توصيل دولي مؤمن خلال 5–9 أيام عمل عبر DHL Express و FedEx",
      badgeEn: "Insured Global Delivery",
      badgeAr: "شحن دولي مؤمن",
    },
    contact: {
      phone: "+971 544829117",
      whatsappNumber: "971544829117",
      whatsappDisplay: "+971 544829117",
    },
    hero: {
      headlineEn: "Luxury Handmade Rugs | Custom Artisan Carpets",
      headlineAr: "سجاد فاخر مصنوع يدوياً | تصاميم مخصصة",
      subheadlineEn:
        "Hand-knotted, hand-tufted, and hand-loomed rugs handcrafted by master weavers in Bhadohi, delivered worldwide.",
      subheadlineAr:
        "سجاد معقود ومحاكي يدوياً بأنوال بهادوهي بأجود أنواع الصوف النيوزيلندي والحرير الطبيعي مع شحن دولي مؤمن.",
    },
    seo: {
      homeTitleEn: "Luxury Handmade Rugs | Artisan Carpets | Knotiq Rugs",
      homeDescriptionEn:
        "Explore luxury handmade rugs and bespoke carpets crafted by master weavers in Bhadohi. Premium wool, silk blends, and insured worldwide delivery.",
      homeTitleAr: "سجاد فاخر مصنوع يدوياً | تحف معمارية | نوتيك راجز Knotiq Rugs",
      homeDescriptionAr:
        "اكتشف أفخم تشكيلة من السجاد اليدوي والمفروشات المعمارية المحاكة يدوياً في بهادوهي بأجود أنواع الصوف النيوزيلندي والحرير الطبيعي. شحن دولي مؤمن.",
      localKeywords: ["luxury handmade rugs", "bespoke carpets", "hand-knotted wool rugs"],
    },
  },
  ae: {
    subdomain: "ae",
    host: `ae.${ROOT_DOMAIN}`,
    origin: `https://ae.${ROOT_DOMAIN}`,
    currency: "AED",
    countryCode: "AE",
    countryName: "UAE & GCC",
    countryNameAr: "الإمارات والخليج",
    flag: "🇦🇪",
    contentLanguage: "en-ae",
    contentLanguageAr: "ar-ae",
    hreflangEntries: [
      { code: "en-AE", locale: "en" },
      { code: "ar-AE", locale: "ar" },
      { code: "en-SA", locale: "en" },
      { code: "ar-SA", locale: "ar" },
      { code: "en-QA", locale: "en" },
      { code: "en-KW", locale: "en" },
      { code: "en-BH", locale: "en" },
      { code: "en-OM", locale: "en" },
    ],
    shipping: {
      deliveryTimeEn: "UAE delivery in 2–3 business days • GCC (Saudi, Qatar, Kuwait, Bahrain, Oman) in 5–7 days",
      deliveryTimeAr: "التوصيل داخل الإمارات خلال 2–3 أيام عمل • دول الخليج خلال 5–7 أيام عمل",
      badgeEn: "2–3 Days UAE • 5–7 Days GCC",
      badgeAr: "توصيل 2-3 أيام الإمارات • 5-7 أيام الخليج",
    },
    contact: {
      phone: "+971 544829117",
      whatsappNumber: "971544829117",
      whatsappDisplay: "+971 544829117",
    },
    hero: {
      headlineEn: "Luxury Handmade Rugs in Dubai & UAE",
      headlineAr: "سجاد فاخر مصنوع يدوياً في دبي والإمارات",
      subheadlineEn:
        "Curated in Dubai and handwoven in Bhadohi. Fast 2–3 day UAE delivery and 5–7 day insured shipping across GCC.",
      subheadlineAr:
        "تصاميم مختارة في دبي ومحاكاة يدوياً في بهادوهي. توصيل سريع خلال 2–3 أيام في الإمارات و5–7 أيام لدول الخليج.",
    },
    seo: {
      homeTitleEn: "Luxury Handmade Rugs in Dubai & UAE | Knotiq Rugs",
      homeDescriptionEn:
        "Shop luxury handmade wool and silk rugs in Dubai, Abu Dhabi & GCC. Bespoke sizing in AED with 2–3 day UAE delivery and 5–7 day GCC shipping.",
      homeTitleAr: "سجاد فاخر مصنوع يدوياً في دبي والإمارات | نوتيك راجز",
      homeDescriptionAr:
        "تسوق أفخم السجاد اليدوي من الصوف النيوزيلندي والحرير في دبي والإمارات والخليج. توصيل خلال 2–3 أيام داخل الإمارات و5–7 أيام لدول الخليج.",
      localKeywords: [
        "luxury rugs Dubai",
        "handmade carpets UAE",
        "custom rugs Abu Dhabi",
        "GCC rugs Riyadh Doha",
      ],
    },
  },
  in: {
    subdomain: "in",
    host: `in.${ROOT_DOMAIN}`,
    origin: `https://in.${ROOT_DOMAIN}`,
    currency: "INR",
    countryCode: "IN",
    countryName: "India",
    countryNameAr: "الهند",
    flag: "🇮🇳",
    contentLanguage: "en-in",
    contentLanguageAr: "ar",
    hreflangEntries: [{ code: "en-IN", locale: "en" }],
    shipping: {
      deliveryTimeEn: "Pan-India insured delivery in 3–5 business days direct from our Bhadohi atelier",
      deliveryTimeAr: "توصيل مؤمن في جميع أنحاء الهند خلال 3–5 أيام عمل",
      badgeEn: "3–5 Days Pan-India Delivery",
      badgeAr: "توصيل الهند 3–5 أيام",
    },
    contact: {
      phone: "+971 544829117",
      whatsappNumber: "971544829117",
      whatsappDisplay: "+971 544829117",
    },
    hero: {
      headlineEn: "Handcrafted Luxury Rugs Direct from Bhadohi, India",
      headlineAr: "سجاد فاخر مصنوع يدوياً مباشرة من بهادوهي، الهند",
      subheadlineEn:
        "Direct-from-loom pricing in INR. Hand-knotted wool and mulberry silk rugs crafted in Bhadohi with pan-India delivery.",
      subheadlineAr:
        "أسعار مباشرة من الأنوال بالروبية الهندية. سجاد صوف وحرير مصنوع يدوياً في بهادوهي.",
    },
    seo: {
      homeTitleEn: "Luxury Handmade Rugs in India | Direct from Bhadohi | Knotiq Rugs",
      homeDescriptionEn:
        "Buy hand-knotted wool & silk carpets direct from our Bhadohi atelier in INR. Custom sizes, designer trade pricing, and insured pan-India delivery.",
      homeTitleAr: "سجاد يدوي فاخر في الهند | نوتيك راجز Knotiq Rugs",
      homeDescriptionAr:
        "اشترِ سجاداً يدوياً من الصوف والحرير مباشرة من بهادوهي، الهند مع توصيل مؤمن.",
      localKeywords: [
        "handmade rugs India",
        "Bhadohi carpets online",
        "luxury wool rugs Mumbai Delhi",
      ],
    },
  },
  us: {
    subdomain: "us",
    host: `us.${ROOT_DOMAIN}`,
    origin: `https://us.${ROOT_DOMAIN}`,
    currency: "USD",
    countryCode: "US",
    countryName: "United States",
    countryNameAr: "الولايات المتحدة",
    flag: "🇺🇸",
    contentLanguage: "en-us",
    contentLanguageAr: "ar",
    hreflangEntries: [{ code: "en-US", locale: "en" }],
    shipping: {
      deliveryTimeEn: "Express insured US delivery in 5–7 business days via DHL Express & FedEx",
      deliveryTimeAr: "توصيل سريع ومؤمن إلى الولايات المتحدة خلال 5–7 أيام عمل",
      badgeEn: "5–7 Days Express US Shipping",
      badgeAr: "شحن أمريكا 5–7 أيام",
    },
    contact: {
      phone: "+971 544829117",
      whatsappNumber: "971544829117",
      whatsappDisplay: "+971 544829117",
    },
    hero: {
      headlineEn: "Bespoke Hand-Knotted Rugs for US Homes & Designers",
      headlineAr: "سجاد فاخر معقود يدوياً للمنازل والمصممين في أمريكا",
      subheadlineEn:
        "Architectural New Zealand wool and silk area rugs in standard US & custom sizes, delivered insured in 5–7 business days.",
      subheadlineAr:
        "سجاد معماري من الصوف النيوزيلندي والحرير بمقاسات قياسية ومخصصة مع توصيل خلال 5–7 أيام عمل.",
    },
    seo: {
      homeTitleEn: "Luxury Handmade Rugs USA | Custom Wool Area Rugs | Knotiq Rugs",
      homeDescriptionEn:
        "Shop hand-knotted New Zealand wool & silk area rugs in USD. Custom sizes, interior designer trade program, and 5–7 day insured US delivery.",
      homeTitleAr: "سجاد يدوي فاخر في أمريكا | نوتيك راجز Knotiq Rugs",
      homeDescriptionAr:
        "تسوق سجاد الصوف والحرير الفاخر في الولايات المتحدة بمقاسات مخصصة وشحن سريع.",
      localKeywords: ["handmade area rugs USA", "custom wool rugs New York", "hand-knotted carpets US"],
    },
  },
  uk: {
    subdomain: "uk",
    host: `uk.${ROOT_DOMAIN}`,
    origin: `https://uk.${ROOT_DOMAIN}`,
    currency: "GBP",
    countryCode: "GB",
    countryName: "United Kingdom",
    countryNameAr: "المملكة المتحدة",
    flag: "🇬🇧",
    contentLanguage: "en-gb",
    contentLanguageAr: "ar",
    hreflangEntries: [{ code: "en-GB", locale: "en" }],
    shipping: {
      deliveryTimeEn: "Express insured UK delivery in 5–7 business days via DHL Express & FedEx",
      deliveryTimeAr: "توصيل سريع ومؤمن إلى المملكة المتحدة خلال 5–7 أيام عمل",
      badgeEn: "5–7 Days Express UK Delivery",
      badgeAr: "توصيل بريطانيا 5–7 أيام",
    },
    contact: {
      phone: "+971 544829117",
      whatsappNumber: "971544829117",
      whatsappDisplay: "+971 544829117",
    },
    hero: {
      headlineEn: "Luxury Handmade Rugs & Bespoke Carpets UK",
      headlineAr: "سجاد فاخر مصنوع يدوياً في المملكة المتحدة",
      subheadlineEn:
        "Artisan hand-knotted wool and silk rugs priced in GBP, crafted for British residences and interior studios.",
      subheadlineAr:
        "سجاد معقود يدوياً من الصوف والحرير بالجنيه الإسترليني للمنازل واستوديوهات التصميم في بريطانيا.",
    },
    seo: {
      homeTitleEn: "Luxury Handmade Rugs UK | Bespoke Wool Carpets | Knotiq Rugs",
      homeDescriptionEn:
        "Discover hand-knotted New Zealand wool & silk rugs in GBP. Custom sizing, UK interior trade accounts, and 5–7 day insured delivery across the UK.",
      homeTitleAr: "سجاد يدوي فاخر في المملكة المتحدة | نوتيك راجز",
      homeDescriptionAr:
        "اكتشف سجاد الصوف والحرير اليدوي بالجنيه الإسترليني مع توصيل مؤمن إلى المملكة المتحدة.",
      localKeywords: ["luxury handmade rugs UK", "bespoke wool rugs London", "hand-knotted carpets UK"],
    },
  },
  ca: {
    subdomain: "ca",
    host: `ca.${ROOT_DOMAIN}`,
    origin: `https://ca.${ROOT_DOMAIN}`,
    currency: "CAD",
    countryCode: "CA",
    countryName: "Canada",
    countryNameAr: "كندا",
    flag: "🇨🇦",
    contentLanguage: "en-ca",
    contentLanguageAr: "ar",
    hreflangEntries: [{ code: "en-CA", locale: "en" }],
    shipping: {
      deliveryTimeEn: "Insured Canada delivery in 5–8 business days via DHL Express & FedEx",
      deliveryTimeAr: "توصيل مؤمن إلى كندا خلال 5–8 أيام عمل",
      badgeEn: "5–8 Days Insured Canada Shipping",
      badgeAr: "شحن كندا 5–8 أيام",
    },
    contact: {
      phone: "+971 544829117",
      whatsappNumber: "971544829117",
      whatsappDisplay: "+971 544829117",
    },
    hero: {
      headlineEn: "Artisan Handcrafted Rugs for Canadian Homes",
      headlineAr: "سجاد فاخر مصنوع يدوياً للمنازل الكندية",
      subheadlineEn:
        "Heirloom-grade hand-knotted wool and silk area rugs in CAD, with insured door-to-door delivery across Canada.",
      subheadlineAr:
        "سجاد صوف وحرير معقود يدوياً بالدولار الكندي مع توصيل مؤمن إلى جميع أنحاء كندا.",
    },
    seo: {
      homeTitleEn: "Luxury Handmade Rugs Canada | Custom Area Rugs | Knotiq Rugs",
      homeDescriptionEn:
        "Shop hand-knotted New Zealand wool & silk rugs in CAD. Bespoke sizes, designer trade pricing, and insured 5–8 day delivery across Canada.",
      homeTitleAr: "سجاد يدوي فاخر في كندا | نوتيك راجز Knotiq Rugs",
      homeDescriptionAr:
        "تسوق السجاد اليدوي من الصوف والحرير بالدولار الكندي مع شحن مؤمن إلى كندا.",
      localKeywords: ["handmade rugs Canada", "custom wool area rugs Toronto Vancouver", "luxury carpets CAD"],
    },
  },
  au: {
    subdomain: "au",
    host: `au.${ROOT_DOMAIN}`,
    origin: `https://au.${ROOT_DOMAIN}`,
    currency: "AUD",
    countryCode: "AU",
    countryName: "Australia",
    countryNameAr: "أستراليا",
    flag: "🇦🇺",
    contentLanguage: "en-au",
    contentLanguageAr: "ar",
    hreflangEntries: [{ code: "en-AU", locale: "en" }],
    shipping: {
      deliveryTimeEn: "Insured Australia delivery in 5–8 business days via DHL Express & FedEx",
      deliveryTimeAr: "توصيل مؤمن إلى أستراليا خلال 5–8 أيام عمل",
      badgeEn: "5–8 Days Insured Australia Shipping",
      badgeAr: "شحن أستراليا 5–8 أيام",
    },
    contact: {
      phone: "+971 544829117",
      whatsappNumber: "971544829117",
      whatsappDisplay: "+971 544829117",
    },
    hero: {
      headlineEn: "Hand-Knotted Luxury Rugs Delivered Across Australia",
      headlineAr: "سجاد فاخر معقود يدوياً مع توصيل إلى أستراليا",
      subheadlineEn:
        "Architectural New Zealand wool and silk rugs priced in AUD, crafted by master weavers and delivered across Australia.",
      subheadlineAr:
        "سجاد معماري من الصوف النيوزيلندي والحرير بالدولار الأسترالي مع شحن مؤمن إلى أستراليا.",
    },
    seo: {
      homeTitleEn: "Luxury Handmade Rugs Australia | Custom Wool Rugs | Knotiq Rugs",
      homeDescriptionEn:
        "Explore hand-knotted wool & silk area rugs in AUD. Custom sizing, trade accounts, and insured 5–8 day delivery to Sydney, Melbourne & all Australia.",
      homeTitleAr: "سجاد يدوي فاخر في أستراليا | نوتيك راجز Knotiq Rugs",
      homeDescriptionAr:
        "اكتشف السجاد اليدوي الفاخر بالدولار الأسترالي مع شحن مؤمن إلى جميع أنحاء أستراليا.",
      localKeywords: ["handmade rugs Australia", "custom wool rugs Sydney Melbourne", "luxury carpets AUD"],
    },
  },
};

export const ORDERED_STORE_SUBDOMAINS: StoreSubdomain[] = [
  "ae",
  "in",
  "us",
  "uk",
  "ca",
  "au",
  "www",
];

/**
 * Country ISO-3166-1 alpha-2 -> Store Subdomain mapping.
 * Unmapped countries stay on www (global default).
 */
export const COUNTRY_TO_SUBDOMAIN: Record<string, StoreSubdomain> = {
  AE: "ae",
  SA: "ae",
  QA: "ae",
  KW: "ae",
  BH: "ae",
  OM: "ae",
  IN: "in",
  US: "us",
  GB: "uk",
  CA: "ca",
  AU: "au",
};

const BOT_USER_AGENT_REGEX =
  /googlebot|adsbot-google|mediapartners-google|apis-google|google-inspectiontool|bingbot|msnbot|bingpreview|adidxbot|slurp|duckduckbot|baiduspider|yandexbot|sogou|exabot|facebot|ia_archiver|applebot|twitterbot|linkedinbot|whatsapp|telegrambot|pinterest|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|bytespider|gptbot|oai-searchbot|chatgpt-user|perplexitybot|claudebot|claude-searchbot|google-extended|ccbot|diffbot|crawler|spider|bot\b/i;

export function isBotUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return BOT_USER_AGENT_REGEX.test(userAgent);
}

/**
 * Strips port from host header and returns lowercase hostname.
 */
export function normalizeHostname(host: string | null | undefined): string {
  if (!host) return "";
  return host.split(":")[0].trim().toLowerCase();
}

/**
 * Returns true if host is localhost or a Vercel preview deployment (*.vercel.app),
 * where geo subdomain redirects and production-only cookie domains must not run.
 */
export function isBypassHost(host: string | null | undefined): boolean {
  const hostname = normalizeHostname(host);
  if (!hostname) return true;
  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".vercel.app")
  ) {
    return true;
  }
  return false;
}

/**
 * Resolves the StoreConfig for a given Host header.
 * Handles ae/in/us/uk/ca/au.knotiqrugs.com, www.knotiqrugs.com, apex knotiqrugs.com, and localhost fallbacks.
 */
export function getStoreFromHost(host: string | null | undefined): StoreConfig {
  const hostname = normalizeHostname(host);
  if (!hostname || hostname === ROOT_DOMAIN || hostname === `www.${ROOT_DOMAIN}`) {
    return STORE_CONFIGS.www;
  }

  const suffix = `.${ROOT_DOMAIN}`;
  if (hostname.endsWith(suffix)) {
    const sub = hostname.slice(0, -suffix.length) as StoreSubdomain;
    if (sub && sub in STORE_CONFIGS) {
      return STORE_CONFIGS[sub];
    }
  }

  // Also support local/custom subdomain testing like ae.localhost
  const firstPart = hostname.split(".")[0] as StoreSubdomain;
  if (firstPart && firstPart in STORE_CONFIGS && hostname !== "localhost") {
    return STORE_CONFIGS[firstPart];
  }

  return STORE_CONFIGS.www;
}

export function getStoreBySubdomain(subdomain: StoreSubdomain): StoreConfig {
  return STORE_CONFIGS[subdomain] || STORE_CONFIGS.www;
}

/**
 * Maps an ISO country code (e.g. from x-vercel-ip-country) to a store subdomain.
 * Returns null if the country is not mapped (visitor remains on www).
 */
export function getTargetSubdomainForCountry(
  countryCode: string | null | undefined
): StoreSubdomain | null {
  if (!countryCode) return null;
  const upper = countryCode.trim().toUpperCase();
  return COUNTRY_TO_SUBDOMAIN[upper] ?? null;
}

/**
 * Checks if a host belongs to the primary production domain (*.knotiqrugs.com).
 */
export function isProductionKnotiqHost(host: string | null | undefined): boolean {
  const hostname = normalizeHostname(host);
  return hostname === ROOT_DOMAIN || hostname.endsWith(`.${ROOT_DOMAIN}`);
}

/**
 * Builds the full URL for a target store subdomain while preserving path and query string.
 */
export function buildTargetSubdomainUrl(
  targetSubdomain: StoreSubdomain,
  pathname: string,
  search: string = "",
  currentHost?: string | null
): string {
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const cleanSearch = search
    ? search.startsWith("?")
      ? search
      : `?${search}`
    : "";

  // On localhost/preview, return a relative URL unless testing production hostnames
  if (currentHost && isBypassHost(currentHost)) {
    return `${cleanPath}${cleanSearch}`;
  }

  const store = getStoreBySubdomain(targetSubdomain);
  return `${store.origin}${cleanPath}${cleanSearch}`;
}
