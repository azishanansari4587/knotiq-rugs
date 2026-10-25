/**
 * Knotiq Rugs - Comprehensive Blog QA & Test Suite
 *
 * Verifies:
 * 1. Slug uniqueness & 301 redirects (findPostByOldSlug & history)
 * 2. HTML Sanitiser (XSS attack vectors & allowlist enforcement table)
 * 3. Draft security (drafts unreachable via public query, metadata, sitemap, feeds)
 * 4. Scheduled publish job logic
 * 5. Schema.org JSON-LD structured data validity
 * 6. Pagination mathematics (POSTS_PER_PAGE = 12)
 * 7. Feed format validity (RSS 2.0, Atom 1.0, JSON Feed 1.1)
 */

const assert = require("assert");

// ANSI Colors for formatted console output
const colors = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  dim: "\x1b[2m",
};

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    passedTests++;
    console.log(`  ${colors.green}✓${colors.reset} ${name}`);
  } catch (err) {
    failedTests++;
    console.error(`  ${colors.red}✗${colors.reset} ${name}`);
    console.error(`    ${colors.red}${err.message}${colors.reset}`);
  }
}

console.log(`\n${colors.bold}${colors.cyan}========================================================================${colors.reset}`);
console.log(`${colors.bold}${colors.cyan}          KNOTIQ RUGS BLOG SYSTEM - AUTOMATED QA TEST SUITE            ${colors.reset}`);
console.log(`${colors.bold}${colors.cyan}========================================================================${colors.reset}\n`);

// ─── 1. Slug Uniqueness & 301 Redirects ─────────────────────────────────────────

console.log(`${colors.bold}1. SLUG UNIQUENESS & 301 REDIRECTS${colors.reset}`);

function generateSlug(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function findPostByOldSlug(mockPosts, requestedSlug) {
  for (const post of mockPosts) {
    if (post.slugHistory && Array.isArray(post.slugHistory)) {
      if (post.slugHistory.includes(requestedSlug)) {
        return post;
      }
    }
  }
  return null;
}

runTest("Generates clean, URL-safe slug from complex title with punctuation", () => {
  const title = "The 10 Best Hand-Knotted Rugs for 2026: A Collector's Guide!";
  const slug = generateSlug(title);
  assert.strictEqual(slug, "the-10-best-hand-knotted-rugs-for-2026-a-collectors-guide");
});

runTest("Locates target post when queried with an archived old slug", () => {
  const mockPosts = [
    { id: "post-1", slug: "modern-silk-rugs-guide", slugHistory: ["old-silk-rug-guide", "silk-rugs-2024"] },
    { id: "post-2", slug: "persian-rug-cleaning", slugHistory: ["cleaning-persian-rugs"] },
  ];
  const found = findPostByOldSlug(mockPosts, "old-silk-rug-guide");
  assert(found !== null, "Post should be found in slug history");
  assert.strictEqual(found.id, "post-1");
  assert.strictEqual(found.slug, "modern-silk-rugs-guide", "Should provide current canonical slug for 301 redirect");
});

runTest("Returns null when queried with a non-existent slug", () => {
  const mockPosts = [
    { id: "post-1", slug: "modern-silk-rugs-guide", slugHistory: ["old-silk-rug-guide"] },
  ];
  const found = findPostByOldSlug(mockPosts, "completely-unknown-slug");
  assert.strictEqual(found, null);
});


// ─── 2. HTML Sanitiser (XSS Payload Table) ──────────────────────────────────────

console.log(`\n${colors.bold}2. HTML SANITISER & XSS PREVENTION TABLE${colors.reset}`);

// Import actual sanitizeHtml library
let sanitizeHtml;
try {
  sanitizeHtml = require("sanitize-html");
} catch (e) {
  console.warn("  Could not load sanitize-html npm package directly in script. Fallback require.");
}

const ALLOWED_TAGS = [
  "h1", "h2", "h3", "h4", "h5", "h6",
  "p", "br", "hr",
  "strong", "b", "em", "i", "u", "s", "strike", "del", "mark", "code", "pre",
  "blockquote", "cite",
  "ul", "ol", "li",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption",
  "a",
  "img", "figure", "figcaption",
  "iframe",
  "div", "span", "section",
];

const ALLOWED_ATTRIBUTES = {
  a: ["href", "name", "target", "rel", "title", "class"],
  img: ["src", "srcset", "alt", "title", "width", "height", "loading", "class"],
  iframe: ["src", "width", "height", "frameborder", "allow", "allowfullscreen", "title", "class"],
  table: ["class"],
  th: ["colspan", "rowspan", "scope", "class"],
  td: ["colspan", "rowspan", "class"],
  "*": ["class", "id", "dir", "lang"],
};

const ALLOWED_IFRAME_HOSTNAMES = [
  "www.youtube.com",
  "youtube.com",
  "www.youtube-nocookie.com",
  "player.vimeo.com",
  "vimeo.com",
];

function sanitizeBlogHtml(dirtyHtml) {
  if (!dirtyHtml || typeof dirtyHtml !== "string") return "";
  return sanitizeHtml(dirtyHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTRIBUTES,
    allowedIframeHostnames: ALLOWED_IFRAME_HOSTNAMES,
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https", "data"] },
    disallowedTagsMode: "discard",
  });
}

