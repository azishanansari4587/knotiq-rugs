/**
 * Knotiq Rugs - Heavy Multi-Region Store Content, SEO Templates & Hreflang Config.
 * Imports lightweight routing primitives from ./geo-routing.ts.
 * MUST NOT contain Node-only or next/server imports.
 */

import {
  STORE_ROUTING,
  ALL_STORE_SUBDOMAINS,
  getStoreSubdomainFromHost,
  type StoreSubdomain,
  type StoreCurrency,
  type StoreRoutingMeta,
} from "./geo-routing";

export * from "./geo-routing";

export interface HreflangMapping {
  code: string;
  locale: "en" | "ar";
}

export interface StoreConfig extends StoreRoutingMeta {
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
    ...STORE_ROUTING.www,
    countryName: "Global (Rest of World)",
    countryNameAr: "المتجر العالمي",
    flag: "🌐",
    contentLanguage: "en",
    contentLanguageAr: "ar",
    hreflangEntries: [],
    shipping: {
      deliveryTimeEn: "TODO_CONFIRM: Worldwide insured courier delivery timeframe",
      deliveryTimeAr: "TODO_CONFIRM: مدة التوصيل الدولي المؤمن",
      badgeEn: "Insured Global Delivery",
      badgeAr: "شحن دولي مؤمن",
    },
    contact: {
      phone: "TODO_CONFIRM: +971 544829117",
      whatsappNumber: "971544829117",
      whatsappDisplay: "TODO_CONFIRM: +971 544829117",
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
    ...STORE_ROUTING.ae,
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
      deliveryTimeEn: "TODO_CONFIRM: UAE delivery timeframe & GCC (SA, QA, KW, BH, OM) timeframe",
      deliveryTimeAr: "TODO_CONFIRM: مدة التوصيل داخل الإمارات ودول الخليج",
      badgeEn: "TODO_CONFIRM: UAE & GCC Delivery",
      badgeAr: "TODO_CONFIRM: توصيل الإمارات والخليج",
    },
    contact: {
      phone: "TODO_CONFIRM: +971 544829117",
      whatsappNumber: "971544829117",
      whatsappDisplay: "TODO_CONFIRM: +971 544829117",
    },
    hero: {
      headlineEn: "Luxury Handmade Rugs in Dubai & UAE",
      headlineAr: "سجاد فاخر مصنوع يدوياً في دبي والإمارات",
      subheadlineEn:
        "Curated in Dubai and handwoven in Bhadohi. Bespoke luxury rugs priced in AED with insured delivery across UAE & GCC.",
      subheadlineAr:
        "تصاميم مختارة في دبي ومحاكاة يدوياً في بهادوهي. سجاد فاخر بالدرهم الإماراتي مع شحن مؤمن للإمارات ودول الخليج.",
    },
    seo: {
      homeTitleEn: "Luxury Handmade Rugs in Dubai & UAE | Knotiq Rugs",
      homeDescriptionEn:
        "Shop luxury handmade wool and silk rugs in Dubai, Abu Dhabi & GCC. Bespoke sizing priced in AED with insured regional delivery.",
      homeTitleAr: "سجاد فاخر مصنوع يدوياً في دبي والإمارات | نوتيك راجز",
      homeDescriptionAr:
        "تسوق أفخم السجاد اليدوي من الصوف النيوزيلندي والحرير في دبي والإمارات والخليج بالدرهم الإماراتي.",
      localKeywords: [
        "luxury rugs Dubai",
        "handmade carpets UAE",
        "custom rugs Abu Dhabi",
        "GCC rugs Riyadh Doha",
      ],
    },
  },
  in: {
    ...STORE_ROUTING.in,
    countryName: "India",
    countryNameAr: "الهند",
    flag: "🇮🇳",
    contentLanguage: "en-in",
    contentLanguageAr: "ar",
    hreflangEntries: [{ code: "en-IN", locale: "en" }],
    shipping: {
      deliveryTimeEn: "TODO_CONFIRM: Pan-India insured delivery timeframe",
      deliveryTimeAr: "TODO_CONFIRM: مدة التوصيل في الهند",
      badgeEn: "TODO_CONFIRM: Pan-India Delivery",
      badgeAr: "TODO_CONFIRM: توصيل الهند",
    },
    contact: {
      phone: "TODO_CONFIRM: India concierge phone",
      whatsappNumber: "971544829117",
      whatsappDisplay: "TODO_CONFIRM: India WhatsApp",
    },
    hero: {
      headlineEn: "Handcrafted Luxury Rugs Direct from Bhadohi, India",
      headlineAr: "سجاد فاخر مصنوع يدوياً مباشرة من بهادوهي، الهند",
      subheadlineEn:
        "Direct-from-loom pricing in INR. Hand-knotted wool and mulberry silk rugs crafted in Bhadohi with insured pan-India delivery.",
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
    ...STORE_ROUTING.us,
    countryName: "United States",
    countryNameAr: "الولايات المتحدة",
    flag: "🇺🇸",
    contentLanguage: "en-us",
    contentLanguageAr: "ar",
    hreflangEntries: [{ code: "en-US", locale: "en" }],
    shipping: {
      deliveryTimeEn: "TODO_CONFIRM: US insured delivery timeframe",
      deliveryTimeAr: "TODO_CONFIRM: مدة التوصيل إلى أمريكا",
      badgeEn: "TODO_CONFIRM: US Insured Shipping",
      badgeAr: "TODO_CONFIRM: شحن أمريكا",
    },
    contact: {
      phone: "TODO_CONFIRM: US concierge phone",
      whatsappNumber: "971544829117",
      whatsappDisplay: "TODO_CONFIRM: US WhatsApp",
    },
    hero: {
      headlineEn: "Bespoke Hand-Knotted Rugs for US Homes & Designers",
      headlineAr: "سجاد فاخر معقود يدوياً للمنازل والمصممين في أمريكا",
      subheadlineEn:
        "Architectural New Zealand wool and silk area rugs in standard US & custom sizes, priced in USD.",
      subheadlineAr:
        "سجاد معماري من الصوف النيوزيلندي والحرير بمقاسات قياسية ومخصصة.",
    },
    seo: {
      homeTitleEn: "Luxury Handmade Rugs USA | Custom Wool Area Rugs | Knotiq Rugs",
      homeDescriptionEn:
        "Shop hand-knotted New Zealand wool & silk area rugs in USD. Custom sizes, interior designer trade program, and insured US delivery.",
      homeTitleAr: "سجاد يدوي فاخر في أمريكا | نوتيك راجز Knotiq Rugs",
      homeDescriptionAr:
        "تسوق سجاد الصوف والحرير الفاخر في الولايات المتحدة بمقاسات مخصصة وشحن مؤمن.",
      localKeywords: ["handmade area rugs USA", "custom wool rugs New York", "hand-knotted carpets US"],
    },
  },
  uk: {
    ...STORE_ROUTING.uk,
    countryName: "United Kingdom",
    countryNameAr: "المملكة المتحدة",
    flag: "🇬🇧",
    contentLanguage: "en-gb",
    contentLanguageAr: "ar",
    hreflangEntries: [{ code: "en-GB", locale: "en" }],
    shipping: {
      deliveryTimeEn: "TODO_CONFIRM: UK insured delivery timeframe",
      deliveryTimeAr: "TODO_CONFIRM: مدة التوصيل إلى بريطانيا",
      badgeEn: "TODO_CONFIRM: UK Insured Delivery",
      badgeAr: "TODO_CONFIRM: توصيل بريطانيا",
    },
    contact: {
      phone: "TODO_CONFIRM: UK concierge phone",
      whatsappNumber: "971544829117",
      whatsappDisplay: "TODO_CONFIRM: UK WhatsApp",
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
        "Discover hand-knotted New Zealand wool & silk rugs in GBP. Custom sizing, UK interior trade accounts, and insured UK delivery.",
      homeTitleAr: "سجاد يدوي فاخر في المملكة المتحدة | نوتيك راجز",
      homeDescriptionAr:
        "اكتشف سجاد الصوف والحرير اليدوي بالجنيه الإسترليني مع توصيل مؤمن إلى المملكة المتحدة.",
      localKeywords: ["luxury handmade rugs UK", "bespoke wool rugs London", "hand-knotted carpets UK"],
    },
  },
  ca: {
    ...STORE_ROUTING.ca,
    countryName: "Canada",
    countryNameAr: "كندا",
    flag: "🇨🇦",
    contentLanguage: "en-ca",
    contentLanguageAr: "ar",
    hreflangEntries: [{ code: "en-CA", locale: "en" }],
    shipping: {
      deliveryTimeEn: "TODO_CONFIRM: Canada insured delivery timeframe",
      deliveryTimeAr: "TODO_CONFIRM: مدة التوصيل إلى كندا",
      badgeEn: "TODO_CONFIRM: Canada Insured Shipping",
      badgeAr: "TODO_CONFIRM: شحن كندا",
    },
    contact: {
      phone: "TODO_CONFIRM: Canada concierge phone",
      whatsappNumber: "971544829117",
      whatsappDisplay: "TODO_CONFIRM: Canada WhatsApp",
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
        "Shop hand-knotted New Zealand wool & silk rugs in CAD. Bespoke sizes, designer trade pricing, and insured delivery across Canada.",
      homeTitleAr: "سجاد يدوي فاخر في كندا | نوتيك راجز Knotiq Rugs",
      homeDescriptionAr:
        "تسوق السجاد اليدوي من الصوف والحرير بالدولار الكندي مع شحن مؤمن إلى كندا.",
      localKeywords: ["handmade rugs Canada", "custom wool area rugs Toronto Vancouver", "luxury carpets CAD"],
    },
  },
  au: {
    ...STORE_ROUTING.au,
    countryName: "Australia",
    countryNameAr: "أستراليا",
    flag: "🇦🇺",
    contentLanguage: "en-au",
    contentLanguageAr: "ar",
    hreflangEntries: [{ code: "en-AU", locale: "en" }],
    shipping: {
      deliveryTimeEn: "TODO_CONFIRM: Australia insured delivery timeframe",
      deliveryTimeAr: "TODO_CONFIRM: مدة التوصيل إلى أستراليا",
      badgeEn: "TODO_CONFIRM: Australia Insured Shipping",
      badgeAr: "TODO_CONFIRM: شحن أستراليا",
    },
    contact: {
      phone: "TODO_CONFIRM: Australia concierge phone",
      whatsappNumber: "971544829117",
      whatsappDisplay: "TODO_CONFIRM: Australia WhatsApp",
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
        "Explore hand-knotted wool & silk area rugs in AUD. Custom sizing, trade accounts, and insured delivery across Australia.",
      homeTitleAr: "سجاد يدوي فاخر في أستراليا | نوتيك راجز Knotiq Rugs",
      homeDescriptionAr:
        "اكتشف السجاد اليدوي الفاخر بالدولار الأسترالي مع شحن مؤمن إلى جميع أنحاء أستراليا.",
      localKeywords: ["handmade rugs Australia", "custom wool rugs Sydney Melbourne", "luxury carpets AUD"],
    },
  },
};

export function getStoreBySubdomain(subdomain: StoreSubdomain): StoreConfig {
  return STORE_CONFIGS[subdomain] || STORE_CONFIGS.www;
}

export function getStoreFromHost(host: string | null | undefined): StoreConfig {
  return getStoreBySubdomain(getStoreSubdomainFromHost(host));
}

export function getLiveStores(): StoreConfig[] {
  return ALL_STORE_SUBDOMAINS.map((sub) => STORE_CONFIGS[sub]).filter((s) => s.live);
}

export type { StoreSubdomain, StoreCurrency, StoreRoutingMeta };
