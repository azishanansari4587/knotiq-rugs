import { PrismaClient } from "@prisma/client";

declare global {
    var prisma: PrismaClient | undefined;
}

function initPrisma(): PrismaClient {
    // In dev mode, if schema was updated while next dev was running, discard the stale cached instance
    if (globalThis.prisma && !(globalThis.prisma as any).tradeApplication) {
        try {
            globalThis.prisma.$disconnect?.();
        } catch {
            // ignore
        }
        globalThis.prisma = undefined;
    }

    if (!globalThis.prisma) {
        globalThis.prisma = new PrismaClient();
    }

    return globalThis.prisma;
}

export const db: PrismaClient = initPrisma();

/**
 * Returns a guaranteed Prisma instance with Trade models
 */
export function getTradeDb(): any {
    return initPrisma();
}

if (process.env.NODE_ENV !== "production") {
    globalThis.prisma = db;
}