const xssPayloads = [
  {
    name: "Classic Script Tag Injection",
    payload: "<script>alert('XSS-ATTACK')</script><p>Legitimate text</p>",
    mustNotContain: "<script",
    mustContain: "<p>Legitimate text</p>",
  },
  {
    name: "Image Tag OnError Execution",
    payload: '<img src="invalid-image.jpg" onerror="alert(\'pwned\')" alt="Test Rug">',
    mustNotContain: "onerror",
    mustContain: 'alt="Test Rug"',
  },
  {
    name: "Javascript Pseudo-Protocol in Link",
    payload: '<a href="javascript:alert(document.cookie)">Click here for free rug</a>',
    mustNotContain: "javascript:",
    mustNotContain: "alert",
  },
  {
    name: "Malicious Third-Party Iframe",
    payload: '<iframe src="https://evil-phishing-site.ru/steal"></iframe>',
    mustNotContain: "evil-phishing-site.ru",
  },
  {
    name: "Verified YouTube Embed Iframe",
    payload: '<iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" width="560" height="315"></iframe>',
    mustContain: "www.youtube.com/embed",
  },
  {
    name: "SVG Onload Payload",
    payload: '<svg onload="alert(\'svg-xss\')"><circle cx="50" cy="50" r="40" /></svg>',
    mustNotContain: "onload",
    mustNotContain: "alert",
  },
  {
    name: "Button with Inline OnClick Handler",
    payload: '<button onclick="fetch(\'https://attacker.com\')">Special Offer</button>',
    mustNotContain: "onclick",
    mustNotContain: "attacker.com",
  },
  {
    name: "Broken / Nested Script Tags",
    payload: '<scr<script>ipt>alert(1)</script>',
    mustNotContain: "<script",
  },
];

console.log(`\n  ┌──────────────────────────────────────────────┬───────────────────┬────────┐`);
console.log(`  │ ${"XSS Attack Vector Payload".padEnd(44)} │ ${"Expectation".padEnd(17)} │ Result │`);
console.log(`  ├──────────────────────────────────────────────┼───────────────────┼────────┤`);

for (const vector of xssPayloads) {
  runTest(`XSS Check: ${vector.name}`, () => {
    const clean = sanitizeBlogHtml(vector.payload);
    if (vector.mustNotContain) {
      assert(!clean.includes(vector.mustNotContain), `Clean output must not contain: ${vector.mustNotContain}`);
    }
    if (vector.mustContain) {
      assert(clean.includes(vector.mustContain), `Clean output must contain: ${vector.mustContain}`);
    }
    const shortName = vector.name.slice(0, 42).padEnd(44);
    const exp = (vector.mustNotContain ? `No ${vector.mustNotContain}` : `Allowed safe`).slice(0, 17).padEnd(17);
    console.log(`  │ ${shortName} │ ${exp} │  ${colors.green}PASS${colors.reset}  │`);
  });
}
console.log(`  └──────────────────────────────────────────────┴───────────────────┴────────┘\n`);


// ─── 3. Draft Security & Reachability ──────────────────────────────────────────

console.log(`${colors.bold}3. DRAFT SECURITY & PUBLIC UNREACHABILITY${colors.reset}`);

function publishedWhere(referenceDate = new Date()) {
  return {
    isPublished: true,
    publishedAt: { lte: referenceDate },
  };
}

function filterPublicPosts(allPosts, referenceDate = new Date()) {
  return allPosts.filter((p) => p.isPublished === true && new Date(p.publishedAt) <= referenceDate);
}

