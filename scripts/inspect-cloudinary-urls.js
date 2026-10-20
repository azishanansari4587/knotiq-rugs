const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const oldCloudName = process.env.OLD_CLOUD_NAME || 'dp5e3rgbl';
  console.log(`Checking database for cloud name: ${oldCloudName}`);

  const counts = {};

  // ProductImage
  counts.productImages = await prisma.productImage.count({
    where: { url: { contains: oldCloudName } }
  });

  // Category
  counts.categories = await prisma.category.count({
    where: { imageUrl: { contains: oldCloudName } }
  });

  // Collection
  counts.collections = await prisma.collection.count({
    where: { imageUrl: { contains: oldCloudName } }
  });

  // Banner
  counts.banners = await prisma.banner.count({
    where: { imageUrl: { contains: oldCloudName } }
  });

  // Artisan
  counts.artisans = await prisma.artisan.count({
    where: { imageUrl: { contains: oldCloudName } }
  });

  // Project (coverImage)
  counts.projects = await prisma.project.count({
    where: { coverImage: { contains: oldCloudName } }
  });

  // Catalogue (coverImage, pdfUrl)
  counts.catalogues = await prisma.catalogue.count({
    where: {
      OR: [
        { coverImage: { contains: oldCloudName } },
        { pdfUrl: { contains: oldCloudName } }
      ]
    }
  });

  // BlogPost
  counts.blogPosts = await prisma.blogPost.count({
    where: { coverImage: { contains: oldCloudName } }
  });

  // Offer
  counts.offers = await prisma.offer.count({
    where: { image: { contains: oldCloudName } }
  });

  // RFQItem
  counts.rfqItems = await prisma.rFQItem.count({
    where: { productImage: { contains: oldCloudName } }
  });

  // TradeDocument
  counts.tradeDocuments = await prisma.tradeDocument.count({
    where: { fileUrl: { contains: oldCloudName } }
  });

  console.log("Records found with old cloud name:", counts);
}

main().catch(console.error).finally(() => prisma.$disconnect());
