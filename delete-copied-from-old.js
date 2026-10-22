// PURANE Cloudinary se sirf wahi files delete karta hai jo NAYE Cloudinary mein pahunch chuki hain
// (same type + same public_id / KnotiqRugs folder). Jo file naye account mein nahi mili, wo purane mein safe rehti hai.
//
// Step 1 (safe dry-run, kuch delete nahi hoga):
//   node --env-file=.env delete-copied-from-old.js
//
// Step 2 (asli delete):
//   PowerShell: $env:CONFIRM="DELETE"; node --env-file=.env delete-copied-from-old.js
//   Bash / CMD: CONFIRM=DELETE node --env-file=.env delete-copied-from-old.js

const fs = require("fs");
const path = require("path");
const https = require("https");
const cloudinary = require("cloudinary").v2;

const agent = new https.Agent({
  keepAlive: true,
  maxSockets: 25,
  keepAliveMsecs: 10000,
  timeout: 60000,
});

const {
  OLD_CLOUD_NAME,
  OLD_API_KEY,
  OLD_API_SECRET,
  NEW_CLOUD_NAME,
  NEW_API_KEY,
  NEW_API_SECRET,
  FOLDER_PREFIX,
  CONFIRM,
} = process.env;

for (const [k, v] of Object.entries({
  OLD_CLOUD_NAME,
  OLD_API_KEY,
  OLD_API_SECRET,
  NEW_CLOUD_NAME,
  NEW_API_KEY,
  NEW_API_SECRET,
})) {
  if (!v) {
    console.error(`Missing env: ${k}`);
    process.exit(1);
  }
}

if (OLD_CLOUD_NAME === NEW_CLOUD_NAME) {
  console.error("OLD_CLOUD_NAME aur NEW_CLOUD_NAME same hain. Safety ke liye ruk raha hoon.");
  process.exit(1);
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

// Optional: Load migration-map.json if available
const mappedOldIds = new Set();
if (fs.existsSync("migration-map.json")) {
  try {
    const raw = JSON.parse(fs.readFileSync("migration-map.json", "utf8"));
    raw.forEach((m) => m.old_public_id && mappedOldIds.add(m.old_public_id));
  } catch {}
}

async function listAll(cfg, resourceType, prefix) {
  const items = [];
  let next_cursor;
  process.stdout.write(`Scanning ${resourceType} from ${cfg.cloud_name}... `);

  do {
    try {
      const res = await cloudinary.api.resources({
        ...cfg,
        resource_type: resourceType,
        type: "upload",
        max_results: 100, // 100 prevents ECONNRESET socket drops
        next_cursor,
        ...(prefix ? { prefix } : {}),
      });

      if (res.resources && res.resources.length > 0) {
        items.push(...res.resources.map((r) => ({
          public_id: r.public_id,
          resource_type: resourceType,
          bytes: r.bytes,
        })));
        process.stdout.write(`(${items.length})... `);
      }
      next_cursor = res.next_cursor;
    } catch (err) {
      console.error(`\nError listing ${resourceType} from ${cfg.cloud_name}:`, err.message);
      break;
    }
  } while (next_cursor);

  console.log(`\n  Total: ${items.length}`);
  return items;
}

const mb = (b) => (b / 1048576).toFixed(2) + " MB";

async function main() {
  console.log(`========================================`);
  console.log(`Cloudinary Delete Copied Files From Old Account`);
  console.log(`Old Account (Source): ${OLD_CLOUD_NAME}`);
  console.log(`New Account (Destination): ${NEW_CLOUD_NAME}`);
  console.log(`========================================\n`);

  let oldAll = [];
  let newAll = [];

  for (const t of ["image", "video", "raw"]) {
    oldAll = oldAll.concat(await listAll(oldCfg, t, FOLDER_PREFIX));
    newAll = newAll.concat(await listAll(newCfg, t));
  }

  // Build lookup sets for new account:
  // 1. Exact public_id: e.g. "image:m57f88fkc8vdxx7er7lq"
  // 2. Basename: e.g. "image:m57f88fkc8vdxx7er7lq" for "KnotiqRugs/products/m57f88fkc8vdxx7er7lq"
  const inNewExact = new Set();
  const inNewBase = new Set();

  for (const r of newAll.filter((r) => r.bytes > 0)) {
    inNewExact.add(`${r.resource_type}:${r.public_id}`);
    inNewBase.add(`${r.resource_type}:${path.basename(r.public_id)}`);
  }

  const isCopiedToNew = (r) => {
    const exactKey = `${r.resource_type}:${r.public_id}`;
    const baseKey = `${r.resource_type}:${path.basename(r.public_id)}`;
    return inNewExact.has(exactKey) || inNewBase.has(baseKey);
  };

  const copied = oldAll.filter((r) => isCopiedToNew(r));
  const notCopied = oldAll.filter((r) => !isCopiedToNew(r));

  console.log(`\nResults:`);
  console.log(`----------------------------------------`);
  console.log(`Purane account mein total files           : ${oldAll.length}`);
  console.log(`Naye account mein total files             : ${newAll.length}`);
  console.log(`Naye mein mil chuki (purane se delete hongi): ${copied.length} (${mb(copied.reduce((s, r) => s + (r.bytes || 0), 0))})`);
  console.log(`Naye mein NAHI mili (purane mein safe rahengi): ${notCopied.length}`);
  console.log(`----------------------------------------\n`);

  fs.writeFileSync(
    "delete-old-plan.json",
    JSON.stringify(
      {
        toDeleteCount: copied.length,
        keptCount: notCopied.length,
        toDelete: copied.map((c) => ({ public_id: c.public_id, resource_type: c.resource_type, size: mb(c.bytes || 0) })),
        kept: notCopied.map((k) => ({ public_id: k.public_id, resource_type: k.resource_type, size: mb(k.bytes || 0) })),
      },
      null,
      2
    )
  );

  if (CONFIRM !== "DELETE") {
    console.log("DRY RUN: Kuch bhi delete nahi hua hai.");
    console.log("Details 'delete-old-plan.json' mein save ho chuki hain.");
    console.log("\nAgar delete karna chahte ho to ye command run karo:");
    console.log('PowerShell : $env:CONFIRM="DELETE"; node --env-file=.env delete-copied-from-old.js');
    console.log('Bash / CMD : CONFIRM=DELETE node --env-file=.env delete-copied-from-old.js\n');
    return;
  }

  console.log(`CONFIRM=DELETE received! Purane account se ${copied.length} files delete ho rahi hain...\n`);

  let deleted = 0;
  for (const type of ["image", "video", "raw"]) {
    const ids = copied.filter((r) => r.resource_type === type).map((r) => r.public_id);
    for (let i = 0; i < ids.length; i += 100) {
      const batch = ids.slice(i, i + 100);
      try {
        await cloudinary.api.delete_resources(batch, {
          ...oldCfg,
          resource_type: type,
          type: "upload",
          invalidate: true,
        });
        deleted += batch.length;
        console.log(`Deleted [${deleted}/${copied.length}] (${type}) from old account`);
      } catch (err) {
        console.error(`Error deleting batch (${type}):`, err.message);
      }
    }
  }

  console.log(`\n========================================`);
  console.log(`Done: Purane account se ${deleted} files successfully delete ho gayi.`);
  console.log(`========================================\n`);
}

main().catch((e) => {
  console.error("Script error:", e.message || e);
  process.exit(1);
});