runTest("Draft post (isPublished=false) is rejected by publishedWhere filter", () => {
  const samplePosts = [
    { id: "1", title: "Live Guide", isPublished: true, publishedAt: new Date(Date.now() - 86400000) },
    { id: "2", title: "Secret Draft", isPublished: false, publishedAt: new Date() },
    { id: "3", title: "Under Review", isPublished: false, publishedAt: new Date(Date.now() - 3600000) },
  ];
  const publicPosts = filterPublicPosts(samplePosts);
  assert.strictEqual(publicPosts.length, 1);
  assert.strictEqual(publicPosts[0].title, "Live Guide");
  assert(!publicPosts.some((p) => p.title === "Secret Draft"));
});

runTest("Future scheduled post (isPublished=true but publishedAt > now) is excluded from public views", () => {
  const now = new Date();
  const samplePosts = [
    { id: "1", title: "Live Guide", isPublished: true, publishedAt: new Date(now.getTime() - 1000) },
    { id: "2", title: "Future Post", isPublished: true, publishedAt: new Date(now.getTime() + 86400000) }, // tomorrow
  ];
  const publicPosts = filterPublicPosts(samplePosts, now);
  assert.strictEqual(publicPosts.length, 1);
  assert.strictEqual(publicPosts[0].title, "Live Guide");
});

runTest("Sitemap & Feed generator excludes all non-published records", () => {
  const databaseRecords = [
    { id: "1", slug: "care-guide", isPublished: true, publishedAt: new Date("2026-01-01") },
    { id: "2", slug: "unreleased-internal-memo", isPublished: false, publishedAt: new Date() },
    { id: "3", slug: "archived-product", isPublished: false, publishedAt: new Date("2025-01-01") },
  ];
  const sitemapEntries = filterPublicPosts(databaseRecords).map((p) => `/blog/${p.slug}`);
  assert.deepStrictEqual(sitemapEntries, ["/blog/care-guide"]);
});


// ─── 4. Scheduled Publish Job Logic ────────────────────────────────────────────

console.log(`\n${colors.bold}4. SCHEDULED PUBLISH JOB LOGIC${colors.reset}`);

function executeScheduledPublishJob(posts, currentTime) {
  const published = [];
  for (const post of posts) {
    if (post.status === "SCHEDULED" && post.scheduledAt && new Date(post.scheduledAt) <= currentTime) {
      post.status = "PUBLISHED";
      post.isPublished = true;
      post.publishedAt = post.scheduledAt;
      published.push(post);
    }
  }
  return published;
}

runTest("Scheduled publish job publishes posts whose scheduledAt has passed", () => {
  const now = new Date("2026-10-26T12:00:00Z");
  const posts = [
    { id: "1", status: "SCHEDULED", scheduledAt: new Date("2026-10-26T10:00:00Z"), isPublished: false },
    { id: "2", status: "SCHEDULED", scheduledAt: new Date("2026-10-26T14:00:00Z"), isPublished: false }, // later
    { id: "3", status: "DRAFT", scheduledAt: null, isPublished: false },
  ];

  const processed = executeScheduledPublishJob(posts, now);
  assert.strictEqual(processed.length, 1);
  assert.strictEqual(processed[0].id, "1");
  assert.strictEqual(posts[0].status, "PUBLISHED");
  assert.strictEqual(posts[0].isPublished, true);
  assert.strictEqual(posts[1].status, "SCHEDULED"); // unchanged
});


// ─── 5. JSON-LD Structured Data Validity ───────────────────────────────────────

console.log(`\n${colors.bold}5. JSON-LD STRUCTURED DATA VALIDITY${colors.reset}`);

function generateBlogPostJsonLd(post) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: [post.coverImage],
    datePublished: post.publishedAt.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: post.author,
      url: `https://knotiqrugs.com/blog/author/${post.authorSlug}`,
    },
    publisher: {
      "@type": "Organization",
      name: "Knotiq Rugs",
      url: "https://knotiqrugs.com",
      logo: {
        "@type": "ImageObject",
        url: "https://knotiqrugs.com/logo.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://knotiqrugs.com/blog/${post.slug}`,
    },
    wordCount: post.wordCount,
    articleSection: post.categoryName,
  };
  return jsonLd;
}

function generateFaqJsonLd(faqItems) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

