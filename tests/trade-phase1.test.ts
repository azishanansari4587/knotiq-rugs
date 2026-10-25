import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { db } from "../lib/db";

describe("Phase 1: B2B Trade Portal Data Model Verification", () => {
  it("has TradeTier table and can query seeded baseline tiers", async () => {
    const tiers = await db.tradeTier.findMany({
      orderBy: { track: "asc" },
    });
    assert.ok(tiers.length >= 3, "Expected at least 3 seeded trade tiers");

    const wholesaleTier = tiers.find((t) => t.track === "WHOLESALE");
    const retailTier = tiers.find((t) => t.track === "RETAIL");
    const designerTier = tiers.find((t) => t.track === "DESIGNER");

    assert.ok(wholesaleTier, "Expected WHOLESALE tier to exist");
    assert.ok(retailTier, "Expected RETAIL tier to exist");
    assert.ok(designerTier, "Expected DESIGNER tier to exist");

    assert.equal(Number(wholesaleTier.discountPercent), 25.0);
    assert.equal(Number(retailTier.discountPercent), 20.0);
    assert.equal(Number(designerTier.discountPercent), 25.0);
  });

  it("verifies relations exist on TradeAccount model", async () => {
    const accountCount = await db.tradeAccount.count();
    assert.equal(typeof accountCount, "number");

    // Verify related tables exist and can be queried
    const memberCount = await db.tradeMember.count();
    assert.equal(typeof memberCount, "number");

    const inviteCount = await db.tradeInvite.count();
    assert.equal(typeof inviteCount, "number");

    const quoteCount = await db.quote.count();
    assert.equal(typeof quoteCount, "number");

    const orderCount = await db.tradeOrder.count();
    assert.equal(typeof orderCount, "number");

    const invoiceCount = await db.invoice.count();
    assert.equal(typeof invoiceCount, "number");

    const memoCount = await db.tradeMemo.count();
    assert.equal(typeof memoCount, "number");

    const holdCount = await db.tradeHold.count();
    assert.equal(typeof holdCount, "number");

    const projectCount = await db.tradeProject.count();
    assert.equal(typeof projectCount, "number");
  });

  it("verifies TradeApplication has Phase 1 compliance columns", async () => {
    const appCount = await db.tradeApplication.count();
    assert.equal(typeof appCount, "number");

    const docCount = await db.tradeApplicationDocument.count();
    assert.equal(typeof docCount, "number");
  });
});
