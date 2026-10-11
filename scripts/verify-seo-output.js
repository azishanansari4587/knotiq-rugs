const http = require("http");

function fetchUrl(url, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    }).on("error", reject);
  });
}

async function verify() {
  console.log("=== SEO VERIFICATION AUDIT ===");

  // 1. Check robots.txt
  console.log("\n1. Testing /robots.txt...");
  const robots = await fetchUrl("http://localhost:3000/robots.txt");
  console.log("Status:", robots.statusCode);
  const hasSitemapRef = robots.body.includes("sitemap.xml");
  const hasDisallowAdmin = robots.body.includes("/admin");
  console.log("References sitemap:", hasSitemapRef ? "PASS" : "FAIL");
  console.log("Disallows /admin:", hasDisallowAdmin ? "PASS" : "FAIL");
  console.log("Content snippet:\n" + robots.body.trim());

  // 2. Check sitemap.xml
  console.log("\n2. Testing /sitemap.xml...");
  const sitemap = await fetchUrl("http://localhost:3000/sitemap.xml");
  console.log("Status:", sitemap.statusCode);
  const locMatches = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  console.log(`Total URLs in sitemap: ${locMatches.length}`);

  const nonDomainUrls = locMatches.filter((u) => !u.startsWith("https://www.knotiqrugs.com"));
  if (nonDomainUrls.length > 0) {
    console.error("FAIL: Found non-domain URLs in sitemap:", nonDomainUrls);
  } else {
    console.log("PASS: 100% of URLs strictly belong to https://www.knotiqrugs.com");
  }

  const excludedViolations = locMatches.filter((u) =>
    /\/(admin|api|checkout|cart|profile|orders|wishlist)/i.test(u)
  );
  if (excludedViolations.length > 0) {
    console.error("FAIL: Found excluded paths in sitemap:", excludedViolations);
  } else {
    console.log("PASS: Zero disallowed/admin routes in sitemap");
  }

  const imageMatches = [...sitemap.body.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((m) => m[1]);
  console.log(`Indexed Images found in sitemap: ${imageMatches.length} images`);
  console.log("Image indexing:", imageMatches.length > 0 ? "PASS" : "FAIL");

  // Section breakdown
  const products = locMatches.filter((u) => u.includes("/product/"));
  const categories = locMatches.filter((u) => u.includes("/category/"));
  const collections = locMatches.filter((u) => u.includes("/collections/"));
  const blogs = locMatches.filter((u) => u.includes("/blog/"));
  const offers = locMatches.filter((u) => u.includes("/offers/"));
  const staticPages = locMatches.filter(
    (u) =>
      !u.includes("/product/") &&
      !u.includes("/category/") &&
      !u.includes("/collections/") &&
      !u.includes("/blog/") &&
      !u.includes("/offers/")
  );

  console.log("\nSitemap Breakdown by Section:");
  console.log(`- Static & Hub Pages: ${staticPages.length}`);
  console.log(`- Products: ${products.length}`);
  console.log(`- Categories: ${categories.length}`);
  console.log(`- Collections: ${collections.length}`);
  console.log(`- Blog Posts: ${blogs.length}`);
  console.log(`- Active Offers: ${offers.length}`);

  // 3. Test Product Page View Source & Metadata
  console.log("\n3. Testing Product Page HTML & Metadata...");
  const sampleProductUrl = "http://localhost:3000/product/verdana-medallion-botanical-rug";
  const productRes = await fetchUrl(sampleProductUrl);
  console.log("Product fetch status:", productRes.statusCode);

  const titleMatch = productRes.body.match(/<title>([^<]+)<\/title>/);
  const descMatch = productRes.body.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  const canonicalMatch = productRes.body.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  const ogTitleMatch = productRes.body.match(/<meta\s+property="og:title"\s+content="([^"]+)"/i);
  const h1Match = productRes.body.match(/<h1[^>]*>([^<]+)<\/h1>/);

  console.log("Page Title:", titleMatch ? titleMatch[1] : "NOT FOUND");
  console.log("Meta Description:", descMatch ? descMatch[1] : "NOT FOUND");
  console.log("Canonical:", canonicalMatch ? canonicalMatch[1] : "NOT FOUND");
  console.log("OG Title:", ogTitleMatch ? ogTitleMatch[1] : "NOT FOUND");
  console.log("Primary H1:", h1Match ? h1Match[1].trim() : "NOT FOUND");

  // Check JSON-LD
  const jsonLdMatch = productRes.body.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
  if (jsonLdMatch) {
    try {
      const parsedLd = JSON.parse(jsonLdMatch[1]);
      console.log("\nPASS: Valid JSON-LD found on product page!");
      const types = parsedLd["@graph"] ? parsedLd["@graph"].map((g) => g["@type"]) : [parsedLd["@type"]];
      console.log("JSON-LD Graph types:", types.join(", "));
    } catch (e) {
      console.error("FAIL: JSON-LD parse error:", e.message);
    }
  } else {
    console.error("FAIL: No JSON-LD script found in product HTML");
  }

  // 4. Test 301 / 308 Redirect for Legacy Slug
  console.log("\n4. Testing 301 Redirect on Legacy Slug...");
  const legacySlugUrl = "http://localhost:3000/product/hearth-sage-traditional-rug";
  const legacyRes = await fetchUrl(legacySlugUrl);
  console.log("Legacy slug status code:", legacyRes.statusCode);
  console.log("Redirect location:", legacyRes.headers.location);
  const isRedirectOk =
    (legacyRes.statusCode === 301 || legacyRes.statusCode === 308) &&
    legacyRes.headers.location?.includes("sylvan-sage-medallion-rug");
  console.log("Legacy 301/308 Redirection:", isRedirectOk ? "PASS" : "FAIL");

  console.log("\n=== AUDIT COMPLETE ===");
}

verify().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
