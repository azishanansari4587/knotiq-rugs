export interface ConstructionCare {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  vacuumFrequency: string;
  vacuumInstructions: string;
  cleaningMethod: string;
  sheddingNotice: string;
  rotationSchedule: string;
  sunlightPrecaution: string;
  dos: string[];
  donts: string[];
}

export const CONSTRUCTION_CARE_DATA: Record<string, ConstructionCare> = {
  "hand-knotted": {
    id: "hand-knotted",
    name: "Hand-Knotted",
    subtitle: "Generational Heirloom (Pure Wool & Silk)",
    description:
      "Hand-knotted rugs represent the pinnacle of textile longevity. With knots tied individually around the warp threads, these rugs naturally resist flattening and can endure for decades when properly maintained.",
    vacuumFrequency: "Once weekly on low suction",
    vacuumInstructions:
      "Use cylinder suction without a rotating beater bar. Vacuum in the natural direction of the pile (stroke the rug with your hand; the smooth direction is the pile nap). Avoid vacuuming the hand-tied fringes directly to prevent unraveling.",
    cleaningMethod: "Professional cold-water immersion wash every 3–5 years by an Oriental rug specialist.",
    sheddingNotice: "Minimal shedding. Minor loose fibers settle after the first 3–4 weeks of light vacuuming.",
    rotationSchedule: "Rotate 180° every 6 to 12 months for balanced traffic and atmospheric wear.",
    sunlightPrecaution: "Rotate regularly or use UV-filtered window glaze to protect natural Swiss-formulated vegetable and chrome dyes.",
    dos: [
      "Use a dense natural rubber or felt rug pad to cushion the foundation.",
      "Blot spills immediately with a clean, un-dyed cotton towel.",
      "Comb fringes gently with a wide-tooth wooden comb.",
      "Attend to liquid spills from the outer edge toward the center to avoid spreading.",
    ],
    donts: [
      "Never use rotary beater bars or upright heavy vacuum heads on fringes.",
      "Never scrub stains aggressively; scrubbing fractures wool lanolin fibers.",
      "Never soak in hot water or apply chemical solvent bleaches.",
      "Never machine wash or steam clean.",
    ],
  },

  "hand-tufted": {
    id: "hand-tufted",
    name: "Hand-Tufted",
    subtitle: "Dense Textural Luxury (New Zealand Wool)",
    description:
      "Hand-tufted carpets are crafted by punching wool yarns through a primary canvas backed with natural latex and a protective scrim cloth. They offer plush underfoot comfort and rich architectural depth.",
    vacuumFrequency: "Twice weekly during the first 6 weeks; weekly thereafter",
    vacuumInstructions:
      "Use a high-filtration vacuum on medium-to-low suction without harsh beater bars. Initial wool fluff is normal as short loose yarn ends work their way out.",
    cleaningMethod: "Specialist spot extraction or professional dry-extraction cleaning. Never saturate.",
    sheddingNotice:
      "High initial shedding is characteristic of premium spun wool tufts. Shedding subsides significantly after 4–8 weeks of routine low-suction vacuuming.",
    rotationSchedule: "Rotate 180° every 6 months to distribute foot traffic evenly across furniture layouts.",
    sunlightPrecaution: "Protect from continuous harsh solar exposure to keep the backing latex supple and resilient.",
    dos: [
      "Clip any sprouting yarn tufts level with the pile using sharp fabric shears (never pull them).",
      "Always use a premium rug underlay to protect the secondary latex backing.",
      "Blot water spills promptly to protect backing integrity.",
      "Keep in dry, well-ventilated living areas.",
    ],
    donts: [
      "Never pull loose yarn loops or sprouts; always shear them flush.",
      "Never thoroughly saturate with water, as excess moisture degrades the latex binder.",
      "Avoid damp basement placement or outdoor humidity.",
      "Do not use hot steam extractors.",
    ],
  },

  "flat-weave": {
    id: "flat-weave",
    name: "Flat-Weave",
    subtitle: "Reversible Dhurries & Kilims",
    description:
      "Flat-weave rugs are woven by interlocking warp and weft threads without a pile backing. Reversible, breathable, and resilient, they are ideal for dining areas, sunrooms, and high-traffic corridors.",
    vacuumFrequency: "Once to twice weekly",
    vacuumInstructions:
      "Vacuum both sides of the rug using flat floor nozzle attachments without rotating brushes. Shake gently outdoors on clear dry days to dislodge ambient dust.",
    cleaningMethod: "Hand spot-clean with lukewarm water and mild wool detergent. Flat-dry in natural shade.",
    sheddingNotice: "Negligible to zero shedding due to the tightly interlaced flat-weft construction.",
    rotationSchedule: "Flip the entire rug over every 3–6 months to utilize both reversible faces evenly.",
    sunlightPrecaution: "Moderate sunlight resistance; flip regularly to keep color saturation uniform on both sides.",
    dos: [
      "Flip the rug over periodically to double its lifespan.",
      "Always anchor with a dual-surface non-slip grip pad.",
      "Take outside for gentle shaking to remove deep dust particles.",
      "Blot grease or food drops promptly with diluted natural soap.",
    ],
    donts: [
      "Never drag heavy sharp-cornered furniture across the weave without protective cups.",
      "Avoid machine laundering which can warp warp tension.",
      "Do not hang soaking wet from a single point; dry flat over a horizontal frame.",
      "Never use bleach or enzymatic spot sprays.",
    ],
  },

  "hand-loom": {
    id: "hand-loom",
    name: "Hand-Loom & Shaggy",
    subtitle: "Linear Loop, Tip-Sheared & Textured Weaves",
    description:
      "Hand-loom rugs feature subtle ribbed rows, loops, and tip-sheared surface textures woven on traditional shuttle looms. Their serene tactile character makes them a favorite for minimalist and Scandinavian interiors.",
    vacuumFrequency: "Once weekly with gentle suction",
    vacuumInstructions:
      "Set vacuum to high-pile/bare-floor setting. Glide gently along the direction of the ribs. Never use rotating brush heads that can snag micro-loops.",
    cleaningMethod: "Professional low-moisture cleaning by an experienced rug care studio.",
    sheddingNotice: "Moderate shedding during first few weeks for cut-pile styles; low shedding on loop styles.",
    rotationSchedule: "Rotate 180° every 6 months to balance natural directional light and walking paths.",
    sunlightPrecaution: "Avoid prolonged direct sun on undyed natural wools to prevent ambering.",
    dos: [
      "Tuck any pulled loops back into the base with a blunt crochet hook or shear flush.",
      "Use furniture coasters under heavy point loads to prevent crushing loop channels.",
      "Blot stains immediately with clean white absorbent paper or cloth.",
      "Maintain a consistent non-slip rug pad.",
    ],
    donts: [
      "Never use robot vacuums with aggressive underside beaters.",
      "Never pull snagged loops out of the weave.",
      "Do not scrub across the grain of the ribs.",
      "Avoid damp footwear on natural fiber hand-loom carpets.",
    ],
  },

  "silk-blends": {
    id: "silk-blends",
    name: "Silk & Botanical Silk",
    subtitle: "Mulberry Silk, Bamboo Viscose & Wool Blends",
    description:
      "Rugs infused with mulberry silk or botanical bamboo viscose reflect light with a luminous pearlescent sheen. These noble fibers require mindful, refined care to preserve their silken luster and tactile delicacy.",
    vacuumFrequency: "Once weekly on lowest suction setting",
    vacuumInstructions:
      "Use an upholstery or suction-only wand attachment without bristles. Always stroke in the direction of the pile to maintain the silken luster and nap alignment.",
    cleaningMethod: "Strictly professional eco-friendly dry cleaning. Zero liquid immersion.",
    sheddingNotice: "Minimal shedding on hand-knotted silk; light initial shedding on viscose-blended piles.",
    rotationSchedule: "Rotate 180° twice yearly to distribute walking paths and ambient light reflections.",
    sunlightPrecaution: "Do not place in direct, unfiltered afternoon sun; UV rays degrade viscose sheen and silk protein.",
    dos: [
      "Blot liquid accidents instantly with a dry microfibre towel without applying heavy pressure.",
      "Reserve for formal salons, master bedrooms, and low-moisture living spaces.",
      "Brush the pile lightly with a soft-bristled velvet brush in the direction of the nap.",
      "Consult professional silk rug specialists for any persistent spot.",
    ],
    donts: [
      "NEVER apply water or liquid spot removers to viscose/botanical silk; water alters the fiber refraction and causes pile watermarking.",
      "Never rub or scrub the delicate silk surface.",
      "Do not place near entryways, dining spills, or pet transit corridors.",
      "Never use acidic or alkaline chemical spot treatments.",
    ],
  },
};

