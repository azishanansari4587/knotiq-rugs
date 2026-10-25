async function inspect() {
  try {
    const res = await fetch("http://localhost:3000/blog");
    console.log("Status:", res.status);
    const html = await res.text();
    console.log("HTML length:", html.length);
    console.log("Includes <h1>:", html.includes("<h1"));
    console.log("Includes rel=canonical:", html.includes('rel="canonical"'));
    const headMatch = html.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
    if (headMatch) {
      const head = headMatch[1];
      const links = head.match(/<link[^>]+>/gi) || [];
      console.log("Link tags in head count:", links.length);
    }

    // Now test sample post
    if (typeof process.loadEnvFile === "function") {
      try { process.loadEnvFile(".env"); } catch {}
    }
    const { PrismaClient } = require("@prisma/client");
    const prisma = new PrismaClient();
    const post = await prisma.blogPost.findFirst({
      where: { isPublished: true },
      select: { slug: true, title: true },
    });
    await prisma.$disconnect();

    if (post) {
      console.log("\nTesting Sample Post:", post.slug);
      const postRes = await fetch("http://localhost:3000/blog/" + post.slug);
      console.log("Post status:", postRes.status);
      const postHtml = await postRes.text();
      console.log("Post HTML length:", postHtml.length);
      console.log("Includes BlogPosting JSON-LD:", postHtml.includes("BlogPosting"));
      console.log("Includes FAQPage JSON-LD:", postHtml.includes("FAQPage"));
      console.log("Includes Table of Contents:", postHtml.includes("In this article") || postHtml.includes("table of contents"));
      console.log("Includes fetchpriority high (cover image):", postHtml.includes('fetchpriority="high"') || postHtml.includes('priority'));
      console.log("Includes newsletter CTA:", postHtml.includes("BLOG_POST:" + post.slug));
    }
  } catch (err) {
    console.error("Fetch error:", err.message);
  }
}
inspect();
