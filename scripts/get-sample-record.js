const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const sample = await prisma.product.findFirst({
    where: { slug: "verdana-medallion-botanical-rug" },
    include: {
      category: { select: { name: true, slug: true } },
      collection: { select: { name: true, slug: true } },
      images: { select: { url: true, altText: true, isMain: true } },
    },
  });

  const all = await prisma.product.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      metaTitle: true,
      metaDesc: true,
      material: true,
      construction: true,
      shippingReturnsDetails: true,
      faq: true,
    },
  });

  console.log("SAMPLE_PRODUCT_JSON_START");
  console.log(JSON.stringify(sample, null, 2));
  console.log("SAMPLE_PRODUCT_JSON_END");

  console.log("\nTotal products in catalog:", all.length);
}

main().finally(() => prisma.$disconnect());
