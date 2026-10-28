/**
 * Category-level SEO Content, FAQs, and Educational Guide mappings.
 * Provides rich internal linking, visible accordion FAQs, and FAQPage JSON-LD schemas.
 */

export interface CategoryFaq {
  question: string;
  answerHtml: string;
  answerPlain: string;
}

export interface CategorySeoContent {
  slug: string;
  name: string;
  faqs: CategoryFaq[];
}

export const CATEGORY_SEO_DATA: Record<string, CategorySeoContent> = {
  "hand-knotted-rugs": {
    slug: "hand-knotted-rugs",
    name: "Hand-Knotted Rugs",
    faqs: [
      {
        question: "What makes hand-knotted rugs heirloom quality?",
        answerHtml:
          "Each knot is individually tied by master artisans onto vertical warp threads on traditional looms. Taking between four to nine months to complete, their dense knot structure (up to 100+ KPSI) allows them to endure for decades across generations without backing failure.",
        answerPlain:
          "Each knot is individually tied by master artisans onto vertical warp threads on traditional looms. Taking between four to nine months to complete, their dense knot structure allows them to endure for decades across generations.",
      },
      {
        question: "How should I clean and maintain a hand-knotted wool rug?",
        answerHtml:
          "Vacuum gently using suction only without a rotating beater bar to protect natural lanolin-rich wool fibers. Blot unexpected spills immediately with lukewarm water and a clean, undyed cloth. Professional washing is recommended every 12 to 18 months.",
        answerPlain:
          "Vacuum gently using suction only without a rotating beater bar to protect natural wool fibers. Blot spills immediately with lukewarm water. Professional washing is recommended every 12 to 18 months.",
      },
      {
        question: "Can I commission a hand-knotted rug in bespoke architectural dimensions?",
        answerHtml:
          "Yes. Our Bhadohi atelier hand-weaves bespoke commissions up to 30 ft (900 cm) in width and length. Architects and interior designers can specify exact millimeter dimensions, custom colorways, and knot densities through our <a href=\"/customize-inquiry\" class=\"underline text-stone-900 font-medium hover:text-[#8a5a2b]\">custom rug inquiry</a> service.",
        answerPlain:
          "Yes. Our Bhadohi atelier hand-weaves bespoke commissions up to 30 ft (900 cm) in width and length. Architects and interior designers can specify exact dimensions and custom colorways through our custom rug inquiry service.",
      },
    ],
  },
  "hand-tufted-rugs": {
    slug: "hand-tufted-rugs",
    name: "Hand-Tufted Rugs",
    faqs: [
      {
        question: "What is the typical lifespan of a hand-tufted wool rug?",
        answerHtml:
          "Crafted with pure New Zealand wool and secured with natural cotton latex backing, Knotiq hand-tufted rugs provide 7 to 12 years of resilient everyday luxury in living rooms, bedrooms, and dining spaces.",
        answerPlain:
          "Crafted with pure New Zealand wool and secured with natural cotton latex backing, Knotiq hand-tufted rugs provide 7 to 12 years of resilient everyday luxury.",
      },
      {
        question: "Do hand-tufted rugs experience shedding?",
        answerHtml:
          "New hand-tufted rugs release minor loose fiber ends during the first few weeks of gentle vacuuming. This is a natural characteristic of premium spun wool and diminishes quickly without affecting the rug's thickness or density.",
        answerPlain:
          "New hand-tufted rugs release minor loose fiber ends during the first few weeks of vacuuming. This is natural for premium wool and diminishes quickly.",
      },
      {
        question: "Can custom organic shapes be made with hand-tufting?",
        answerHtml:
          "Yes. The tufting gun technique allows extraordinary sculptural freedom, including scalloped edges, organic puddle contours, cut-and-loop pile depths, and precise architectural boundaries.",
        answerPlain:
          "Yes. The tufting gun technique allows extraordinary sculptural freedom, including scalloped edges, organic contours, and cut-and-loop pile depths.",
      },
    ],
  },
  "flat-weave-rugs": {
    slug: "flat-weave-rugs",
    name: "Flat-Weave Rugs",
    faqs: [
      {
        question: "Are flat-weave rugs reversible?",
        answerHtml:
          "Yes. Knotiq flat-weave dhurries and kilims are woven without a pile, creating an identical pattern and texture on both sides for double the usable life and easy rotation.",
        answerPlain:
          "Yes. Knotiq flat-weave dhurries and kilims are woven without a pile, creating an identical pattern and texture on both sides for double the usable life.",
      },
      {
        question: "How do flat-weave rugs perform in high-traffic hallways and dining rooms?",
        answerHtml:
          "The tightly interlocked warp and weft fibers resist crushing beneath dining chairs and endure heavy footfall without matting. Their low profile also prevents door-clearing interference in entryways.",
        answerPlain:
          "The tightly interlocked warp and weft fibers resist crushing beneath dining chairs and endure heavy footfall without matting.",
      },
      {
        question: "Do I need a rug pad under a flat-weave rug?",
        answerHtml:
          "We strongly advise placing a natural rubber or felt rug pad underneath all flat-weave carpets to prevent slippage on smooth hardwood, marble, or tile floors while providing subtle underfoot cushioning.",
        answerPlain:
          "We strongly advise placing a natural rubber or felt rug pad underneath all flat-weave carpets to prevent slippage on smooth floors.",
      },
    ],
  },
  "hand-loom-rugs": {
    slug: "hand-loom-rugs",
    name: "Hand-Loom Rugs",
    faqs: [
      {
        question: "What gives hand-loom rugs their distinctive textural appearance?",
        answerHtml:
          "Hand-loom carpets are woven on traditional wooden frame and pit looms using weighted shuttles. This produces a rhythmic, organic ribbing with subtle abrash variations in yarn shading that elevate modern minimalist interiors.",
        answerPlain:
          "Hand-loom carpets are woven on traditional wooden frame and pit looms using weighted shuttles, producing a rhythmic ribbing with subtle abrash variations.",
      },
      {
        question: "What pile styles are available in hand-loom construction?",
        answerHtml:
          "Hand-loom rugs can be woven as dense textured loop piles (bouclé), sheared velvety cut piles (8mm–12mm), or multi-dimensional tip-sheared finishes combining both textures.",
        answerPlain:
          "Hand-loom rugs can be woven as dense textured loop piles, sheared velvety cut piles (8mm–12mm), or multi-dimensional tip-sheared finishes.",
      },
      {
        question: "How do I care for a textured hand-loom rug?",
        answerHtml:
          "Vacuum smoothly across the direction of the ribs without a beater bar. Spills should be blotted immediately. For long-term care and stain removal, consult our comprehensive <a href=\"/care-guide\" class=\"underline text-stone-900 font-medium hover:text-[#8a5a2b]\">rug care guide</a>.",
        answerPlain:
          "Vacuum smoothly across the direction of the ribs without a beater bar. Spills should be blotted immediately with clean lukewarm water.",
      },
    ],
  },
};

