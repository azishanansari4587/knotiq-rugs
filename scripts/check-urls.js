const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const categories = await prisma.category.findMany();
  console.log('Categories:', categories.map(c => ({ name: c.name, slug: c.slug })));
  const collections = await prisma.collection.findMany();
  console.log('Collections:', collections.map(c => ({ name: c.name, slug: c.slug })));
}

main().catch(console.error).finally(() => prisma.$disconnect());