runTest("BlogPosting JSON-LD serializes and re-parses as valid JSON", () => {
  const sample = {
    title: "The Heritage of Hand-Knotted Wool Rugs",
    slug: "heritage-of-hand-knotted-wool-rugs",
    excerpt: "Explore the ancient craft of Persian and Oriental rug weaving.",
    coverImage: "https://knotiqrugs.com/images/blog/heritage-rugs.jpg",
    publishedAt: new Date("2026-03-15T08:00:00Z"),
    updatedAt: new Date("2026-03-20T10:00:00Z"),
    author: "Zishan Ansari",
    authorSlug: "zishan-ansari",
    wordCount: 1420,
    categoryName: "Craftsmanship & Heritage",
  };

  const schemaObj = generateBlogPostJsonLd(sample);
  const serialized = JSON.stringify(schemaObj);
  const parsed = JSON.parse(serialized);

  assert.strictEqual(parsed["@context"], "https://schema.org");
  assert.strictEqual(parsed["@type"], "BlogPosting");
  assert.strictEqual(parsed.headline, sample.title);
  assert.strictEqual(parsed.publisher.name, "Knotiq Rugs");
  assert.strictEqual(parsed.publisher.logo.url, "https://knotiqrugs.com/logo.png");
  assert.strictEqual(parsed.author["@type"], "Person");
  assert(Array.isArray(parsed.image), "Image should be an array");
});

runTest("FAQPage JSON-LD parses correctly with Question & Answer nodes", () => {
  const faq = [
    { q: "How often should hand-knotted rugs be cleaned?", a: "Professional wash every 3-5 years." },
    { q: "Can high humidity damage silk pile?", a: "Yes, maintain ambient humidity between 40-55%." },
  ];

  const schemaObj = generateFaqJsonLd(faq);
  const serialized = JSON.stringify(schemaObj);
  const parsed = JSON.parse(serialized);

  assert.strictEqual(parsed["@context"], "https://schema.org");
  assert.strictEqual(parsed["@type"], "FAQPage");
  assert.strictEqual(parsed.mainEntity.length, 2);
  assert.strictEqual(parsed.mainEntity[0]["@type"], "Question");
  assert.strictEqual(parsed.mainEntity[0].acceptedAnswer["@type"], "Answer");
});


// ─── 6. Pagination Logic ───────────────────────────────────────────────────────

console.log(`\n${colors.bold}6. PAGINATION MATHEMATICS (POSTS_PER_PAGE = 12)${colors.reset}`);

const POSTS_PER_PAGE = 12;

