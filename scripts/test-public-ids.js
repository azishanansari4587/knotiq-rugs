const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function getPublicId(url) {
  if (!url || typeof url !== 'string') return null;
  // Match after /upload/ (skipping potential transformations and version v1234567/) up to extension
  // e.g. /upload/v1791297881/m57f88fkc8vdxx7er7lq.png -> m57f88fkc8vdxx7er7lq
  // or /upload/f_auto,q_auto/v1791046156/jumrpl3fhzl1xsbluedh.png -> jumrpl3fhzl1xsbluedh
  // or /upload/v1774041443/catalogues/gjr1wan7bjbjy978rg76.jpg -> catalogues/gjr1wan7bjbjy978rg76
  const cleanUrl = url.split('?')[0]; // remove query params
  const parts = cleanUrl.split('/upload/');
  if (parts.length < 2) return null;
  
  let afterUpload = parts[1];
  // split path segments
  const segments = afterUpload.split('/');
  // Filter out transformations (like f_auto, w_100, etc.) and versions (v123456)
  const filteredSegments = [];
  let foundVersionOrPath = false;
  
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (!foundVersionOrPath) {
      if (/^v\d+$/.test(seg)) {
        foundVersionOrPath = true;
        continue;
      }
      if (/^(f_|q_|w_|c_|h_|so_|vc_)/.test(seg) || seg.includes(',')) {
        // Transformation segment
        continue;
      }
      // If not transformation and not version, it's the start of folder/public_id
      foundVersionOrPath = true;
    }
    filteredSegments.push(seg);
  }

  const fullPath = filteredSegments.join('/');
  // remove file extension from last segment
  const dotIndex = fullPath.lastIndexOf('.');
  return dotIndex !== -1 ? fullPath.substring(0, dotIndex) : fullPath;
}

async function test() {
  const pImgs = await prisma.productImage.findMany({ take: 5 });
  console.log('Sample Product Images:');
  pImgs.forEach(i => console.log('URL:', i.url, '=> public_id:', getPublicId(i.url)));

  const cats = await prisma.category.findMany();
  console.log('\nCategories:');
  cats.forEach(c => console.log('Name:', c.name, '=> public_id:', getPublicId(c.imageUrl)));

  const cols = await prisma.collection.findMany();
  console.log('\nCollections:');
  cols.forEach(c => console.log('Name:', c.name, '=> public_id:', getPublicId(c.imageUrl)));

  const projs = await prisma.project.findMany();
  console.log('\nProjects:');
  projs.forEach(p => console.log('Title:', p.title, '=> public_id:', getPublicId(p.coverImage)));
}

test().finally(() => prisma.$disconnect());
