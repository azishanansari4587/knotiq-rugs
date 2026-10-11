const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const p = await prisma.product.findFirst({
    include: {
      specs: true,
      images: true,
      category: true,
      collection: true,
      variants: { take: 2 }
    }
  });
  console.log("Product Name:", p?.name);
  console.log("Slug:", p?.slug);
  console.log("Specs count:", p?.specs?.length);
  console.log("Specs:", p?.specs?.map(s => `${s.name}: ${s.value}`));
  console.log("Meta fields:", { metaTitle: p?.metaTitle, metaDesc: p?.metaDesc });
  console.log("Images count:", p?.images?.length);
  console.log("First image:", p?.images?.[0]);
  console.log("Variants count:", p?.variants?.length);
  console.log("Options:", p?.options);
}

main().catch(console.error).finally(() => prisma.$disconnect());
