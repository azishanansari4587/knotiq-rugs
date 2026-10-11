const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const products = await prisma.product.findMany({
    where: { isArchived: false },
    include: {
      specs: true,
      images: { take: 3 },
      category: true,
      collection: true,
    },
    take: 5,
  });

  const totalProducts = await prisma.product.count({ where: { isArchived: false } });
  const totalCategories = await prisma.category.count();
  const totalCollections = await prisma.collection.count({ where: { isActive: true } });
  const totalBlogPosts = await prisma.blogPost.count({ where: { isPublished: true } }).catch(() => 0);
  const totalOffers = await prisma.offer.count({ where: { isActive: true } }).catch(() => 0);

  console.log(JSON.stringify({
    counts: {
      totalProducts,
      totalCategories,
      totalCollections,
      totalBlogPosts,
      totalOffers,
    },
    sampleProduct: products[0] || null,
  }, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
