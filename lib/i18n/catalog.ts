/**
 * Authentic rug catalog translations for categories, fibers, weaves, and collections.
 * Adheres strictly to high-end atelier terminology (no machine garbage).
 */

export interface LocalizedCategoryInfo {
  name: string;
  metaTitle: string;
  metaDescription: string;
}

export const CATEGORY_TRANSLATIONS_AR: Record<string, LocalizedCategoryInfo> = {
  "hand-knotted-rugs": {
    name: "سجاد معقود يدوياً",
    metaTitle: "سجاد معقود يدوياً | حياكة بهادوهي التراثية | نوتيك راجز Knotiq Rugs",
    metaDescription:
      "اكتشف تشكيلة السجاد المعقود يدوياً بعقد تصل إلى 300 عقدة في البوصة المربعة من الصوف النيوزيلندي الفاخر. شحن دولي مجاني ومؤمن بالكامل.",
  },
  "hand-tufted-rugs": {
    name: "سجاد معنقد يدوياً",
    metaTitle: "سجاد معنقد يدوياً | وبر ناعم وأناقة عصرية | نوتيك راجز Knotiq Rugs",
    metaDescription:
      "سجاد معنقد يدوياً بنعومة فائقة للمجالس وغرف النوم. تصاميم معمارية عصرية محاكة من خيوط الصوف والحرير الطبيعي مع شحن دولي مؤمن.",
  },
  "hand-loom-rugs": {
    name: "سجاد منسوج على النول اليدوي",
    metaTitle: "سجاد نول يدوي | بساطة معمارية وألياف طبيعية | نوتيك راجز Knotiq Rugs",
    metaDescription:
      "سجاد نول يدوي متقن الصنع يتميز بنقوش مضلعة وبساطة راقية للمساحات الفاخرة. حياكة هندية متقنة وشحن دولي مؤمن.",
  },
  "flat-weave-rugs": {
    name: "سجاد نسيج مسطح (كيلم/دوري)",
    metaTitle: "سجاد نسيج مسطح | كليم ودوري هندي أصيل | نوتيك راجز Knotiq Rugs",
    metaDescription:
      "سجاد كليم مسطح ذو وجهين من الصوف والجوت والقطن الطبيعي. متانة استثنائية وطابع تراثي هندي أصيل مع شحن دولي مجاني ومؤمن.",
  },
  "hand-hooked-rugs": {
    name: "سجاد خطافي يدوياً",
    metaTitle: "سجاد خطافي يدوي | قوام حبيبي ملموس | نوتيك راجز Knotiq Rugs",
    metaDescription:
      "سجاد خطافي يدوي فريد بقوام حبيبي يعزز دفء الأرضيات وجمال الديكور الداخلي. صوف نقي 100% وتفصيل معماري خاص.",
  },
};

export const FIBER_TRANSLATIONS_AR: Record<string, string> = {
  wool: "صوف نيوزيلندي نقي",
  silk: "حرير طبيعي وحرير الفسكوز",
  jute: "جوت وقنب عضوي",
  cotton: "قطن خالص",
  viscose: "حرير الخيزران والفسكوز",
  polypropylene: "ألياف عملية مقاومة",
};

export const COLLECTION_TRANSLATIONS_AR: Record<string, { name: string; metaTitle?: string; metaDescription?: string }> = {
  "shaggy-collections": {
    name: "سجاد شاجي كثيف الوبر",
    metaTitle: "سجاد شاجي فاخر | وبر كثيف وراحة فائقة | نوتيك راجز Knotiq Rugs",
    metaDescription:
      "تشكيلة سجاد الشاجي الفاخر بوبر كثيف وناعم يمنح غرف النوم والمجالس دفئاً استثنائياً. صوف نيوزيلندي خالص وشحن دولي مؤمن.",
  },
  "abstract-collection": {
    name: "مجموعة التجريد المعماري",
    metaTitle: "سجاد تجريدي حديث | فن معاصر للأرضيات | نوتيك راجز Knotiq Rugs",
    metaDescription:
      "سجاد تجريدي مستوحى من الفن المعماري المعاصر، محاك يدوياً بنسب عقد دقيقة وتدرجات لونية ساحرة للمساحات العصرية الراقية.",
  },
  "geometric-collections": {
    name: "المجموعة الهندسية",
    metaTitle: "سجاد بنقوش هندسية | خطوط معمارية دقيقة | نوتيك راجز Knotiq Rugs",
    metaDescription:
      "تناغم الخطوط والأشكال الهندسية المحاكة يدوياً لتنسيق الصالونات والمكاتب التنفيذية بأناقة هندسية لا تتقادم.",
  },
  "vintage-collections": {
    name: "المجموعة التراثية والكلاسيكية",
    metaTitle: "سجاد تراثي وأنتيك | أصالة الشرق وفخامة بهادوهي | نوتيك راجز Knotiq Rugs",
    metaDescription:
      "نقوش كلاسيكية وتعتيق فني يحاكي روائع السجاد العتيق. منسوج يدوياً بصوف فاخر وأصباغ نباتية طبيعية تدوم لأجيال.",
  },
};

/**
 * Returns authentic Arabic category details if available, otherwise graceful fallback.
 */
export function getLocalizedCategory(slug: string, locale: string = "en"): LocalizedCategoryInfo | null {
  if (locale !== "ar") return null;
  const cleanSlug = slug.toLowerCase().trim();
  return CATEGORY_TRANSLATIONS_AR[cleanSlug] || null;
}

/**
 * Returns authentic Arabic collection details if available.
 */
export function getLocalizedCollection(slug: string, locale: string = "en") {
  if (locale !== "ar") return null;
  const cleanSlug = slug.toLowerCase().trim();
  return COLLECTION_TRANSLATIONS_AR[cleanSlug] || null;
}

/**
 * Returns authentic Arabic fiber name if available.
 */
export function getLocalizedFiber(fiber: string, locale: string = "en"): string {
  if (locale !== "ar") return fiber;
  const key = fiber.toLowerCase().trim();
  return FIBER_TRANSLATIONS_AR[key] || fiber;
}
