async function testSeo() {
  console.log("--- Testing Multilingual SEO & Metadata ---");

  // 1. Home English
  const resHomeEn = await fetch("http://localhost:3000/");
  const htmlHomeEn = await resHomeEn.text();
  console.log("[Home EN] status:", resHomeEn.status);
  console.log("[Home EN] has hreflang=ar:", /hreflang="ar"/i.test(htmlHomeEn));
  console.log("[Home EN] has hreflang=en:", /hreflang="en"/i.test(htmlHomeEn));
  console.log("[Home EN] has hreflang=x-default:", /hreflang="x-default"/i.test(htmlHomeEn));

  // 2. Home Arabic
  const resHomeAr = await fetch("http://localhost:3000/ar");
  const htmlHomeAr = await resHomeAr.text();
  console.log("[Home AR] status:", resHomeAr.status);
  console.log("[Home AR] has Arabic title:", htmlHomeAr.includes("سجاد فاخر مصنوع يدوياً"));
  console.log("[Home AR] has canonical /ar:", htmlHomeAr.includes('rel="canonical" href="http://localhost:3000/ar"') || htmlHomeAr.includes('rel="canonical" href="https://www.knotiqrugs.com/ar"'));
  console.log("[Home AR] has og:locale=ar_AE:", htmlHomeAr.includes('property="og:locale" content="ar_AE"'));
  console.log("[Home AR] has hreflang=ar:", /hreflang="ar"/i.test(htmlHomeAr));

  // 3. Rugs Arabic
  const resRugsAr = await fetch("http://localhost:3000/ar/rugs");
  const htmlRugsAr = await resRugsAr.text();
  console.log("[Rugs AR] status:", resRugsAr.status);
  console.log("[Rugs AR] has Arabic title:", htmlRugsAr.includes("تشكيلة السجاد اليدوي الفاخر"));
  console.log("[Rugs AR] has canonical /ar/rugs:", htmlRugsAr.includes('rel="canonical" href="http://localhost:3000/ar/rugs"') || htmlRugsAr.includes('rel="canonical" href="https://www.knotiqrugs.com/ar/rugs"'));
  console.log("[Rugs AR] has hreflang=ar:", /hreflang="ar"/i.test(htmlRugsAr));

  // 4. Category Arabic
  const resCatAr = await fetch("http://localhost:3000/ar/category/hand-knotted-rugs");
  const htmlCatAr = await resCatAr.text();
  console.log("[Category AR] status:", resCatAr.status);
  console.log("[Category AR] has authentic Arabic category title:", htmlCatAr.includes("سجاد معقود يدوياً"));
  console.log("[Category AR] has canonical /ar/category/hand-knotted-rugs:", htmlCatAr.includes('rel="canonical" href="http://localhost:3000/ar/category/hand-knotted-rugs"') || htmlCatAr.includes('rel="canonical" href="https://www.knotiqrugs.com/ar/category/hand-knotted-rugs"'));

  // 5. Sitemap XML
  const resSitemap = await fetch("http://localhost:3000/sitemap.xml");
  console.log("[Sitemap] status:", resSitemap.status);
  const sitemapXml = await resSitemap.text();
  console.log("[Sitemap] contains /ar:", sitemapXml.includes("/ar"));
  console.log("[Sitemap] contains /ar/rugs:", sitemapXml.includes("/ar/rugs"));
  console.log("[Sitemap] contains xhtml:link or alternates:", sitemapXml.includes("alternate") || sitemapXml.includes("hreflang"));
}

testSeo().catch(console.error);
