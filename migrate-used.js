// Sirf wahi images/videos naye Cloudinary mein copy karta hai jo tumhare Knotiq database mein use ho rahi hain.
// Purane account ki baaki purani files ko touch nahi karta.
//
// Run: node --env-file=.env migrate-used.js
// Optional flags in .env:
//   OPTIMIZE=true (default: images max 1600px + q_auto)
//   DRY_RUN=true  (sirf list dikhata hai, upload nahi karta)

const fs = require("fs");
const path = require("path");
const cloudinary = require("cloudinary").v2;
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const {
  OLD_CLOUD_NAME,
  NEW_CLOUD_NAME,
  NEW_API_KEY,
  NEW_API_SECRET,
  DB_EXPORT_DIR = "db-export",
  OPTIMIZE = "true",
  DRY_RUN = "false",
} = process.env;

for (const [k, v] of Object.entries({ OLD_CLOUD_NAME, NEW_CLOUD_NAME, NEW_API_KEY, NEW_API_SECRET })) {
  if (!v) {
    console.error(`Missing env: ${k}`);
    process.exit(1);
  }
}

cloudinary.config({
  cloud_name: NEW_CLOUD_NAME,
  api_key: NEW_API_KEY,
  api_secret: NEW_API_SECRET,
});

const optimize = OPTIMIZE !== "false";
const dry = DRY_RUN === "true";
const CONCURRENCY = 3;

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
  );
}

const TRANSFORM_SEG = /^[a-z]{1,4}_[^,/]+(,[a-z]{1,4}_[^,/]+)*$/;

function parseUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const url = rawUrl.replace(/[\\"'>\]\)]+$/, '').split('?')[0].split('#')[0];
  const m = url.match(/res\.cloudinary\.com\/[^/]+\/(image|video|raw)\/upload\/(.+)$/);
  if (!m) return null;
  const resource_type = m[1];
  let segs = m[2].split('/');
  while (segs.length > 1 && (TRANSFORM_SEG.test(segs[0]) || segs[0].includes(',') || /^(so_|vc_|f_|q_|w_|c_|h_)/.test(segs[0])) && !/^v\d+$/.test(segs[0])) {
    segs.shift();
  }
  let version = null;
  if (segs.length > 1 && /^v\d+$/.test(segs[0])) version = segs.shift();
  let idWithExt = segs.map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  }).join('/');
  const public_id = resource_type === 'raw' ? idWithExt : idWithExt.replace(/\.[A-Za-z0-9]+$/, '');
  if (!public_id || public_id === 'so_0' || public_id === 'q_auto') return null;
  const cleanUrl = `https://res.cloudinary.com/${OLD_CLOUD_NAME}/${resource_type}/upload/${version ? version + '/' : ''}${segs.join('/')}`;
  return { resource_type, public_id, cleanUrl };
}

