import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/seo";

export type FeedContentMode = "summary" | "full";

export const DEFAULT_FEED_MODE: FeedContentMode =
  (process.env.BLOG_FEED_MODE as FeedContentMode) || "summary";

export interface FeedPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  publishedAt: Date;
  updatedAt: Date;
  author: string;
  authorRef?: { name: string; slug: string } | null;
  category?: { name: string; slug: string } | null;
  postTags?: Array<{ tag: { name: string; slug: string } }>;
}

export async function getPublishedFeedPosts(limit = 50): Promise<FeedPost[]> {
  try {
    const posts = await db.blogPost.findMany({
      where: {
        isPublished: true,
        publishedAt: { lte: new Date() },
      },
      orderBy: { publishedAt: "desc" },
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        content: true,
        coverImage: true,
        publishedAt: true,
        updatedAt: true,
        author: true,
        authorRef: { select: { name: true, slug: true } },
        category: { select: { name: true, slug: true } },
        postTags: { select: { tag: { select: { name: true, slug: true } } } },
      },
    });
    return posts as unknown as FeedPost[];
  } catch (err) {
    console.error("[Blog Feed Error] Failed to fetch feed posts:", err);
    return [];
  }
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return c;
    }
  });
}

function cdata(content: string): string {
  return `<![CDATA[${content.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

/**
 * Builds RSS 2.0 XML string
 */
export function buildRssXml(posts: FeedPost[], mode: FeedContentMode = DEFAULT_FEED_MODE): string {
  const lastBuildDate = posts[0]
    ? new Date(posts[0].updatedAt || posts[0].publishedAt).toUTCString()
    : new Date().toUTCString();

  const itemsXml = posts
    .map((post) => {
      const postUrl = `${SITE_URL}/blog/${post.slug}`;
      const pubDate = new Date(post.publishedAt).toUTCString();
      const authorName = post.authorRef?.name || post.author || "Knotiq Editorial";
      const description = post.excerpt || post.title;
      const content = mode === "full" && post.content ? post.content : `<p>${description}</p>`;

      const tags = (post.postTags || []).map((pt) => `<category>${escapeXml(pt.tag.name)}</category>`).join("\n        ");
      const categoryTag = post.category ? `<category>${escapeXml(post.category.name)}</category>` : "";

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${postUrl}</link>
      <guid isPermaLink="true">${postUrl}</guid>
      <pubDate>${pubDate}</pubDate>
      <dc:creator>${escapeXml(authorName)}</dc:creator>
      <description>${cdata(description)}</description>
      <content:encoded>${cdata(content)}</content:encoded>
      ${categoryTag}
      ${tags}
      ${post.coverImage ? `<enclosure url="${escapeXml(post.coverImage)}" type="image/jpeg" />` : ""}
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>The Knotiq Journal | Artisan Rug Guides &amp; Loom Craft</title>
    <link>${SITE_URL}/blog</link>
    <description>Makers of bespoke hand-knotted and hand-tufted rugs. Master weaver insights, rug sizing masterclasses, and atelier narratives from Bhadohi to Dubai.</description>
    <language>en-US</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />
    <image>
      <url>${SITE_URL}/logo.png</url>
      <title>The Knotiq Journal</title>
      <link>${SITE_URL}/blog</link>
    </image>
${itemsXml}
  </channel>
</rss>`;
}

/**
 * Builds Atom 1.0 XML string
 */
export function buildAtomXml(posts: FeedPost[], mode: FeedContentMode = DEFAULT_FEED_MODE): string {
  const updatedDate = posts[0]
    ? new Date(posts[0].updatedAt || posts[0].publishedAt).toISOString()
    : new Date().toISOString();

  const entriesXml = posts
    .map((post) => {
      const postUrl = `${SITE_URL}/blog/${post.slug}`;
      const published = new Date(post.publishedAt).toISOString();
      const updated = new Date(post.updatedAt || post.publishedAt).toISOString();
      const authorName = post.authorRef?.name || post.author || "Knotiq Editorial";
      const summary = post.excerpt || post.title;
      const content = mode === "full" && post.content ? post.content : `<p>${summary}</p>`;

      const tags = (post.postTags || [])
        .map((pt) => `<category term="${escapeXml(pt.tag.name)}" label="${escapeXml(pt.tag.name)}" />`)
        .join("\n      ");

      return `  <entry>
    <title>${escapeXml(post.title)}</title>
    <link href="${postUrl}" rel="alternate" type="text/html" />
    <id>${postUrl}</id>
    <published>${published}</published>
    <updated>${updated}</updated>
    <author>
      <name>${escapeXml(authorName)}</name>
      ${post.authorRef?.slug ? `<uri>${SITE_URL}/blog/author/${post.authorRef.slug}</uri>` : ""}
    </author>
    <summary type="html">${cdata(summary)}</summary>
    <content type="html">${cdata(content)}</content>
    ${post.category ? `<category term="${escapeXml(post.category.slug)}" label="${escapeXml(post.category.name)}" />` : ""}
    ${tags}
  </entry>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>The Knotiq Journal</title>
  <subtitle>Artisan rug craftsmanship, wool comparisons, and loom narratives.</subtitle>
  <link href="${SITE_URL}/blog" rel="alternate" type="text/html" />
  <link href="${SITE_URL}/blog/atom.xml" rel="self" type="application/atom+xml" />
  <id>${SITE_URL}/blog</id>
  <updated>${updatedDate}</updated>
  <icon>${SITE_URL}/logo.png</icon>
  <logo>${SITE_URL}/logo.png</logo>
  <rights>© ${new Date().getFullYear()} Knotiq Rugs. All rights reserved.</rights>
${entriesXml}
</feed>`;
}

/**
 * Builds JSON Feed 1.1 Object
 */
export function buildJsonFeed(posts: FeedPost[], mode: FeedContentMode = DEFAULT_FEED_MODE) {
  return {
    version: "https://jsonfeed.org/version/1.1",
    title: "The Knotiq Journal",
    home_page_url: `${SITE_URL}/blog`,
    feed_url: `${SITE_URL}/blog/feed.json`,
    description: "Artisan rug guides, craftsmanship, loom narratives, and luxury interior design.",
    icon: `${SITE_URL}/logo.png`,
    favicon: `${SITE_URL}/favicon.ico`,
    language: "en-US",
    items: posts.map((post) => {
      const postUrl = `${SITE_URL}/blog/${post.slug}`;
      const authorName = post.authorRef?.name || post.author || "Knotiq Editorial";
      const summary = post.excerpt || post.title;
      const content = mode === "full" && post.content ? post.content : `<p>${summary}</p>`;
      const tags = (post.postTags || []).map((pt) => pt.tag.name);
      if (post.category) {
        tags.unshift(post.category.name);
      }

      return {
        id: postUrl,
        url: postUrl,
        title: post.title,
        summary,
        content_html: content,
        image: post.coverImage || undefined,
        date_published: new Date(post.publishedAt).toISOString(),
        date_modified: new Date(post.updatedAt || post.publishedAt).toISOString(),
        authors: [
          {
            name: authorName,
            url: post.authorRef?.slug ? `${SITE_URL}/blog/author/${post.authorRef.slug}` : undefined,
          },
        ],
        tags: tags.length ? tags : undefined,
      };
    }),
  };
}
