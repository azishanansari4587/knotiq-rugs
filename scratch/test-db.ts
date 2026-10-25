import { db } from "../lib/db";

async function main() {
    try {
        const tables = await db.$queryRaw`SHOW TABLES`;
        console.log("Database connected successfully! Tables count:", (tables as any[]).length);
        const contactCount = await db.contactInquiry.count();
        const customCount = await db.customInquiry.count();
        const wholesaleCount = await db.wholesaleInquiry.count();
        const tradeCount = await db.tradeApplication.count();
        const catalogueCount = await db.catalogueRequest.count();
        console.log({ contactCount, customCount, wholesaleCount, tradeCount, catalogueCount });
    } catch (e) {
        console.error(e);
    } finally {
        await db.$disconnect();
    }
}

main();