export const STAIN_SOS_GUIDE = [
  {
    stain: "Red Wine, Coffee & Tea",
    color: "#B4372C",
    step1: "Blot immediately with a clean, white, dry absorbent towel. Do not rub or press down into the foundation.",
    step2: "Mix 1 cup of cold water with 1 teaspoon of mild wool-safe detergent and 1 teaspoon of distilled white vinegar.",
    step3: "Dab gently from the outside edge inward with a damp cloth. Blot dry with a dry towel.",
    warning: "For pure silk or bamboo viscose, do not apply liquid; call an oriental rug professional immediately.",
  },
  {
    stain: "Oils, Butter & Cosmetics",
    color: "#B57F0C",
    step1: "Gently scrape excess solids using a dull butter knife or spoon edge. Avoid pushing grease deeper.",
    step2: "Sprinkle baking soda or cornstarch generously over the spot and allow to sit for 30 minutes to absorb oils.",
    step3: "Vacuum up powder using suction-only nozzle. If faint trace remains, dab with a drop of mild wool shampoo and cold water.",
    warning: "Never use harsh petroleum-based dry-cleaning solvents at home.",
  },
  {
    stain: "Pet Accidents & Odors",
    color: "#855A15",
    step1: "Blot liquid moisture immediately until towel comes back dry.",
    step2: "Apply a 50/50 mixture of distilled white vinegar and cold water to neutralize uric acid and enzymes.",
    step3: "Blot thoroughly. Place clean dry towels under and over the spot with a book weight to draw up remaining moisture.",
    warning: "Never use ammonia-based cleaners; pet scents in ammonia encourage re-marking.",
  },
  {
    stain: "Mud & Garden Dirt",
    color: "#5F574D",
    step1: "CRITICAL: Let the mud dry completely. Wiping wet mud permanently grinds soil into wool cuticles.",
    step2: "Once thoroughly dry, crumble loose soil with fingers and vacuum up with high-suction wand.",
    step3: "If faint soil mark remains, sponge lightly with cold water and mild neutral wool soap. Blot dry.",
    warning: "Never scrub wet mud.",
  },
  {
    stain: "Candle Wax & Gum",
    color: "#1B2A41",
    step1: "Place an ice cube sealed in a plastic zip bag over the wax or gum until completely frozen and brittle.",
    step2: "Gently crack and crumble the hardened wax with a blunt tool and lift away fragments.",
    step3: "If residue remains, place a clean brown paper bag over the spot and warm briefly with a low iron to absorb wax into paper.",
    warning: "Do not let the iron directly touch rug fibers.",
  },
];