async function collectUsedUrls() {
  const urls = new Set();
  const urlRe = new RegExp(
    `https?://res\\.cloudinary\\.com/${OLD_CLOUD_NAME.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/(?:image|video|raw)/upload/[^\\s"'\\\\)<>,;]+`,
    "g"
  );

  // 1. Check if db-export directory exists
  if (fs.existsSync(DB_EXPORT_DIR)) {
    console.log(`Scanning export folder: ${DB_EXPORT_DIR}...`);
    const files = walk(DB_EXPORT_DIR);
    for (const f of files) {
      try {
        let text = fs.readFileSync(f, "utf8").replace(/\\\//g, "/");
        for (const u of text.match(urlRe) || []) urls.add(u);
      } catch {}
    }
  }

  // 2. Fetch directly from live database
  try {
    console.log("Scanning live MySQL database for used URLs...");
    const pImgs = await prisma.productImage.findMany();
    pImgs.forEach((p) => p.url && urls.add(p.url));

    const cats = await prisma.category.findMany();
    cats.forEach((c) => c.imageUrl && urls.add(c.imageUrl));

    const cols = await prisma.collection.findMany();
    cols.forEach((c) => c.imageUrl && urls.add(c.imageUrl));

    const projs = await prisma.project.findMany();
    projs.forEach((p) => {
      if (p.coverImage) urls.add(p.coverImage);
      if (Array.isArray(p.gallery)) {
        p.gallery.forEach((g) => {
          const u = typeof g === "string" ? g : g?.url;
          if (u) urls.add(u);
        });
      }
    });

    const settings = await prisma.settings.findMany();
    settings.forEach((s) => {
      if (s.heroImageUrl) urls.add(s.heroImageUrl);
      if (s.heroImages) urls.add(s.heroImages);
    });
  } catch (err) {
    console.warn("Live DB scan notice:", err.message);
  }

  // 3. Scan codebase for hardcoded static assets (e.g. CraftVideoShowcase, ShopByRoom, about)
  const codeFiles = [
    "components/home/CraftVideoShowcase.tsx",
    "components/home/ShopByRoom.tsx",
    "components/frontend/RugsClient.tsx",
    "app/(shop)/about/page.tsx",
  ];
  for (const cf of codeFiles) {
    if (fs.existsSync(cf)) {
      try {
        const text = fs.readFileSync(cf, "utf8");
        for (const u of text.match(urlRe) || []) urls.add(u);
      } catch {}
    }
  }

  return Array.from(urls);
}

function getFolderForAsset(publicId, resourceType) {
  if (resourceType === "video") return "KnotiqRugs/videos";
  if (publicId.includes("category")) return "KnotiqRugs/categories";
  if (publicId.includes("collection")) return "KnotiqRugs/collections";
  if (publicId.includes("project")) return "KnotiqRugs/projects";
  return "KnotiqRugs/products";
}

async function main() {
  console.log(`========================================`);
  console.log(`Cloudinary 'Only-Used' Assets Migration`);
  console.log(`Old Cloud: ${OLD_CLOUD_NAME}`);
  console.log(`New Cloud: ${NEW_CLOUD_NAME}`);
  console.log(`Optimize: ${optimize}`);
  console.log(`========================================\n`);

  const rawUrls = await collectUsedUrls();
  const found = new Map();

  for (const url of rawUrls) {
    const p = parseUrl(url);
    if (!p) continue;
    const key = `${p.resource_type}:${p.public_id}`;
    if (!found.has(key)) found.set(key, p);
  }

  const items = [...found.values()];
  const byType = items.reduce((a, r) => ((a[r.resource_type] = (a[r.resource_type] || 0) + 1), a), {});
  console.log(`\nFound ${items.length} active unique Cloudinary files currently used by Knotiq:`, byType);
  fs.writeFileSync("used-assets.json", JSON.stringify(items, null, 2));

  if (dry) {
    console.log("DRY RUN: Upload skipped. List saved to used-assets.json.");
    return;
  }

  const done = [];
  const failed = [];
  let i = 0;

  async function worker() {
    while (i < items.length) {
      const r = items[i++];
      try {
        // Organize into proper KnotiqRugs subfolder
        const folder = getFolderForAsset(r.public_id, r.resource_type);
        const targetId = r.public_id.startsWith("KnotiqRugs/") ? r.public_id : `${folder}/${path.basename(r.public_id)}`;

        const opts = {
          public_id: targetId,
          resource_type: r.resource_type,
          overwrite: false,
        };
        if (optimize && r.resource_type === "image") {
          opts.transformation = [{ width: 1600, height: 1600, crop: "limit", quality: "auto:good" }];
        }
        const out = await cloudinary.uploader.upload(r.cleanUrl, opts);
        done.push({
          old_public_id: r.public_id,
          new_public_id: out.public_id,
          old_url: r.cleanUrl,
          new_url: out.secure_url,
          bytes: out.bytes,
        });
        console.log(`[${done.length + failed.length}/${items.length}] OK   ${r.resource_type} -> ${out.public_id}`);
      } catch (e) {
        failed.push({ ...r, error: e.message || String(e) });
        console.error(`[${done.length + failed.length}/${items.length}] FAIL ${r.public_id}: ${e.message || e}`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  fs.writeFileSync("migration-map.json", JSON.stringify(done, null, 2));
  fs.writeFileSync("migration-failed.json", JSON.stringify(failed, null, 2));

  console.log(`\n========================================`);
  console.log(`Done: ${done.length} used files copied, ${failed.length} failed.`);
  console.log(`Mapped URLs saved to migration-map.json`);
  console.log(`========================================\n`);
}

main()
  .catch((e) => {
    console.error(e.message || e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
