export interface FaqItem {
  id: string;
  slug: string;
  question: string;
  answer: string;
  category: "ordering" | "craft" | "care" | "trade";
}

export const FAQ_DATA: FaqItem[] = [
  {
    id: "order-placement",
    slug: "how-do-i-place-an-order",
    category: "ordering",
    question: "How do I place an inquiry or commission an artisan rug?",
    answer:
      "Because every Knotiq piece is an authentic handcrafted work, our catalog operates on a bespoke Price on Request basis. You can add rugs to your Quote List directly from our catalog or PDP, or submit your dimensions and references via our Atelier Customizer. Our dedicated concierge team prepares strike-off proposals, thread counts, and commercial quotation within 24 to 48 hours.",
  },
  {
    id: "custom-capabilities",
    slug: "custom-sizes-colours-designs",
    category: "ordering",
    question: "Do you offer custom sizes, colours, and bespoke architectural shapes?",
    answer:
      "Yes. Bespoke fabrication is our core atelier expertise. We craft custom dimensions up to 22 feet (6.7 meters) seamless width, custom organic/curved contours, and colorway lab-dips matched precisely to ARS, Pantone TCX, or physical designer fabric swatches. We provide digital CAD blueprints and physical yarn pompom strike-offs prior to loom warping.",
  },
  {
    id: "production-lead-times",
    slug: "production-and-shipping-timelines",
    category: "ordering",
    question: "How long does production and international freight take?",
    answer:
      "Production timeline depends on construction density. Hand-tufted architectural rugs typically complete in 3 to 5 weeks. Hand-loom and flat-weave pieces require 4 to 6 weeks. Master hand-knotted heirlooms (60–200+ KPSI) require 8 to 14 weeks depending on knot count and square footage. All orders ship with insured door-to-door express air delivery (5–7 business days) with full tracking and customs clearance.",
  },
  {
    id: "craft-types",
    slug: "weaving-crafts-manufactured",
    category: "craft",
    question: "What distinct weaving crafts do you manufacture in Bhadohi?",
    answer:
      "We strictly produce five authentic handmade traditions: 1) Hand-Knotted vertical loom weaves for heirloom longevity; 2) Hand-Tufted dense architectural piles; 3) Hand-Loom textured pit-loom weaves; 4) Reversible Flat-Weaves (Dhurries) with zero pile for high-traffic contract areas; and 5) Hand-Hooked loop-pile relief rugs. We do not manufacture machine-printed or synthetic power loom floorcoverings.",
  },
  {
    id: "materials-selection",
    slug: "fiber-and-material-standards",
    category: "craft",
    question: "What fibers and materials are used in Knotiq carpets?",
    answer:
      "We source 100% long-staple New Zealand virgin wool, pure mulberry filament silk, high-luster botanical bamboo silk, natural Belgian flax linen, and organic raw jute. For outdoor or high-moisture hospitality verandas, we weave durable eco-recycled PET fibers. All dyestuffs are certified azo-free and heavy-metal compliant.",
  },
  {
    id: "sample-swatches",
    slug: "sample-swatches-and-strike-offs",
    category: "ordering",
    question: "Can I review physical material samples before placing a full commission?",
    answer:
      "Yes. We offer refundable 12×12 inch (30×30 cm) material and construction sample swatches for $25 USD, with worldwide DHL express dispatch. The sample fee is credited 100% against your subsequent rug commission. For registered trade professionals, we offer curated finish sample boxes.",
  },
  {
    id: "care-and-shedding",
    slug: "rug-care-and-initial-shedding",
    category: "care",
    question: "How do I maintain my handmade rug, and is initial shedding normal?",
    answer:
      "Regular vacuuming with suction only (disengage rotating beater bars) is recommended. New wool rugs naturally shed minor excess surface fibers for the first 4 to 8 weeks as virgin staple fibers settle; this does not compromise carpet density. For spills, blot immediately with an un-dyed absorbent towel—never scrub. Refer to our interactive Care Guide for per-construction maintenance protocols.",
  },
  {
    id: "trade-and-wholesale",
    slug: "trade-and-designer-pricing",
    category: "trade",
    question: "Do you offer trade discounts for interior designers and hospitality specifiers?",
    answer:
      "Yes. Our Trade Program provides verified interior designers, architectural studios, and hospitality procurement directors with tiered trade pricing, dedicated project managers, expedited sampling, custom CAD rendering, and consolidated container logistics. Applications are verified within 24 to 48 hours via /trade/apply.",
  },
  {
    id: "return-policy",
    slug: "returns-and-damage-policy",
    category: "ordering",
    question: "What is your policy regarding returns and transit damage?",
    answer:
      "Because custom and bespoke commissions are woven to individual architectural dimensions and colorways, bespoke orders are non-refundable once production commences. However, all shipments are comprehensively insured against transit damage. If any item arrives damaged or deviates from your approved strike-off CAD, report it to our concierge within 7 days of delivery with photos for prompt atelier resolution or remake.",
  },
  {
    id: "international-shipping",
    slug: "international-destinations-and-duties",
    category: "ordering",
    question: "Which countries do you ship to, and how are import duties handled?",
    answer:
      "We ship to over 45 countries across North America, Europe, the GCC, and Asia-Pacific. We offer standard DDP (Delivered Duty Paid) service upon request for seamless delivery where all customs tariffs and brokerage fees are handled in advance, eliminating surprise customs holds.",
  },
];
