import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/seo";

/**
 * /llms.txt route handler
 *
 * NOTE & DISCLAIMER:
 * llms.txt is an emerging, community-proposed convention for AI agents and LLM crawlers
 * to quickly discover structured, plain-text context about an organization.
 * As of 2026, THERE IS NO CONFIRMED DIRECT RANKING OR INDEXING BENEFIT from Google,
 * Bing, or other major search engines for hosting an llms.txt file. It serves purely
 * as an optional, structured contextual resource for language model retrieval systems.
 */
export async function GET() {
  const content = `# Knotiq Rugs

> Handcrafted luxury wool, silk, and heritage rugs woven by master Indian artisans.

## Overview
Knotiq is an Indian luxury rug atelier and manufacturer catering to discerning homeowners, interior designers, architects, and hospitality trade partners globally. Every rug is hand-knotted, hand-tufted, or hand-woven using pure New Zealand wool, highland Tibetan wool, or mulberry silk.

## Editorial & Guides
- [Knotiq Journal & Guides](${SITE_URL}/blog): In-depth articles on knot counts (KPSI), pile heights, wool sourcing, sizing guides, and rug placement.
- [Craftsmanship & Weaving](${SITE_URL}/craftsmanship): Explaining the hand-knotting tradition, Persian vs. Tibetan knots, and finishing steps.
- [Rug Care & Preservation](${SITE_URL}/care-guide): Stain removal protocol, rotation schedules, and professional cleaning advice.

## Storefront & Collections
- [All Collections](${SITE_URL}/collections): Curated artisan rug collections.
- [Custom & Bespoke Commissions](${SITE_URL}/customize-inquiry): Custom dimensions, custom dyed palettes, and custom motifs.
- [Trade Program](${SITE_URL}/trade): Exclusive wholesale pricing, sample swatches, and tear sheets for interior design professionals.
- [About Knotiq](${SITE_URL}/about): Our heritage, ethical artisan commitments, and sourcing standards.

## Feeds
- [RSS Feed](${SITE_URL}/blog/rss.xml)
- [Atom Feed](${SITE_URL}/blog/atom.xml)
- [JSON Feed](${SITE_URL}/blog/feed.json)
`;

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
