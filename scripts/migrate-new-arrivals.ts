import { db } from "../lib/db";

async function main() {
  try {
    const columns: any = await db.$queryRawUnsafe(`SHOW COLUMNS FROM \`Product\` LIKE 'isNewArrival'`);
    if (!Array.isArray(columns) || columns.length === 0) {
      console.log("Adding isNewArrival column to Product table...");
      await db.$executeRawUnsafe(`
        ALTER TABLE \`Product\` 
        ADD COLUMN \`isNewArrival\` BOOLEAN NOT NULL DEFAULT 0;
      `);
      console.log("Successfully added isNewArrival column.");
    } else {
      console.log("Column isNewArrival already exists on Product.");
    }

    // Also verify if there is an index we should add
    await db.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS \`Product_isNewArrival_idx\` ON \`Product\`(\`isNewArrival\`);
    `).catch(() => {
      // In MySQL, CREATE INDEX IF NOT EXISTS might not be supported in older versions, so catch if index exists
    });
    
    console.log("Migration completed.");
  } catch (error) {
    console.error("Migration error:", error);
  } finally {
    process.exit(0);
  }
}

main();
