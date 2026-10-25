export interface TocEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * Server-side / isomorphic helper: extracts H2/H3 from sanitised HTML and injects anchor IDs.
 */
export function addHeadingAnchors(html: string): { html: string; headings: TocEntry[] } {
  const headings: TocEntry[] = [];
  const usedIds = new Set<string>();

  const processed = html.replace(/<(h[23])[^>]*>(.*?)<\/h[23]>/gis, (match, tag, inner) => {
    const level = parseInt(tag[1]) as 2 | 3;
    const text = inner.replace(/<[^>]+>/g, "").trim();
    if (!text) return match;

    let base = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60);

    let id = base;
    let n = 2;
    while (usedIds.has(id)) {
      id = `${base}-${n++}`;
    }
    usedIds.add(id);
    headings.push({ id, text, level });

    return `<${tag} id="${id}">${inner}</${tag}>`;
  });

  return { html: processed, headings };
}