const DEFAULT_CATEGORY_FAQS: CategoryFaq[] = [
  {
    question: "Where are Knotiq artisan rugs manufactured?",
    answerHtml:
      "All Knotiq rugs are handcrafted in the historic carpet-weaving belt of Bhadohi and Mirzapur, India, by multi-generational master weavers.",
    answerPlain:
      "All Knotiq rugs are handcrafted in the historic carpet-weaving belt of Bhadohi and Mirzapur, India, by master weavers.",
  },
  {
    question: "How long does international delivery take?",
    answerHtml:
      "In-stock artisan rugs dispatch within 2 business days and arrive within 5 to 7 business days worldwide via insured express transit (DHL/FedEx). Bespoke commissions typically take 6 to 12 weeks depending on weave complexity.",
    answerPlain:
      "In-stock artisan rugs dispatch within 2 business days and arrive within 5 to 7 business days worldwide via insured express transit.",
  },
  {
    question: "What is your return policy on standard catalog sizes?",
    answerHtml:
      "We offer a 7-day doorstep inspection period on standard catalog designs in their original, unsoiled condition. See our full <a href=\"/refund-policy\" class=\"underline text-stone-900 font-medium hover:text-[#8a5a2b]\">return policy</a> for details.",
    answerPlain:
      "We offer a 7-day doorstep inspection period on standard catalog designs in their original, unsoiled condition.",
  },
];

export function getCategoryFaqs(slug?: string | null): CategoryFaq[] {
  if (!slug) return DEFAULT_CATEGORY_FAQS;
  const normalized = slug.toLowerCase().trim();
  return CATEGORY_SEO_DATA[normalized]?.faqs || DEFAULT_CATEGORY_FAQS;
}

