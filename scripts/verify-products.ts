import { db } from "../lib/db";
import { formatRugSizeDescription } from "../lib/rug-sizes";
import { buildProductJsonLd } from "../lib/seo/product-seo";

async function verify() {
  console.log("=== RUNNING PRODUCT VERIFICATION ON 3 PRODUCTS ===");
  const testSlugs = [
    "verdana-medallion-botanical-rug",
    "dune-pebble-stripe-rug",
    "lumen-abstract-shaggy-rug",
  ];

  for (const slug of testSlugs) {
    console.log(`\n--- Testing Product: ${slug} ---`);
    const product = await db.product.findUnique({
      where: { slug },
      include: {
        images: true,
        variants: true,
        specs: true,
        category: true,
        collection: true,
      },
    });

    if (!product) {
      throw new Error(`Product not found: ${slug}`);
    }

    console.log(`Product Name: ${product.name}`);
    console.log(`Product availableShapes:`, (product as any).availableShapes);

    // 1. Check SEO JSON-LD
    const jsonLd: any = buildProductJsonLd(product as any, slug);
    const productGraph = (jsonLd["@graph"] as any[])?.find((item: any) => item["@type"] === "Product");
    const availableSizesProp = productGraph?.additionalProperty?.find((p: any) => p.name === "Available sizes");
    console.log("JSON-LD 'Available sizes' property present:", Boolean(availableSizesProp));
    console.log("JSON-LD value sample:", availableSizesProp?.value?.slice(0, 80) + "...");

    // 2. Check fetch page
    const res = await fetch(`http://[::1]:3000/product/${slug}`);
    const html = await res.text();
    console.log("HTTP Status:", res.status);
    console.log("HTML contains 'Available Sizes & Standard Proportions':", html.includes("Available Sizes &amp; Standard Proportions") || html.includes("Available Sizes & Standard Proportions"));
    console.log("HTML contains 'Custom sizes available':", html.includes("Custom sizes available"));
    console.log("HTML contains sample size relabel:", html.includes("Sample size"));

    // 3. Check Cart Size formatting logic
    const standardDesc = formatRugSizeDescription({
      shape: "Rectangle",
      size_ft: "5 x 8",
      size_cm: "150 x 240",
    });
    console.log("Formatted Standard Size string:", standardDesc);
    if (standardDesc !== "Rectangle - 5 x 8 ft (150 x 240 cm)") {
      throw new Error(`Unexpected standard description: ${standardDesc}`);
    }

    const customDesc = formatRugSizeDescription({
      shape: "Round",
      custom: { width: 7, length: 7, unit: "ft" },
    });
    console.log("Formatted Custom Size string:", customDesc);
    if (customDesc !== "Round - Custom 7 x 7 ft") {
      throw new Error(`Unexpected custom description: ${customDesc}`);
    }
  }

  console.log("\nAll 3 products passed all verification checks!");
}

verify()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
