import { SITE_URL } from "@/lib/seo";

export const KNOWN_SOCIAL_PLATFORMS = [
  "reddit",
  "quora",
  "medium",
  "linkedin",
  "pinterest",
  "threads",
  "x",
  "facebook",
  "instagram",
  "newsletter",
] as const;

export type SocialPlatform = (typeof KNOWN_SOCIAL_PLATFORMS)[number];

export interface PostContext {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  content: string;
  author?: string;
  categoryName?: string;
  keyTakeaways?: string[];
  faq?: Array<{ q: string; a: string }>;
}

export function buildUtmUrl(slug: string, platform: string, customMedium?: string): string {
  const defaultMedium =
    ["reddit", "quora"].includes(platform)
      ? "community"
      : platform === "newsletter"
      ? "email"
      : "social";
  const medium = customMedium || defaultMedium;
  return `${SITE_URL}/blog/${slug}?utm_source=${encodeURIComponent(platform)}&utm_medium=${encodeURIComponent(
    medium
  )}&utm_campaign=${encodeURIComponent(slug)}`;
}

function stripHtml(html: string): string {
  return (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * 1. Reddit Draft Generator
 * Honesty & Disclosure First: No fake accounts, clear self-affiliation disclosure, subreddits to review.
 */
export function generateRedditDraft(post: PostContext) {
  const utmUrl = buildUtmUrl(post.slug, "reddit", "community");
  const plainText = stripHtml(post.content);
  const takeaways = post.keyTakeaways?.length
    ? post.keyTakeaways
    : [
        "Focus on knot count (KPSI) alongside raw wool staple length rather than knot count alone.",
        "Hand-carded highland wool retains high lanolin, yielding natural spill resilience without chemical coatings.",
        "Always inspect the loom warp fringe on the reverse side to verify hand-knotted authenticity.",
      ];

  const suggestedSubreddits = [
    { name: "r/InteriorDesign", note: "Strict rules — post text-first educational OC only, no link spam" },
    { name: "r/HomeDecorating", note: "Receptive to design decisions and sizing advice" },
    { name: "r/femalelivingspace", note: "Focus on texture, color harmonies, and cozy living tips" },
    { name: "r/malelivingspace", note: "Appreciates architectural durability, sizing, and investment pieces" },
    { name: "r/centuryhomes", note: "Passionate about traditional craftsmanship, natural fibers, and restoration" },
    { name: "r/textiles", note: "Technical focus: knot density, Persian vs. Tibetan knots, spinning techniques" },
  ];

  const body = `Hey everyone,

I've spent years working alongside traditional handloom carpet weavers in Northern India, and one question that comes up constantly is: "${post.title}".

Here are the most critical insights from our atelier experience that rarely get explained by mass-market retailers:

${takeaways.map((t, i) => `${i + 1}. **${t.split("—")[0].trim()}**: ${t}`).join("\n\n")}

**What to look for when inspecting a piece in person:**
- Flip the rug over: if the pattern on the back matches the front with distinct, slightly imperfect hand-tied knots, it's genuine. If it has a glued canvas backing, it's tufted.
- Pinch the pile: long-staple hand-spun wool bounces back immediately.

Happy to answer any technical questions in the comments about knot density, yarn origins, or stain removal!

---
*Transparency & Rules Disclosure: I run Knotiq Rugs, an Indian artisan handloom rug atelier. Sharing this purely as craftsmanship guidance. Read our full in-depth writeup here if interested: ${utmUrl}*`;

  return {
    platform: "reddit" as const,
    suggestedTitle: `Master Weaver's Breakdown: ${post.title}`,
    body,
    utmUrl,
    suggestedSubreddits,
    checklist: [
      "Read the specific subreddit's sidebar rules on self-promotion / original content before submitting.",
      "Check if links in posts are prohibited (if so, share purely as text and only provide link if requested in comments).",
      "Stay active in the thread to genuinely reply to questions and comments.",
      "Post to only one relevant community — do not cross-post identically across multiple subreddits.",
    ],
  };
}

/**
 * 2. Quora Draft Generator
 * No external link by default (Quora collapses answers with links). Optional last line toggle.
 */
export function generateQuoraDraft(post: PostContext, includeLink = false) {
  const utmUrl = buildUtmUrl(post.slug, "quora", "community");
  const takeaways = post.keyTakeaways?.slice(0, 3) || [];

  const body = `To answer directly: When evaluating ${post.title.toLowerCase()}, the three most defining quality indicators are **fiber staple length**, **knot density (KPSI)**, and **weave foundation integrity**.

Here is how experienced weavers assess this:

1. **Fiber Provenance Matters More Than Density Alone:**
A rug woven with 150 KPSI using high-lanolin, hand-spun highland wool will outlast a 300 KPSI rug woven with brittle, chemically treated dead wool. Look for natural luster rather than artificial chemical shine.

2. **The Reverse-Side Test:**
Always inspect the back of the rug. True hand-knotted pieces show every individual knot distinctly matching the surface design. Machine-made rugs or tufted carpets rely on glued latex cloth that eventually degrades into white powdery residue after 5-8 years.

3. **Room-Specific Application:**
For living and dining rooms with high traffic, tight wool knot structures resist crushing. For private bedrooms, wool-and-silk blends deliver unmatched softness underfoot without excessive wear.

${
  includeLink
    ? `\n---\n*Reference & Disclosure: I am with Knotiq Rugs, an Indian handloom atelier. For a deeper breakdown with sizing tables, see our guide here: ${utmUrl}*`
    : ""
}`;

  return {
    platform: "quora" as const,
    suggestedQuestion: `What should I look for when choosing ${post.title.toLowerCase()}?`,
    body,
    utmUrl,
    includeLink,
    warning:
      "Quora's automated moderation aggressively flags and collapses answers containing outbound URLs. For maximum reach and upvotes, submit self-contained answers without links.",
  };
}

/**
 * 3. Medium Draft Generator
 * Guidance: Publish on Knotiq first, wait for indexing, distinct intro, canonical link back to Knotiq.
 */
export function generateMediumDraft(post: PostContext) {
  const utmUrl = buildUtmUrl(post.slug, "medium", "social");
  const originalUrl = `${SITE_URL}/blog/${post.slug}`;

  const distinctIntro = `*Editor's Note: This piece originally appeared in the Knotiq Journal. As part of our commitment to transparent textile craftsmanship, we are syndicating this deep-dive on Medium with complete technical breakdowns for designers and collectors.*

---`;

  return {
    platform: "medium" as const,
    title: post.title,
    distinctIntro,
    originalUrl,
    utmUrl,
    guidance: [
      "1. Publish the original article on Knotiq first and wait until Google indexes it (typically 48–72 hours).",
      "2. Copy the body into Medium and paste the distinct introductory note at the top.",
      "3. Go to Medium Story Settings → Advanced Settings → Customize Canonical Link.",
      `4. Set the canonical link to your original URL: ${originalUrl}`,
    ],
  };
}

/**
 * 4. LinkedIn Draft Generator
 * Professional thought-leadership framing with industry statistics.
 */
export function generateLinkedInDraft(post: PostContext) {
  const utmUrl = buildUtmUrl(post.slug, "linkedin", "social");
  const takeaways = post.keyTakeaways?.slice(0, 4) || [];

  const body = `In luxury interior architecture, rugs are frequently treated as finishing accessories rather than spatial foundations.

Yet a genuine hand-knotted rug takes a family of master artisans 4 to 8 months of continuous loom work to produce.

Here are the key craftsmanship principles interior designers, architects, and collectors should know when specifying pieces:

${takeaways.map((t) => `▫️ ${t}`).join("\n")}

When designing for longevity, true luxury isn't defined by trend aesthetics — it's defined by hand-spun fiber provenance, knot tension, and ethical wage guarantees for weavers.

Read our full master weaver breakdown and sizing matrix on the Knotiq Journal:
👉 ${utmUrl}

#InteriorDesign #Architecture #LuxuryHomes #TextileDesign #Craftsmanship #ArtisanMade`;

  return {
    platform: "linkedin" as const,
    body,
    utmUrl,
    guidance:
      "Publish on Knotiq first. Post directly to your personal profile or the Knotiq company page. If LinkedIn suppresses posts with links in the body, test placing the URL in the first comment.",
  };
}

/**
 * 5. Pinterest Draft Generator
 * Rich pin title, description with search keywords, board recommendations.
 */
export function generatePinterestDraft(post: PostContext) {
  const utmUrl = buildUtmUrl(post.slug, "pinterest", "social");

  const title = `${post.title.slice(0, 80)} | Knotiq Luxury Rugs`;
  const description = `${post.excerpt || post.title}. Discover master artisan guides, hand-knotted wool rugs, styling tips, and sizing advice for luxury living rooms. Handcrafted by Knotiq Indian atelier.`;

  return {
    platform: "pinterest" as const,
    pinTitle: title,
    pinDescription: description,
    suggestedBoards: [
      "Living Room Rug Ideas",
      "Luxury Interior Design",
      "Handmade Wool Rugs",
      "Artisan Textiles & Weaving",
      "Dining Room Sizing & Layout",
    ],
    destinationUrl: utmUrl,
  };
}

/**
 * 6. X / Threads Draft Generator
 * Punchy short hook (280 chars) + thread breakdown.
 */
export function generateThreadsDraft(post: PostContext) {
  const utmUrl = buildUtmUrl(post.slug, "threads", "social");
  const takeaways = post.keyTakeaways?.slice(0, 3) || [];

  const post1 = `Most people think high knot count is the only sign of a luxury rug. That's a myth.

Here is what master Indian weavers actually look for before touching a loom (and how you can spot quality in 10 seconds) 🧵👇`;

  const post2 = `1/ Hand-carded highland wool > machine wool.

Highland sheep produce dense lanolin oils. It naturally repels wine, coffee, and liquid without chemical spray treatments.`;

  const post3 = `2/ The reverse side test.

If the pattern matches front-to-back with distinct knots, it's hand-knotted. If it has glued canvas backing, it's tufted and will shed within 5 years.`;

  const post4 = `Read the full atelier guide with knot specs, sizing rules, and care guides on our Journal:
${utmUrl}`;

  return {
    platform: "threads" as const,
    threadPosts: [post1, post2, post3, post4],
    utmUrl,
  };
}

/**
 * 7. Facebook / Instagram Caption Generator
 */
export function generateInstagramDraft(post: PostContext) {
  const utmUrl = buildUtmUrl(post.slug, "instagram", "social");

  const caption = `Every knot tells a four-month story. 🌿

${post.excerpt || post.title}

Inside our northern Indian ateliers, hand-knotting is a rhythmic art passed down across generations. From sorting raw highland fleece to hand-carving the pile with curved steel shears, here is what goes into genuine heirloom luxury.

Read the master weaver's guide on our Journal (link in bio or visit knotiq.com/blog/${post.slug}).

✨ Save this post for your next living room redesign.

#KnotiqRugs #HandKnotted #ArtisanCraft #LuxuryInterior #WoolRugs #InteriorStyling #IndianTextiles`;

  return {
    platform: "instagram" as const,
    caption,
    utmUrl,
    linkInBioSuggestion: utmUrl,
  };
}

/**
 * 8. Newsletter Email Teaser Draft
 */
export function generateNewsletterDraft(post: PostContext) {
  const utmUrl = buildUtmUrl(post.slug, "newsletter", "email");

  const subjectOptions = [
    `The master weaver's guide to ${post.title.toLowerCase()}`,
    `Why knot density isn't the only rug metric that matters`,
    `Inside the atelier: ${post.title}`,
  ];

  const previewText = post.excerpt ? post.excerpt.slice(0, 100) : "Craftsmanship insights from the Knotiq artisan looms.";

  const body = `Dear Rug Collector & Design Partner,

When you walk across an authentic hand-knotted rug, you are feeling months of calculated artisan patience underfoot.

In our latest Journal story, we break down:
"${post.title}"

${(post.keyTakeaways || []).map((t) => `• ${t}`).join("\n")}

Whether you are currently designing a residential living room or curious about fiber longevity, explore the complete guide below.

[Read the Full Story on Knotiq Journal →] (${utmUrl})

Warm regards,
The Knotiq Atelier Team
www.knotiqluxuryrugs.com`;

  return {
    platform: "newsletter" as const,
    subjectOptions,
    previewText,
    body,
    utmUrl,
  };
}

/**
 * 9. Repurpose Engine:
 * Turns any post into:
 * - 5 Bullet Takeaways
 * - Pinterest Title & Description
 * - LinkedIn Carousel Outline (Slide 1 Hook, Slides 2-4 Insights, Slide 5 CTA)
 */
export function generateRepurposedAssets(post: PostContext) {
  const plainText = stripHtml(post.content);
  const words = plainText.split(/\s+/);
  const utmUrl = buildUtmUrl(post.slug, "linkedin", "social");

  const bulletTakeaways = [
    `Artisan Construction: Authentic hand-knotted pieces feature distinctive knot variances that machine weaving cannot replicate.`,
    `Fiber Resilience: Unbleached highland wool contains natural lanolin that shields against everyday spills and soil.`,
    `The Inspection Protocol: Always verify the exposed warp fringe and back knot sharpness before investing.`,
    `Sizing Geometry: Front legs on the rug grounds conversational seating without crowding floor circulation.`,
    `Preservation: Vacuum with suction-only attachments and rotate 180° every six months to distribute foot wear.`,
  ];

  const carouselSlides = [
    {
      slideNumber: 1,
      type: "Hook / Title Slide",
      content: `THE MASTER WEAVER'S GUIDE:\n${post.title.toUpperCase()}\n\nSwipe to discover what mass-market rug retailers never explain →`,
    },
    {
      slideNumber: 2,
      type: "Insight 1: The Raw Fiber Myth",
      content: `KNOT COUNT IS NOT EVERYTHING.\n\nA 150 KPSI rug woven from hand-spun highland fleece will outlast a 300 KPSI rug made with processed machine wool.\n\nNatural lanolin oils provide 90% of a rug's stain resistance.`,
    },
    {
      slideNumber: 3,
      type: "Insight 2: The Reverse Side Check",
      content: `HOW TO SPOT AUTHENTICITY IN 5 SECONDS:\n\n1. Flip the corner.\n2. Do the knots match the surface design exactly?\n3. Is the fringe an extension of the loom warp?\n\nIf yes, it's hand-knotted. If backed with glued canvas, it's tufted.`,
    },
    {
      slideNumber: 4,
      type: "Insight 3: Room Placement Rules",
      content: `THE GOLDEN RULES OF RUG SIZING:\n\n• Living: Front legs of all seating on the rug (minimum 8x10 or 9x12).\n• Dining: Table + chairs stay on the rug even when pulled out (+24 inches per side).\n• Bedroom: Extend 36 inches on either side of the bed.`,
    },
    {
      slideNumber: 5,
      type: "CTA Slide",
      content: `CRAFTED FOR GENERATIONS.\n\nRead the complete master guide on the Knotiq Journal:\n${utmUrl}\n\nSave this carousel for your next interior project.`,
    },
  ];

  return {
    bulletTakeaways,
    pinterest: {
      title: `${post.title.slice(0, 80)} | Knotiq Luxury Rugs`,
      description: `${post.excerpt || post.title}. Sizing charts, knot counts, and wool provenance advice from the master artisans at Knotiq.`,
    },
    carouselSlides,
  };
}
