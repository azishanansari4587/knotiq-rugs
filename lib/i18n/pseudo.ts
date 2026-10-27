/**
 * Knotiq Rugs - Pseudo-Localization Engine (en-XA)
 * Generates test strings with extended length and accented glyphs
 * to visually detect unlocalized strings, text truncation, and layout breaks.
 */

const CHAR_MAP: Record<string, string> = {
  a: "á",
  b: "ḅ",
  c: "ç",
  d: "đ",
  e: "ê",
  f: "ƒ",
  g: "ğ",
  h: "ĥ",
  i: "í",
  j: "ĵ",
  k: "ķ",
  l: "ł",
  m: "ɱ",
  n: "ñ",
  o: "ô",
  p: "þ",
  q: "ǫ",
  r: "ř",
  s: "ş",
  t: "ţ",
  u: "ũ",
  v: "ṽ",
  w: "ŵ",
  x: "ẋ",
  y: "ý",
  z: "ž",
  A: "Á",
  B: "Ḅ",
  C: "Ç",
  D: "Đ",
  E: "Ê",
  F: "Ƒ",
  G: "Ğ",
  H: "Ĥ",
  I: "Í",
  J: "Ĵ",
  K: "Ķ",
  L: "Ł",
  M: "Ṃ",
  N: "Ñ",
  O: "Ô",
  P: "Þ",
  Q: "Ǫ",
  R: "Ř",
  S: "Ş",
  T: "Ţ",
  U: "Ũ",
  V: "Ṽ",
  W: "Ŵ",
  X: "Ẋ",
  Y: "Ý",
  Z: "Ž",
};

/**
 * Transforms an English text string into a pseudo-localized string.
 * Preserves variable placeholders like {name} and HTML-like tags.
 */
export function pseudoLocalize(text: string): string {
  if (!text || typeof text !== "string") return text;

  // Split by variable placeholders like {param} or <tag> so they are untouched
  const parts = text.split(/(\{[\w.]+\}|<[^>]+>)/g);

  const transformed = parts
    .map((part) => {
      if (part.startsWith("{") && part.endsWith("}")) return part;
      if (part.startsWith("<") && part.endsWith(">")) return part;

      let result = "";
      for (const char of part) {
        result += CHAR_MAP[char] || char;
      }
      return result;
    })
    .join("");

  return `[!!! ${transformed} !!!]`;
}

/**
 * Recursively pseudo-localizes an entire dictionary object.
 */
export function pseudoLocalizeDictionary<T>(obj: T): T {
  if (typeof obj === "string") {
    return pseudoLocalize(obj) as unknown as T;
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => pseudoLocalizeDictionary(item)) as unknown as T;
  }
  if (typeof obj === "object" && obj !== null) {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(obj)) {
      result[key] = pseudoLocalizeDictionary(val);
    }
    return result as T;
  }
  return obj;
}
