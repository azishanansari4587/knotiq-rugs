import { db } from "../lib/db";

async function main() {
  console.log("Starting idempotent migration for availableShapes...");

  // 1. Check if column exists
  const checkCol: any = await db.$queryRawUnsafe(`
    SELECT COLUMN_NAME 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Product' AND COLUMN_NAME = 'availableShapes';
  `);

  if (!Array.isArray(checkCol) || checkCol.length === 0) {
    console.log("Column availableShapes does not exist. Adding column...");
    await db.$executeRawUnsafe(`
      ALTER TABLE \`Product\` ADD COLUMN \`availableShapes\` JSON NULL;
    `);
    console.log("Added availableShapes column successfully.");
  } else {
    console.log("Column availableShapes already exists in Product table.");
  }

  // 2. Backfill: set availableShapes to all 3 shapes for products where it's NULL or empty
  const defaultShapesJson = JSON.stringify(["Rectangle", "Round", "Runner"]);
  
  // Count how many products need backfill
  const nullProducts: any = await db.$queryRawUnsafe(`
    SELECT COUNT(*) as count FROM \`Product\` WHERE \`availableShapes\` IS NULL;
  `);
  const countToBackfill = Number(nullProducts[0]?.count || 0);
  console.log(`Products needing backfill: ${countToBackfill}`);

  const updateResult = await db.$executeRawUnsafe(`
    UPDATE \`Product\` 
    SET \`availableShapes\` = '${defaultShapesJson}' 
    WHERE \`availableShapes\` IS NULL;
  `);
  console.log(`Backfilled rows: ${updateResult}`);

  // Total products check
  const allProducts: any = await db.$queryRawUnsafe(`
    SELECT COUNT(*) as total, 
           SUM(CASE WHEN \`availableShapes\` IS NOT NULL THEN 1 ELSE 0 END) as withShapes
    FROM \`Product\`;
  `);
  console.log("Product counts:", allProducts[0]);
}

main()
  .catch((e) => {
    console.error("Migration failed:", e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
