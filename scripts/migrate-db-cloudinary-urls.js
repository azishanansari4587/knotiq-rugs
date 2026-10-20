// Database Cloudinary URL migration script with KnotiqRugs folder support
// Run dry-run: node --env-file=.env scripts/migrate-db-cloudinary-urls.js --dry-run
// Run real update: node --env-file=.env scripts/migrate-db-cloudinary-urls.js

const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const OLD_CLOUD = process.env.OLD_CLOUD_NAME || 'dp5e3rgbl';
const NEW_CLOUD = process.env.NEW_CLOUD_NAME || 'ibqqiajv';
const isDryRun = process.argv.includes('--dry-run');

console.log(`\n========================================`);
console.log(`Cloudinary DB URL Folder Migration Tool`);
console.log(`Mode: ${isDryRun ? 'DRY RUN (no database changes)' : 'LIVE EXECUTION'}`);
console.log(`Old Cloud: ${OLD_CLOUD} -> New Cloud: ${NEW_CLOUD}`);
console.log(`Target Hierarchy: KnotiqRugs/(products|categories|collections|projects|videos|general)`);
console.log(`========================================\n`);

// Load migration-map.json if available
let urlMap = new Map();
if (fs.existsSync('migration-map.json')) {
  try {
    const raw = JSON.parse(fs.readFileSync('migration-map.json', 'utf8'));
    for (const item of raw) {
      if (item.old_public_id && item.new_url) {
        urlMap.set(path.basename(item.old_public_id), item);
      }
    }
    console.log(`Loaded ${urlMap.size} mapped items from migration-map.json.\n`);
  } catch (err) {
    console.warn("Could not read migration-map.json:", err.message);
  }
}

function convertUrlToFolder(oldUrl, folderName) {
  if (!oldUrl || typeof oldUrl !== 'string') return oldUrl;
  if (!oldUrl.includes(OLD_CLOUD)) return oldUrl;

  // Extract base public_id
  const cleanUrl = oldUrl.split('?')[0];
  const parts = cleanUrl.split('/upload/');
  if (parts.length < 2) {
    return oldUrl.replaceAll(`res.cloudinary.com/${OLD_CLOUD}`, `res.cloudinary.com/${NEW_CLOUD}`);
  }

  const beforeUpload = parts[0].replace(`res.cloudinary.com/${OLD_CLOUD}`, `res.cloudinary.com/${NEW_CLOUD}`);
  const segments = parts[1].split('/');
  
  // Find where version or filename starts
  const prefixSegments = [];
  const filenameSegments = [];
  let foundVersionOrFile = false;

  for (const seg of segments) {
    if (!foundVersionOrFile) {
      if (/^v\d+$/.test(seg)) {
        prefixSegments.push(seg);
        foundVersionOrFile = true;
        continue;
      }
      if (/^(f_|q_|w_|c_|h_|so_|vc_)/.test(seg) || seg.includes(',')) {
        prefixSegments.push(seg);
        continue;
      }
      foundVersionOrFile = true;
    }
    filenameSegments.push(seg);
  }

  const rawFilename = filenameSegments.join('/');
  const baseName = path.basename(rawFilename); // e.g. "m57f88fkc8vdxx7er7lq.png"

  // Check if we have exact match in migration map
  const idOnly = baseName.lastIndexOf('.') !== -1 ? baseName.substring(0, baseName.lastIndexOf('.')) : baseName;
  const mapped = urlMap.get(idOnly);
  if (mapped && mapped.new_url) {
    // If the original URL had query params or transformations, preserve them
    const newBase = mapped.new_url;
    return oldUrl.includes('?') ? `${newBase}?${oldUrl.split('?')[1]}` : newBase;
  }

  // Construct target URL with folder
  const prefixPath = prefixSegments.length > 0 ? prefixSegments.join('/') + '/' : '';
  const newPath = `${folderName}/${baseName}`;
  const query = oldUrl.includes('?') ? `?${oldUrl.split('?')[1]}` : '';

  return `${beforeUpload}/upload/${prefixPath}${newPath}${query}`;
}

