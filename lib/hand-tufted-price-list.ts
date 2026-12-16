/**
 * Hand-tufted New Zealand wool price list (INR, "PRICE (INR)" column).
 * Single source for the admin "Add Product" size/price prefill.
 * Rows: [shape, width cm, length cm, price INR]. Square rugs are Rectangle shape.
 */
const ROWS: [string, number, number, number][] = [
  // Rectangle
  ["Rectangle", 60, 90, 12655],
  ["Rectangle", 90, 150, 36087],
  ["Rectangle", 120, 180, 54412],
  ["Rectangle", 150, 210, 76755],
  ["Rectangle", 150, 240, 86922],
  ["Rectangle", 180, 270, 115294],
  ["Rectangle", 210, 270, 133499],
  ["Rectangle", 210, 300, 147685],
  ["Rectangle", 210, 330, 161871],
  ["Rectangle", 240, 300, 167899],
  ["Rectangle", 240, 330, 184095],
  ["Rectangle", 270, 330, 206318],
  ["Rectangle", 270, 360, 224523],
  ["Rectangle", 270, 390, 242728],
  ["Rectangle", 300, 360, 248757],
  ["Rectangle", 300, 420, 289185],
  // Square
  ["Rectangle", 120, 120, 38097],
  ["Rectangle", 150, 150, 56421],
  ["Rectangle", 180, 180, 78765],
  ["Rectangle", 210, 210, 105127],
  ["Rectangle", 240, 240, 135508],
  ["Rectangle", 270, 270, 169909],
  ["Rectangle", 300, 300, 208328],
  ["Rectangle", 330, 330, 250766],
  ["Rectangle", 360, 360, 297223],
  // Round (diameter, same price as the square of that size)
  ["Round", 120, 120, 38097],
  ["Round", 150, 150, 56421],
  ["Round", 180, 180, 78765],
  ["Round", 210, 210, 105127],
  ["Round", 240, 240, 135508],
  ["Round", 270, 270, 169909],
  ["Round", 300, 300, 208328],
  ["Round", 330, 330, 250766],
  ["Round", 360, 360, 297223],
  // Runner
  ["Runner", 75, 180, 35189],
  ["Runner", 75, 240, 45158],
  ["Runner", 75, 300, 55127],
  ["Runner", 75, 360, 65096],
  ["Runner", 75, 420, 75065],
  ["Runner", 75, 480, 85034],
  ["Runner", 90, 180, 41088],
  ["Runner", 90, 240, 53004],
  ["Runner", 90, 300, 64919],
  ["Runner", 90, 360, 76835],
  ["Runner", 90, 420, 88751],
  ["Runner", 90, 480, 100666],
];

const ft = (cm: number) => String(Math.round((cm / 30) * 100) / 100);

/** Same size text style the form already uses ("5 × 8 ft (150 × 240 cm)"), which the size parsers understand. */
export const HAND_TUFTED_PRICE_LIST = ROWS.map(([shape, w, l, price]) => ({
  shape,
  size: `${ft(w)} × ${ft(l)} ft (${w} × ${l} cm)`,
  price,
}));

export const isHandTufted = (construction?: string | null) => /tuft/i.test(construction || "");
