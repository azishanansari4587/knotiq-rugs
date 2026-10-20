const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  if (!fs.existsSync('migration-map.json')) {
    console.log('No migration-map.json found.');
    return;
  }
  const map = JSON.parse(fs.readFileSync('migration-map.json', 'utf8'));
  console.log(`Total files copied to new account so far: ${map.length}`);
  
  const folders = {};
  for (const m of map) {
    folders[m.folder] = (folders[m.folder] || 0) + 1;
  }
  console.log('Folder breakdown:', folders);

  const pImgs = await prisma.productImage.findMany();
  const cats = await prisma.category.findMany();
  const cols = await prisma.collection.findMany();

  const mapNewUrls = new Set(map.map(m => m.old_public_id));
  
  let pDone = pImgs.filter(p => [...mapNewUrls].some(id => p.url.includes(id))).length;
  let cDone = cats.filter(c => [...mapNewUrls].some(id => c.imageUrl && c.imageUrl.includes(id))).length;
  let colDone = cols.filter(c => [...mapNewUrls].some(id => c.imageUrl && c.imageUrl.includes(id))).length;

  console.log(`\nDatabase Status:`);
  console.log(`- Products: ${pDone} / ${pImgs.length} copied`);
  console.log(`- Categories: ${cDone} / ${cats.length} copied`);
  console.log(`- Collections: ${colDone} / ${cols.length} copied`);
}

check().catch(console.error).finally(() => prisma.$disconnect());
