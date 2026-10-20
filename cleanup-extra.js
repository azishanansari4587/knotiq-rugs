// NAYE Cloudinary account se woh sab images/videos/raw files delete karta hai
// jo Knotiq database mein use NAHI ho rahi (used-assets.json mein nahi hain).
//
// Step 1 (Safe Dry Run, kuch delete nahi hoga):
//   node --env-file=.env cleanup-extra.js
//
// Step 2 (Asli delete):
//   PowerShell: $env:CONFIRM="DELETE"; node --env-file=.env cleanup-extra.js
//   Bash/CMD:   CONFIRM=DELETE node --env-file=.env cleanup-extra.js

const fs = require("fs");
const path = require("path");
const cloudinary = require("cloudinary").v2;

const {
  NEW_CLOUD_NAME,
  NEW_API_KEY,
  NEW_API_SECRET,
  USED_FILE = "used-assets.json",
  CONFIRM,
} = process.env;

for (const [k, v] of Object.entries({ NEW_CLOUD_NAME, NEW_API_KEY, NEW_API_SECRET })) {
  if (!v) {
    console.error(`Missing env: ${k}`);
    process.exit(1);
  }
}

if (!fs.existsSync(USED_FILE)) {
  console.error(`${USED_FILE} nahi mili. Pehle migrate-used.js chalao (DRY_RUN=true) taaki list ban jaye.`);
  process.exit(1);
}

cloudinary.config({
  cloud_name: NEW_CLOUD_NAME,
  api_key: NEW_API_KEY,
  api_secret: NEW_API_SECRET,
});

const used = JSON.parse(fs.readFileSync(USED_FILE, "utf8"));
if (!Array.isArray(used) || used.length === 0) {
  console.error("Used list khali hai. Safety ke liye ruk raha hoon, kuch delete nahi karunga.");
  process.exit(1);
}

// Build normalized lookup sets for fast matching (both raw public_id and basename)
const keepBaseIds = new Set();
const keepFullKeys = new Set();

for (const r of used) {
  keepFullKeys.add(`${r.resource_type}:${r.public_id}`);
  const base = path.basename(r.public_id);
  keepBaseIds.add(`${r.resource_type}:${base}`);
}

async function listAll(resourceType) {
  const items = [];
  let next_cursor;
  console.log(`Scanning ${resourceType} files in new account (${NEW_CLOUD_NAME})...`);
  do {
    const res = await cloudinary.api.resources({
      resource_type: resourceType,
      type: "upload",
      max_results: 500,
      next_cursor,
    });
    if (res.resources && res.resources.length > 0) {
      items.push(...res.resources.map((r) => ({
        public_id: r.public_id,
        resource_type: resourceType,
        bytes: r.bytes,
      })));
      process.stdout.write(`  Found ${items.length} ${resourceType}s...\r`);
    }
    next_cursor = res.next_cursor;
  } while (next_cursor);
  console.log(`\n  Total ${resourceType}s: ${items.length}`);
  return items;
}

const mb = (b) => (b / 1048576).toFixed(2) + " MB";

function isAssetUsed(r) {
  const fullKey = `${r.resource_type}:${r.public_id}`;
  const baseKey = `${r.resource_type}:${path.basename(r.public_id)}`;
  return keepFullKeys.has(fullKey) || keepBaseIds.has(baseKey);
}

async function main() {
  console.log(`========================================`);
  console.log(`Cloudinary Unused Assets Cleanup`);
  console.log(`Target Cloud: ${NEW_CLOUD_NAME}`);
  console.log(`Used List: ${USED_FILE} (${used.length} active files)`);
  console.log(`========================================\n`);

  let all = [];
  for (const t of ["image", "video", "raw"]) {
    try {
      all = all.concat(await listAll(t));
    } catch (err) {
      console.warn(`Could not list ${t}:`, err.message);
    }
  }

  const toKeep = all.filter((r) => isAssetUsed(r));
  const toDelete = all.filter((r) => !isAssetUsed(r));
  const missing = used.filter((u) => {
    const uBase = path.basename(u.public_id);
    return !all.some((a) => a.resource_type === u.resource_type && (a.public_id === u.public_id || path.basename(a.public_id) === uBase));
  });

  const totalDeleteBytes = toDelete.reduce((s, r) => s + (r.bytes || 0), 0);

  console.log(`\nSummary:`);
  console.log(`----------------------------------------`);
  console.log(`Naye account mein total files : ${all.length}`);
  console.log(`Database ki used files (list) : ${used.length}`);
  console.log(`Rakhi jayengi (KEEP)          : ${toKeep.length}`);
  console.log(`Delete hongi (DELETE)         : ${toDelete.length} (${mb(totalDeleteBytes)})`);
  console.log(`Used list mein missing        : ${missing.length}`);
  console.log(`----------------------------------------\n`);

  fs.writeFileSync("cleanup-plan.json", JSON.stringify({
    toKeepCount: toKeep.length,
    toDeleteCount: toDelete.length,
    missingCount: missing.length,
    missing,
    toDelete: toDelete.map(d => ({ public_id: d.public_id, resource_type: d.resource_type, size: mb(d.bytes || 0) })),
  }, null, 2));

  if (missing.length > 0) {
    console.log("WARNING: Kuch used files naye account mein nahi mili (cleanup-plan.json mein 'missing').");
    console.log("Check cleanup-plan.json before proceeding.\n");
  }

  if (CONFIRM !== "DELETE") {
    console.log("DRY RUN MODE: Koi bhi file delete nahi hui hai.");
    console.log("List 'cleanup-plan.json' mein save ho chuki hai.");
    console.log("\nAgar delete karna chahte ho to ye command run karo:");
    console.log('PowerShell : $env:CONFIRM="DELETE"; node --env-file=.env cleanup-extra.js');
    console.log('Bash / CMD : CONFIRM=DELETE node --env-file=.env cleanup-extra.js\n');
    return;
  }

  console.log(`CONFIRM=DELETE received. Deleting ${toDelete.length} unused files now...\n`);
  let deleted = 0;
  for (const type of ["image", "video", "raw"]) {
    const ids = toDelete.filter((r) => r.resource_type === type).map((r) => r.public_id);
    for (let i = 0; i < ids.length; i += 100) {
      const batch = ids.slice(i, i + 100);
      try {
        await cloudinary.api.delete_resources(batch, {
          resource_type: type,
          type: "upload",
          invalidate: true,
        });
        deleted += batch.length;
        console.log(`Deleted [${deleted}/${toDelete.length}] (${type})`);
      } catch (err) {
        console.error(`Error deleting batch (${type}):`, err.message);
      }
    }
  }

  console.log(`\n========================================`);
  console.log(`Done: ${deleted} extra files successfully deleted.`);
  console.log(`Account is now 100% clean with only Knotiq active assets!`);
  console.log(`========================================\n`);
}

main().catch((e) => {
  console.error("Cleanup error:", e.message || e);
  process.exit(1);
});
