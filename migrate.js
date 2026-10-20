// Cloudinary -> Cloudinary migration with folder-based organization (KnotiqRugs/...)
// Run: node --env-file=.env migrate.js

const fs = require("fs");
const path = require("path");
const https = require("https");
const cloudinary = require("cloudinary").v2;
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// Custom HTTPS Agent to prevent ECONNRESET & socket timeouts
const agent = new https.Agent({
  keepAlive: true,
  maxSockets: 25,
  keepAliveMsecs: 10000,
  timeout: 60000,
});

const {
  OLD_CLOUD_NAME, OLD_API_KEY, OLD_API_SECRET,
  NEW_CLOUD_NAME, NEW_API_KEY, NEW_API_SECRET,
  FOLDER_PREFIX,
} = process.env;

for (const [k, v] of Object.entries({ OLD_CLOUD_NAME, OLD_API_KEY, OLD_API_SECRET, NEW_CLOUD_NAME, NEW_API_KEY, NEW_API_SECRET })) {
  if (!v) {
    console.error(`Missing env: ${k}`);
    process.exit(1);
  }
}

const oldCfg = {
  cloud_name: OLD_CLOUD_NAME,
  api_key: OLD_API_KEY,
  api_secret: OLD_API_SECRET,
  agent,
  timeout: 60000,
};

const newCfg = {
  cloud_name: NEW_CLOUD_NAME,
  api_key: NEW_API_KEY,
  api_secret: NEW_API_SECRET,
  agent,
  timeout: 60000,
};

const RESOURCE_TYPES = ["image", "video", "raw"];
const CONCURRENCY = 2;
const MAX_RETRIES = 3;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function extractPublicIdFromUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const cleanUrl = url.split('?')[0];
  const parts = cleanUrl.split('/upload/');
  if (parts.length < 2) return null;
  
  const segments = parts[1].split('/');
  const filtered = [];
  let foundStart = false;
  
  for (const seg of segments) {
    if (!foundStart) {
      if (/^v\d+$/.test(seg)) {
        foundStart = true;
        continue;
      }
      if (/^(f_|q_|w_|c_|h_|so_|vc_)/.test(seg) || seg.includes(',')) {
        continue;
      }
      foundStart = true;
    }
    filtered.push(seg);
  }

  const fullPath = filtered.join('/');
  const dotIndex = fullPath.lastIndexOf('.');
  const base = dotIndex !== -1 ? fullPath.substring(0, dotIndex) : fullPath;
  return path.basename(base); // Just the file identifier
}

async function retryOperation(fn, description, maxRetries = MAX_RETRIES) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const isNetworkErr = err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT' || err.code === 'EAI_AGAIN' || (err.message && err.message.includes('ECONNRESET'));
      if (attempt < maxRetries && isNetworkErr) {
        console.warn(`[Retry ${attempt}/${maxRetries}] Network issue for ${description} (${err.code || err.message}). Retrying in ${attempt * 2}s...`);
        await sleep(attempt * 2000);
      } else {
        throw err;
      }
    }
  }
}

async function listAll(resourceType) {
  const items = [];
  let next_cursor;
  console.log(`Scanning ${resourceType} files from old account...`);
  
  do {
    const res = await retryOperation(
      () => cloudinary.api.resources({
        ...oldCfg,
        resource_type: resourceType,
        type: "upload",
        max_results: 100,
        next_cursor,
        ...(FOLDER_PREFIX ? { prefix: FOLDER_PREFIX } : {}),
      }),
      `list ${resourceType} (cursor: ${next_cursor || 'start'})`
    );

    if (res.resources && res.resources.length > 0) {
      items.push(...res.resources.map((r) => ({ ...r, resource_type: resourceType })));
      process.stdout.write(`  Found ${items.length} ${resourceType}s so far...\r`);
    }
    next_cursor = res.next_cursor;
  } while (next_cursor);

  console.log(`\n  Total ${resourceType}s found: ${items.length}`);
  return items;
}

async function getDatabaseClassification() {
  console.log("Analyzing database image references for folder categorization...");
  const categoryIds = new Set();
  const collectionIds = new Set();
  const productIds = new Set();
  const projectIds = new Set();

  try {
    const cats = await prisma.category.findMany();
    cats.forEach(c => {
      const id = extractPublicIdFromUrl(c.imageUrl);
      if (id) categoryIds.add(id);
    });

    const cols = await prisma.collection.findMany();
    cols.forEach(c => {
      const id = extractPublicIdFromUrl(c.imageUrl);
      if (id) collectionIds.add(id);
    });

    const pImgs = await prisma.productImage.findMany();
    pImgs.forEach(p => {
      const id = extractPublicIdFromUrl(p.url);
      if (id) productIds.add(id);
    });

    const projs = await prisma.project.findMany();
    projs.forEach(p => {
      const coverId = extractPublicIdFromUrl(p.coverImage);
      if (coverId) projectIds.add(coverId);
      if (Array.isArray(p.gallery)) {
        p.gallery.forEach(g => {
          const gId = extractPublicIdFromUrl(typeof g === 'string' ? g : g?.url);
          if (gId) projectIds.add(gId);
        });
      }
    });

    console.log(`Found mapped references:`);
    console.log(`  Categories: ${categoryIds.size}`);
    console.log(`  Collections: ${collectionIds.size}`);
    console.log(`  Products: ${productIds.size}`);
    console.log(`  Projects: ${projectIds.size}\n`);
  } catch (err) {
    console.warn("Could not query DB directly, falling back to heuristic categorization:", err.message);
  }

  return { categoryIds, collectionIds, productIds, projectIds };
}

