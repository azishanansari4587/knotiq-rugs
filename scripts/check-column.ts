import { db } from "../lib/db";

async function main() {
  console.log("Checking columns on Product table...");
  const columns: any = await db.$queryRawUnsafe(`
    SELECT COLUMN_NAME, DATA_TYPE, COLUMN_DEFAULT 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'Product' AND COLUMN_NAME = 'availableShapes';
  `);
  console.log("Current availableShapes column:", columns);
}

main().catch(console.error).finally(() => process.exit(0));
