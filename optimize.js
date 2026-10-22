// Cloudinary mein padi badi images ko compress + resize karke SAME public_id par overwrite karta hai.
// URL nahi badlega, bas stored file chhoti ho jayegi.
//
// Pehle dry run (safe, kuch change nahi hota):   node --env-file=.env optimize.js
// Asli optimize:
//   PowerShell: $env:DRY_RUN="false"; node --env-file=.env optimize.js
//   Bash / CMD: DRY_RUN=false node --env-file=.env optimize.js

const fs = require("fs");
const https = require("https");
const cloudinary = require("cloudinary").v2;

const agent = new https.Agent({
  keepAlive: true,
  maxSockets: 25,
  keepAliveMsecs: 10000,
  timeout: 60000,
});

const cloudName = process.env.CLOUD_NAME || process.env.NEW_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.API_KEY || process.env.NEW_API_KEY;
const apiSecret = process.env.API_SECRET || process.env.NEW_API_SECRET;

const {
  FOLDER_PREFIX,
  DRY_RUN = "false",
  MIN_BYTES = "300000",
  MAX_WIDTH = "2000",
  FORMAT = "webp", // Convert to WebP for massive PNG size-saving
} = process.env;

if (!cloudName || !apiKey || !apiSecret) {
  console.error("Missing Cloudinary credentials in .env (CLOUD_NAME/NEW_CLOUD_NAME, API_KEY/NEW_API_KEY, API_SECRET/NEW_API_SECRET)");
  process.exit(1);
}

const config = {
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  agent,
  timeout: 60000,
};

cloudinary.config(config);

const dry = DRY_RUN !== "false";
const minBytes = Number(MIN_BYTES);
const maxWidth = Number(MAX_WIDTH);
const CONCURRENCY = 3;

async function listImages() {
  const items = [];
  let next_cursor;
  process.stdout.write(`Scanning images from ${cloudName}... `);

  do {
    try {
      const res = await cloudinary.api.resources({
        ...config,
        resource_type: "image",
        type: "upload",
        max_results: 100,
        next_cursor,
        ...(FOLDER_PREFIX ? { prefix: FOLDER_PREFIX } : {}),
      });

      if (res.resources && res.resources.length > 0) {
        items.push(...res.resources);
        process.stdout.write(`(${items.length})... `);
      }
      next_cursor = res.next_cursor;
    } catch (err) {
      console.error("\nError listing images:", err.message);
      break;
    }
  } while (next_cursor);

  console.log(`\n  Total: ${items.length} images found.`);
  return items;
}

const mb = (b) => (b / 1048576).toFixed(2) + " MB";

async function main() {
  console.log(`========================================`);
  console.log(`Cloudinary Image Optimizer (In-Place Overwrite)`);
  console.log(`Target Cloud: ${cloudName}`);
  console.log(`Folder Prefix: ${FOLDER_PREFIX || "All folders"}`);
  console.log(`Thresholds: >= ${mb(minBytes)} OR width > ${maxWidth}px`);
  console.log(`Mode: ${dry ? "DRY RUN (no changes)" : "LIVE EXECUTION (overwrite original)"}`);
  console.log(`========================================\n`);

  const all = await listImages();
  const targets = all
    .filter((r) => r.bytes >= minBytes || r.width > maxWidth)
    .filter((r) => !["svg", "gif"].includes(r.format)); // Skip svg / animated gifs

  const totalBefore = targets.reduce((s, r) => s + (r.bytes || 0), 0);

  console.log(`Total images scanned: ${all.length}`);
  console.log(`Optimize hone layak (targets): ${targets.length}`);
  console.log(`In sab ka current total size: ${mb(totalBefore)}`);

  if (dry) {
    fs.writeFileSync(
      "optimize-plan.json",
      JSON.stringify(
        targets.map((r) => ({
          public_id: r.public_id,
          format: r.format,
          bytes: r.bytes,
          size: mb(r.bytes),
          width: r.width,
          height: r.height,
          url: r.secure_url,
        })),
        null,
        2
      )
    );
    console.log("\nDRY RUN: Kuch bhi change nahi hua.");
    console.log("List 'optimize-plan.json' mein save ho chuki hai.");
    console.log("\nAsli optimize run karne ke liye:");
    console.log('PowerShell : $env:DRY_RUN="false"; node --env-file=.env optimize.js');
    console.log('Bash / CMD : DRY_RUN=false node --env-file=.env optimize.js\n');
    return;
  }

  console.log(`\nStarting optimization for ${targets.length} images...\n`);
  const report = [];
  let index = 0;
  let saved = 0;

  async function worker() {
    while (index < targets.length) {
      const r = targets[index++];
      const currentNum = index;
      try {
        const out = await cloudinary.uploader.upload(r.secure_url, {
          ...config,
          public_id: r.public_id,
          overwrite: true,
          invalidate: true, // CDN cache purge
          resource_type: "image",
          ...(FORMAT ? { format: FORMAT } : {}),
          transformation: [{ width: maxWidth, crop: "limit", quality: "auto:good" }],
        });

        const diff = (r.bytes || 0) - (out.bytes || 0);
        saved += diff > 0 ? diff : 0;

        report.push({
          public_id: r.public_id,
          before: r.bytes,
          after: out.bytes,
          savedBytes: diff,
        });

        console.log(
          `[${currentNum}/${targets.length}] ${r.public_id}: ${mb(r.bytes)} -> ${mb(out.bytes)} (${diff > 0 ? `Saved ${mb(diff)}` : "Already optimal"})`
        );
      } catch (e) {
        report.push({ public_id: r.public_id, error: e.message || String(e) });
        console.error(`[${currentNum}/${targets.length}] FAIL ${r.public_id}: ${e.message || e}`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  fs.writeFileSync("optimize-report.json", JSON.stringify(report, null, 2));

  console.log(`\n========================================`);
  console.log(`Optimization Complete!`);
  console.log(`Total Bandwidth/Storage Bachat: ${mb(saved)}`);
  console.log(`Full report saved to optimize-report.json`);
  console.log(`========================================\n`);
}

main().catch((e) => {
  console.error("Optimizer error:", e.message || e);
  process.exit(1);
});
