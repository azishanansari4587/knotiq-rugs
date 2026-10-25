if (process.loadEnvFile) process.loadEnvFile('.env');
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
async function main() {
  const posts = await db.blogPost.findMany({
    select: { id: true, title: true, slug: true, isPublished: true, status: true, publishedAt: true }
  });
  console.log('Total blog posts in DB:', posts.length);
  console.log(posts);
}
main().catch(console.error).finally(() => db.$disconnect());
