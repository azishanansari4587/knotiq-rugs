import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { escapeXmlUrl } from "../lib/seo/xml-escape";

describe("Sitemap XML Entity Escaping & Validity", () => {
  it("escapes raw ampersands in image URLs with query parameters", () => {
    const rawUrl = "https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=800&q=80";
    const escaped = escapeXmlUrl(rawUrl);
    assert.equal(
      escaped,
      "https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&amp;fit=crop&amp;w=800&amp;q=80"
    );
  });

  it("does not double-escape already escaped &amp; entities", () => {
    const alreadyEscaped = "https://images.unsplash.com/photo?auto=format&amp;fit=crop";
    const res = escapeXmlUrl(alreadyEscaped);
    assert.equal(res, "https://images.unsplash.com/photo?auto=format&amp;fit=crop");
  });

  it("escapes <, >, \", and ' characters", () => {
    const tricky = "https://example.com/test?a=<val>&b=\"quote\"&c='apos'";
    const res = escapeXmlUrl(tricky);
    assert.equal(
      res,
      "https://example.com/test?a=&lt;val&gt;&amp;b=&quot;quote&quot;&amp;c=&apos;apos&apos;"
    );
  });

  it("replaces spaces with %20 and trims whitespace", () => {
    const withSpaces = "  https://example.com/my rug photo.jpg?w=800&q=80  ";
    const res = escapeXmlUrl(withSpaces);
    assert.equal(res, "https://example.com/my%20rug%20photo.jpg?w=800&amp;q=80");
  });

  it("generates XML parseable by strict XML regex/parser without EntityRef errors", () => {
    const rawImage = "https://res.cloudinary.com/knotiq/image/upload/v1/sample.jpg?auto=format&fit=crop&w=1200&q=85";
    const escapedImage = escapeXmlUrl(rawImage);
    const xmlSnippet = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>https://www.knotiqrugs.com/product/verdana-rug</loc>
    <image:image>
      <image:loc>${escapedImage}</image:loc>
    </image:image>
  </url>
</urlset>`;

    // Ensure raw & followed by non-entity does NOT exist in the XML
    const unescapedAmpRegex = /&(?!(?:amp|lt|gt|quot|apos);)/;
    assert.ok(!unescapedAmpRegex.test(xmlSnippet), "XML must not contain bare unescaped ampersands");

    // Test that the raw image URL would have failed
    const badXml = `<image:loc>${rawImage}</image:loc>`;
    assert.ok(unescapedAmpRegex.test(badXml), "Unescaped URL should be detected as invalid XML");
  });
});
