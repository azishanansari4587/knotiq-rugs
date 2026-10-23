function getLuminance(r: number, g: number, b: number) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function hexToRgb(hex: string): [number, number, number] {
  hex = hex.replace("#", "");
  if (hex.length === 3) {
    hex = hex.split("").map((c) => c + c).join("");
  }
  const num = parseInt(hex, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function contrast(rgb1: [number, number, number], rgb2: [number, number, number]) {
  const l1 = getLuminance(...rgb1);
  const l2 = getLuminance(...rgb2);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return Number(ratio.toFixed(2));
}

const pairs: { name: string; fg: string; bg: string; target: "body" | "large" }[] = [
  // Core UI pairs
  { name: "stone-500 on white", fg: "#78716c", bg: "#ffffff", target: "body" },
  { name: "stone-400 on white", fg: "#a8a29e", bg: "#ffffff", target: "body" },
  { name: "stone-400 on stone-50", fg: "#a8a29e", bg: "#fafaf9", target: "body" },
  { name: "stone-400 on stone-100", fg: "#a8a29e", bg: "#f5f5f4", target: "body" },
  { name: "stone-500 on stone-50", fg: "#78716c", bg: "#fafaf9", target: "body" },
  { name: "amber-500 on white", fg: "#f59e0b", bg: "#ffffff", target: "body" },
  { name: "amber-600 on white", fg: "#d97706", bg: "#ffffff", target: "body" },
  { name: "amber-700 on white", fg: "#b45309", bg: "#ffffff", target: "body" },
  { name: "amber-700 on stone-50", fg: "#b45309", bg: "#fafaf9", target: "body" },
  { name: "amber-200 on black/80 (#222)", fg: "#fde68a", bg: "#222222", target: "body" },
  { name: "amber-300 on #0b0a09", fg: "#fcd34d", bg: "#0b0a09", target: "large" },
  { name: "stone-400 on #0b0a09", fg: "#a8a29e", bg: "#0b0a09", target: "body" },
  { name: "stone-300 on #0b0a09", fg: "#d6d3d1", bg: "#0b0a09", target: "body" },
  { name: "stone-400 on #1a1a1a (Footer)", fg: "#a8a29e", bg: "#1a1a1a", target: "body" },
  { name: "stone-500 on #1a1a1a (Footer)", fg: "#78716c", bg: "#1a1a1a", target: "body" },
  { name: "stone-300 on #1a1a1a (Footer)", fg: "#d6d3d1", bg: "#1a1a1a", target: "body" },
  { name: "red-400 on #1a1a1a (Footer Sale link)", fg: "#f87171", bg: "#1a1a1a", target: "body" },
  { name: "amber-300 on #1a1a1a (Footer Trade link)", fg: "#fcd34d", bg: "#1a1a1a", target: "body" },
  { name: "#b8860b on white", fg: "#b8860b", bg: "#ffffff", target: "body" },
  { name: "#8a5a2b on white", fg: "#8a5a2b", bg: "#ffffff", target: "body" },
  { name: "#8a5a2b on stone-50 (#fafaf9)", fg: "#8a5a2b", bg: "#fafaf9", target: "body" },
  { name: "stone-900 on white", fg: "#1c1917", bg: "#ffffff", target: "body" },
  { name: "stone-700 on white", fg: "#44403c", bg: "#ffffff", target: "body" },
  { name: "stone-600 on white", fg: "#57534e", bg: "#ffffff", target: "body" },
];

console.log("| Text / Foreground | Background | Contrast Ratio | WCAG AA Body (4.5:1) | WCAG AA Large (3:1) |");
console.log("|---|---|---|---|---|");

for (const p of pairs) {
  const r = contrast(hexToRgb(p.fg), hexToRgb(p.bg));
  const passBody = r >= 4.5 ? "PASS" : "FAIL";
  const passLarge = r >= 3.0 ? "PASS" : "FAIL";
  console.log(`| ${p.name} | ${p.bg} | ${r}:1 | ${passBody} | ${passLarge} |`);
}