function determineTargetFolder(r, dbMap) {
  const baseName = path.basename(r.public_id);

  if (r.resource_type === 'video') {
    return 'KnotiqRugs/videos';
  }
  if (dbMap.categoryIds.has(baseName) || r.public_id.includes('category') || r.public_id.includes('categories')) {
    return 'KnotiqRugs/categories';
  }
  if (dbMap.collectionIds.has(baseName) || r.public_id.includes('collection') || r.public_id.includes('collections')) {
    return 'KnotiqRugs/collections';
  }
  if (dbMap.productIds.has(baseName) || r.public_id.includes('product') || r.public_id.includes('products')) {
    return 'KnotiqRugs/products';
  }
  if (dbMap.projectIds.has(baseName) || r.public_id.includes('project') || r.public_id.includes('projects')) {
    return 'KnotiqRugs/projects';
  }
  return 'KnotiqRugs/general';
}

async function copyOne(r, targetFolder) {
  const baseName = path.basename(r.public_id);
  const targetPublicId = `${targetFolder}/${baseName}`;

  return retryOperation(
    () => cloudinary.uploader.upload(r.secure_url, {
      ...newCfg,
      public_id: targetPublicId,
      resource_type: r.resource_type,
      overwrite: true,
      tags: r.tags || [],
    }),
    `upload ${targetPublicId}`
  );
}

async function main() {
  console.log(`========================================`);
  console.log(`Cloudinary Folder-Based Migration`);
  console.log(`Target Hierarchy:`);
  console.log(`  - KnotiqRugs/categories/`);
  console.log(`  - KnotiqRugs/collections/`);
  console.log(`  - KnotiqRugs/products/`);
  console.log(`  - KnotiqRugs/videos/`);
  console.log(`  - KnotiqRugs/projects/`);
  console.log(`  - KnotiqRugs/general/`);
  console.log(`Old Cloud: ${OLD_CLOUD_NAME}`);
  console.log(`New Cloud: ${NEW_CLOUD_NAME}`);
  console.log(`========================================\n`);

  const dbMap = await getDatabaseClassification();

  // Reset or load map
  let done = [];
  let alreadyDoneOldIds = new Set();
  if (fs.existsSync("migration-map.json")) {
    try {
      const existing = JSON.parse(fs.readFileSync("migration-map.json", "utf8"));
      // Only keep records that have the KnotiqRugs folder
      done = existing.filter(d => d.new_public_id && d.new_public_id.startsWith("KnotiqRugs/"));
      alreadyDoneOldIds = new Set(done.map(d => d.old_public_id));
      if (done.length > 0) {
        console.log(`Resuming: ${done.length} assets already migrated into KnotiqRugs folders.\n`);
      }
    } catch {
      done = [];
    }
  }

  let all = [];
  for (const t of RESOURCE_TYPES) {
    try {
      const list = await listAll(t);
      all = all.concat(list);
    } catch (err) {
      console.error(`Failed to scan ${t}:`, err.message || err);
    }
  }
  console.log(`\nTotal assets in old account: ${all.length}`);

  const pending = all.filter(r => !alreadyDoneOldIds.has(r.public_id));
  console.log(`Remaining to upload: ${pending.length}\n`);

  if (pending.length === 0) {
    console.log("All assets are already migrated into KnotiqRugs folders! Nothing to do.");
    return;
  }

  const failed = [];
  let index = 0;

  async function worker() {
    while (index < pending.length) {
      const r = pending[index++];
      const currentNum = done.length + failed.length + 1;
      const targetFolder = determineTargetFolder(r, dbMap);
      try {
        const out = await copyOne(r, targetFolder);
        done.push({
          old_public_id: r.public_id,
          new_public_id: out.public_id,
          old_url: r.secure_url,
          new_url: out.secure_url,
          folder: targetFolder,
          resource_type: r.resource_type,
        });
        console.log(`[${currentNum}/${all.length}] OK   -> ${out.public_id}`);

        if (done.length % 10 === 0) {
          fs.writeFileSync("migration-map.json", JSON.stringify(done, null, 2));
        }
      } catch (e) {
        failed.push({ old_public_id: r.public_id, error: e.message || String(e) });
        console.error(`[${currentNum}/${all.length}] FAIL (${r.resource_type}) ${r.public_id}: ${e.message || e}`);
      }
      await sleep(150);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  fs.writeFileSync("migration-map.json", JSON.stringify(done, null, 2));
  fs.writeFileSync("migration-failed.json", JSON.stringify(failed, null, 2));

  console.log(`\n========================================`);
  console.log(`Folder Migration Finished!`);
  console.log(`Successfully Copied: ${done.length}`);
  console.log(`Failed: ${failed.length}`);
  console.log(`Progress saved to migration-map.json`);
  console.log(`========================================\n`);
}

main()
  .catch((e) => {
    console.error("Migration error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
