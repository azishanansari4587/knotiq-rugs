import fs from "fs";
import path from "path";

const DIRECTORIES = ["components", "app", "lib"];

const FONT_FAMILIES = new Set<string>();
const FONT_SIZES = new Set<string>();
const FONT_WEIGHTS = new Set<string>();
const LINE_HEIGHTS = new Set<string>();
const LETTER_SPACINGS = new Set<string>();

const COLORS_HEX = new Set<string>();
const TAILWIND_COLORS = new Set<string>();

const SPACING_CLASSES = new Set<string>();
const BORDER_RADII = new Set<string>();
const SHADOWS = new Set<string>();
const Z_INDEXES = new Set<string>();

function scanFile(filePath: string) {
  const content = fs.readFileSync(filePath, "utf-8");

  // Regexes
  // font family
  const ffMatches = content.match(/font-(serif|sans|mono|playfair|geist[a-z-]*)/g) || [];
  ffMatches.forEach((m) => FONT_FAMILIES.add(m));

  // font size
  const fsMatches = content.match(/text-(xs|sm|base|lg|xl|2xl|3xl|4xl|5xl|6xl|7xl|8xl|9xl|\[[^\]]+\])/g) || [];
  fsMatches.forEach((m) => {
    // filter out color text like text-stone-900
    if (!m.includes("stone-") && !m.includes("amber-") && !m.includes("white") && !m.includes("black") && !m.includes("red-") && !m.includes("emerald-") && !m.includes("current") && !m.includes("transparent")) {
      FONT_SIZES.add(m);
    }
  });

  // font weights
  const fwMatches = content.match(/font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black|\[[^\]]+\])/g) || [];
  fwMatches.forEach((m) => FONT_WEIGHTS.add(m));

  // line heights
  const lhMatches = content.match(/leading-(none|tight|snug|normal|relaxed|loose|\[[^\]]+\])/g) || [];
  lhMatches.forEach((m) => LINE_HEIGHTS.add(m));

  // letter spacing
  const lsMatches = content.match(/tracking-(tighter|tight|normal|wide|wider|widest|\[[^\]]+\])/g) || [];
  lsMatches.forEach((m) => LETTER_SPACINGS.add(m));

  // hex colors
  const hexMatches = content.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  hexMatches.forEach((m) => COLORS_HEX.add(m.toLowerCase()));

  // tailwind colors
  const twColorMatches = content.match(/(?:text|bg|border|ring|fill|from|to|via)-(?:stone|amber|zinc|gray|slate|neutral|red|emerald|blue|yellow|orange)-[0-9]{2,3}(?:\/[0-9]+)?/g) || [];
  twColorMatches.forEach((m) => TAILWIND_COLORS.add(m));

  // border radii
  const rMatches = content.match(/rounded-(none|xs|sm|md|lg|xl|2xl|3xl|full|\[[^\]]+\])/g) || [];
  rMatches.forEach((m) => BORDER_RADII.add(m));

  // shadows
  const sMatches = content.match(/shadow-(2xs|xs|sm|md|lg|xl|2xl|inner|none|\[[^\]]+\])/g) || [];
  sMatches.forEach((m) => SHADOWS.add(m));

  // z-indexes
  const zMatches = content.match(/z-(0|10|20|30|40|50|\[[^\]]+\])/g) || [];
  zMatches.forEach((m) => Z_INDEXES.add(m));
}

function walkDir(dir: string) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "node_modules" && entry.name !== ".next" && entry.name !== ".git") {
        walkDir(fullPath);
      }
    } else if (entry.isFile() && (entry.name.endsWith(".tsx") || entry.name.endsWith(".ts") || entry.name.endsWith(".css"))) {
      scanFile(fullPath);
    }
  }
}

for (const d of DIRECTORIES) {
  if (fs.existsSync(d)) {
    walkDir(d);
  }
}

console.log("=== FONT FAMILIES ===", Array.from(FONT_FAMILIES));
console.log("=== FONT SIZES ===", Array.from(FONT_SIZES));
console.log("=== FONT WEIGHTS ===", Array.from(FONT_WEIGHTS));
console.log("=== LINE HEIGHTS ===", Array.from(LINE_HEIGHTS));
console.log("=== LETTER SPACINGS ===", Array.from(LETTER_SPACINGS));
console.log("=== HEX COLORS ===", Array.from(COLORS_HEX));
console.log("=== BORDER RADII ===", Array.from(BORDER_RADII));
console.log("=== SHADOWS ===", Array.from(SHADOWS));
console.log("=== Z-INDEXES ===", Array.from(Z_INDEXES));
console.log("=== TAILWIND COLOR SAMPLE (TOTAL " + TAILWIND_COLORS.size + ") ===", Array.from(TAILWIND_COLORS).slice(0, 40));