async function migrate() {
  let totalUpdated = 0;

  // 1. ProductImage -> KnotiqRugs/products
  const productImages = await prisma.productImage.findMany({
    where: { url: { contains: OLD_CLOUD } }
  });
  console.log(`Found ${productImages.length} ProductImages to migrate to KnotiqRugs/products`);
  for (const img of productImages) {
    const newUrl = convertUrlToFolder(img.url, 'KnotiqRugs/products');
    if (!isDryRun) {
      await prisma.productImage.update({
        where: { id: img.id },
        data: { url: newUrl }
      });
    }
    totalUpdated++;
  }

  // 2. Category -> KnotiqRugs/categories
  const categories = await prisma.category.findMany({
    where: { imageUrl: { contains: OLD_CLOUD } }
  });
  console.log(`Found ${categories.length} Categories to migrate to KnotiqRugs/categories`);
  for (const cat of categories) {
    const newUrl = convertUrlToFolder(cat.imageUrl, 'KnotiqRugs/categories');
    if (!isDryRun) {
      await prisma.category.update({
        where: { id: cat.id },
        data: { imageUrl: newUrl }
      });
    }
    totalUpdated++;
  }

  // 3. Collection -> KnotiqRugs/collections
  const collections = await prisma.collection.findMany({
    where: { imageUrl: { contains: OLD_CLOUD } }
  });
  console.log(`Found ${collections.length} Collections to migrate to KnotiqRugs/collections`);
  for (const col of collections) {
    const newUrl = convertUrlToFolder(col.imageUrl, 'KnotiqRugs/collections');
    if (!isDryRun) {
      await prisma.collection.update({
        where: { id: col.id },
        data: { imageUrl: newUrl }
      });
    }
    totalUpdated++;
  }

  // 4. Projects -> KnotiqRugs/projects
  const projects = await prisma.project.findMany();
  let projCount = 0;
  for (const proj of projects) {
    let changed = false;
    let newCover = proj.coverImage;
    if (proj.coverImage && proj.coverImage.includes(OLD_CLOUD)) {
      newCover = convertUrlToFolder(proj.coverImage, 'KnotiqRugs/projects');
      changed = true;
    }

    let newGallery = proj.gallery;
    if (proj.gallery) {
      const rawGallery = JSON.stringify(proj.gallery);
      if (rawGallery.includes(OLD_CLOUD)) {
        if (Array.isArray(proj.gallery)) {
          newGallery = proj.gallery.map(item => {
            if (typeof item === 'string') return convertUrlToFolder(item, 'KnotiqRugs/projects');
            if (item && item.url) return { ...item, url: convertUrlToFolder(item.url, 'KnotiqRugs/projects') };
            return item;
          });
        } else {
          newGallery = JSON.parse(rawGallery.replaceAll(`res.cloudinary.com/${OLD_CLOUD}`, `res.cloudinary.com/${NEW_CLOUD}`));
        }
        changed = true;
      }
    }

    if (changed) {
      if (!isDryRun) {
        await prisma.project.update({
          where: { id: proj.id },
          data: { coverImage: newCover, gallery: newGallery }
        });
      }
      projCount++;
      totalUpdated++;
    }
  }
  console.log(`Found ${projCount} Projects to migrate to KnotiqRugs/projects`);

  // 5. Settings -> KnotiqRugs/general
  const settings = await prisma.settings.findMany();
  for (const s of settings) {
    let changed = false;
    let newHeroUrl = s.heroImageUrl;
    let newHeroImages = s.heroImages;

    if (s.heroImageUrl && s.heroImageUrl.includes(OLD_CLOUD)) {
      newHeroUrl = convertUrlToFolder(s.heroImageUrl, 'KnotiqRugs/general');
      changed = true;
    }
    if (s.heroImages && s.heroImages.includes(OLD_CLOUD)) {
      newHeroImages = convertUrlToFolder(s.heroImages, 'KnotiqRugs/general');
      changed = true;
    }

    if (changed) {
      if (!isDryRun) {
        await prisma.settings.update({
          where: { id: s.id },
          data: { heroImageUrl: newHeroUrl, heroImages: newHeroImages }
        });
      }
      totalUpdated++;
    }
  }

  console.log(`\n========================================`);
  console.log(`DB Migration ${isDryRun ? 'Dry-Run ' : ''}Finished! Total database fields updated: ${totalUpdated}`);
  console.log(`========================================\n`);
}

migrate()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
