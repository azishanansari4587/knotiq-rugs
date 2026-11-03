/**
 * Knotiq Rugs — Single Source of Truth for Weaving Crafts & Constructions
 * 
 * STRICT ARCHITECTURAL RULE:
 * Knotiq strictly produces authentic handmade rug constructions.
 * Machine-made, power loom, and synthetic mass-printed floorcoverings
 * are 100% excluded.
 * 
 * Any metric or construction not confirmed by the business owner
 * is marked with [TODO_CONFIRM: <requirement>].
 */

export interface RugConstruction {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  shortDescription: string;
  fullDescription: string;
  leadTime: string;
  kpsiEstimate?: string;
  trafficSuitability: string;
  isHandmade: true;
}

/**
 * 5 Confirmed Authentic Handcrafted Traditions
 * [TODO_CONFIRM: finalized construction list with business owner]
 */
export const CONFIRMED_CONSTRUCTIONS: RugConstruction[] = [
  {
    id: "hand-knotted",
    name: "Hand-Knotted",
    slug: "hand-knotted-rugs",
    subtitle: "Heirloom Standard",
    shortDescription: "Every individual knot tied by hand on vertical timber looms.",
    fullDescription: "Master weavers tie individual knots across vertical cotton warps on upright looms. Only genuine hand-knotted rugs possess measurable knot density [TODO_CONFIRM: KPSI range per construction], creating an investment-grade heirloom that endures for generations.",
    leadTime: "8 to 14 weeks",
    kpsiEstimate: "[TODO_CONFIRM: KPSI range per construction]",
    trafficSuitability: "High to Heirloom",
    isHandmade: true,
  },
  {
    id: "hand-tufted",
    name: "Hand-Tufted",
    slug: "hand-tufted-rugs",
    subtitle: "Architectural Relief & Texture",
    shortDescription: "Dense, plush pile punched through organic cotton canvas by hand.",
    fullDescription: "Crafted by hand using handheld tufting instruments into stretched primary canvas, secured with natural latex and protective backing cloth. Provides three-dimensional carving, crisp contemporary lines, and luxurious plushness.",
    leadTime: "3 to 5 weeks",
    trafficSuitability: "Medium to High",
    isHandmade: true,
  },
  {
    id: "hand-loom",
    name: "Hand-Loom",
    slug: "hand-loom-rugs",
    subtitle: "Quiet Textural Sophistication",
    shortDescription: "Woven on traditional pit and shuttle looms by hand.",
    fullDescription: "Woven on traditional pit looms using hand-thrown shuttles. Characterized by subtle striated loops, tip-sheared textures, and serene natural tonalities.",
    leadTime: "4 to 6 weeks",
    trafficSuitability: "Medium to High",
    isHandmade: true,
  },
  {
    id: "flat-weave",
    name: "Flat-Weave (Dhurrie)",
    slug: "flat-weave-rugs",
    subtitle: "Reversible Geometric Minimalism",
    shortDescription: "Pile-free, reversible, and lightweight hand-interlaced warp and weft.",
    fullDescription: "Hand-interlaced warp and weft with zero pile height. Completely reversible, durable, and naturally suited for high-traffic galleries, corridors, and dining spaces.",
    leadTime: "4 to 6 weeks",
    trafficSuitability: "High Traffic",
    isHandmade: true,
  },
  {
    id: "hand-hooked",
    name: "Hand-Hooked",
    slug: "hand-hooked-rugs",
    subtitle: "Tactile Pebble Texture",
    shortDescription: "Uncut yarn loops hooked meticulously through a woven foundation.",
    fullDescription: "Yarn loops pulled by hand through a foundation weave without cutting. Creates a dense pebble-loop texture with excellent crush resistance and tactile warmth.",
    leadTime: "4 to 6 weeks",
    trafficSuitability: "Medium Traffic",
    isHandmade: true,
  },
];

export const TOTAL_CONSTRUCTIONS_COUNT = CONFIRMED_CONSTRUCTIONS.length;

export function getConstructionById(id: string): RugConstruction | undefined {
  return CONFIRMED_CONSTRUCTIONS.find((c) => c.id === id);
}

export function isValidConstruction(nameOrId: string): boolean {
  const norm = nameOrId.toLowerCase().trim();
  return CONFIRMED_CONSTRUCTIONS.some(
    (c) => c.id === norm || c.name.toLowerCase() === norm || c.slug === norm
  );
}