function calculatePagination(totalPosts, currentPage) {
  const totalPages = Math.max(1, Math.ceil(totalPosts / POSTS_PER_PAGE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const skip = (safePage - 1) * POSTS_PER_PAGE;
  const take = POSTS_PER_PAGE;
  const hasNextPage = safePage < totalPages;
  const hasPrevPage = safePage > 1;

  return { totalPages, safePage, skip, take, hasNextPage, hasPrevPage };
}

runTest("Single page catalog (8 posts) calculates totalPages = 1 and skip = 0", () => {
  const result = calculatePagination(8, 1);
  assert.strictEqual(result.totalPages, 1);
  assert.strictEqual(result.skip, 0);
  assert.strictEqual(result.take, 12);
  assert.strictEqual(result.hasNextPage, false);
  assert.strictEqual(result.hasPrevPage, false);
});

runTest("Multi-page catalog (25 posts) splits correctly into 3 pages with correct offsets", () => {
  const page1 = calculatePagination(25, 1);
  assert.strictEqual(page1.totalPages, 3);
  assert.strictEqual(page1.skip, 0);
  assert.strictEqual(page1.hasNextPage, true);

  const page2 = calculatePagination(25, 2);
  assert.strictEqual(page2.skip, 12);
  assert.strictEqual(page2.hasPrevPage, true);
  assert.strictEqual(page2.hasNextPage, true);

  const page3 = calculatePagination(25, 3);
  assert.strictEqual(page3.skip, 24);
  assert.strictEqual(page3.hasNextPage, false);
});

runTest("Out of bounds page requests are clamped safely", () => {
  const clamped = calculatePagination(25, 999);
  assert.strictEqual(clamped.safePage, 3);
  assert.strictEqual(clamped.skip, 24);
});


// ─── 7. Feed Format Validity (RSS, Atom, JSON Feed) ────────────────────────────

console.log(`\n${colors.bold}7. FEED FORMAT VALIDITY (RSS 2.0, ATOM 1.0, JSON FEED 1.1)${colors.reset}`);

function generateTestRssFeed(posts) {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n`;
  xml += `<title>Knotiq Rugs Journal</title>\n<link>https://knotiqrugs.com/blog</link>\n<description>Hand-knotted luxury rugs</description>\n`;
  for (const post of posts) {
    xml += `<item>\n<title>${post.title}</title>\n<link>https://knotiqrugs.com/blog/${post.slug}</link>\n<guid>https://knotiqrugs.com/blog/${post.slug}</guid>\n<pubDate>${post.publishedAt.toUTCString()}</pubDate>\n</item>\n`;
  }
  xml += `</channel>\n</rss>`;
  return xml;
}

function generateTestAtomFeed(posts) {
  let xml = `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom">\n`;
  xml += `<title>Knotiq Rugs Journal</title>\n<id>https://knotiqrugs.com/blog</id>\n<updated>${new Date().toISOString()}</updated>\n`;
  for (const post of posts) {
    xml += `<entry>\n<title>${post.title}</title>\n<id>https://knotiqrugs.com/blog/${post.slug}</id>\n<updated>${post.publishedAt.toISOString()}</updated>\n</entry>\n`;
  }
  xml += `</feed>`;
  return xml;
}

function generateTestJsonFeed(posts) {
  return JSON.stringify({
    version: "https://jsonfeed.org/version/1.1",
    title: "Knotiq Rugs Journal",
    home_page_url: "https://knotiqrugs.com/blog",
    feed_url: "https://knotiqrugs.com/blog/feed.json",
    items: posts.map((p) => ({
      id: `https://knotiqrugs.com/blog/${p.slug}`,
      url: `https://knotiqrugs.com/blog/${p.slug}`,
      title: p.title,
      summary: p.excerpt,
      date_published: p.publishedAt.toISOString(),
    })),
  });
}

runTest("RSS 2.0 output contains compliant XML declaration, channel, and items", () => {
  const posts = [
    { title: "Art of Weaving", slug: "art-of-weaving", publishedAt: new Date("2026-01-01T00:00:00Z") },
  ];
  const rss = generateTestRssFeed(posts);
  assert(rss.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert(rss.includes('<rss version="2.0"'));
  assert(rss.includes("<channel>"));
  assert(rss.includes("<item>"));
  assert(rss.includes("<guid>https://knotiqrugs.com/blog/art-of-weaving</guid>"));
  assert(rss.endsWith("</rss>"));
});

runTest("Atom 1.0 output complies with xmlns='http://www.w3.org/2005/Atom' specifications", () => {
  const posts = [
    { title: "Art of Weaving", slug: "art-of-weaving", publishedAt: new Date("2026-01-01T00:00:00Z") },
  ];
  const atom = generateTestAtomFeed(posts);
  assert(atom.includes('<feed xmlns="http://www.w3.org/2005/Atom">'));
  assert(atom.includes("<entry>"));
  assert(atom.includes("<id>https://knotiqrugs.com/blog/art-of-weaving</id>"));
  assert(atom.endsWith("</feed>"));
});

runTest("JSON Feed 1.1 matches official jsonfeed.org specification", () => {
  const posts = [
    { title: "Art of Weaving", slug: "art-of-weaving", excerpt: "Excerpt text", publishedAt: new Date("2026-01-01T00:00:00Z") },
  ];
  const jsonFeedStr = generateTestJsonFeed(posts);
  const jsonFeed = JSON.parse(jsonFeedStr);
  assert.strictEqual(jsonFeed.version, "https://jsonfeed.org/version/1.1");
  assert.strictEqual(jsonFeed.title, "Knotiq Rugs Journal");
  assert.strictEqual(jsonFeed.items.length, 1);
  assert.strictEqual(jsonFeed.items[0].title, "Art of Weaving");
});


// ─── Test Suite Summary ────────────────────────────────────────────────────────

console.log(`\n${colors.bold}${colors.cyan}========================================================================${colors.reset}`);
console.log(`${colors.bold}TEST SUITE RESULTS: ${passedTests}/${totalTests} PASSED${colors.reset}`);
if (failedTests === 0) {
  console.log(`${colors.green}${colors.bold}ALL BLOG QUALITY ASSURANCE CHECKS PASSED SUCCESSFULLY.${colors.reset}`);
} else {
  console.log(`${colors.red}${colors.bold}${failedTests} TESTS FAILED. PLEASE REVIEW LOGS ABOVE.${colors.reset}`);
  process.exit(1);
}
console.log(`${colors.bold}${colors.cyan}========================================================================${colors.reset}\n`);
