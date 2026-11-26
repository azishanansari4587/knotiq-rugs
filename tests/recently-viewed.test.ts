import test from "node:test";
import assert from "node:assert/strict";
import {
  mergeRecentlyViewedLists,
  MAX_RECENTLY_VIEWED,
} from "../lib/recently-viewed/storage";
import { RecentlyViewedItem } from "../lib/recently-viewed/types";

test("Recently Viewed - Storage & Deduplication Logic", async (t) => {
  await t.test("deduplicates products and keeps newest first", () => {
    const list: RecentlyViewedItem[] = [
      { productId: "prod-1", slug: "heriz-runner", viewedAt: "2026-11-20T10:00:00Z" },
      { productId: "prod-2", slug: "tabriz-medallion", viewedAt: "2026-11-21T10:00:00Z" },
    ];

    // Simulate re-viewing prod-1 at a later time
    const updatedView: RecentlyViewedItem = {
      productId: "prod-1",
      slug: "heriz-runner",
      viewedAt: "2026-11-26T12:00:00Z",
    };

    const merged = mergeRecentlyViewedLists([updatedView], list);

    assert.equal(merged.length, 2);
    assert.equal(merged[0].productId, "prod-1"); // Moved to front
    assert.equal(merged[0].viewedAt, "2026-11-26T12:00:00Z");
    assert.equal(merged[1].productId, "prod-2");
  });

  await t.test("strictly caps the list at MAX_RECENTLY_VIEWED (12 items)", () => {
    const items: RecentlyViewedItem[] = Array.from({ length: 20 }, (_, i) => ({
      productId: `prod-${i + 1}`,
      slug: `rug-${i + 1}`,
      viewedAt: new Date(Date.now() - (20 - i) * 60000).toISOString(),
    }));

    const merged = mergeRecentlyViewedLists(items, []);

    assert.equal(merged.length, MAX_RECENTLY_VIEWED);
    assert.equal(MAX_RECENTLY_VIEWED, 12);
    // Newest should be prod-20
    assert.equal(merged[0].productId, "prod-20");
  });

  await t.test("merges guest list into account list on login without duplicates", () => {
    const guestList: RecentlyViewedItem[] = [
      { productId: "prod-A", slug: "rug-a", viewedAt: "2026-11-26T10:00:00Z" },
      { productId: "prod-B", slug: "rug-b", viewedAt: "2026-11-26T09:00:00Z" },
    ];

    const accountList: RecentlyViewedItem[] = [
      { productId: "prod-B", slug: "rug-b", viewedAt: "2026-11-25T08:00:00Z" }, // older view of B
      { productId: "prod-C", slug: "rug-c", viewedAt: "2026-11-24T08:00:00Z" },
    ];

    const merged = mergeRecentlyViewedLists(guestList, accountList);

    assert.equal(merged.length, 3);
    assert.deepEqual(
      merged.map((m) => m.productId),
      ["prod-A", "prod-B", "prod-C"]
    );
    // Prod-B should carry the newer timestamp from guest session
    assert.equal(merged[1].viewedAt, "2026-11-26T09:00:00Z");
  });

  await t.test("handles malformed or empty items defensively", () => {
    const malformed = [
      null as any,
      undefined as any,
      { productId: "", slug: "", viewedAt: "" },
      { productId: "prod-valid", slug: "rug-valid", viewedAt: "2026-11-26T10:00:00Z" },
    ];

    const cleaned = mergeRecentlyViewedLists(malformed, []);
    assert.equal(cleaned.length, 1);
    assert.equal(cleaned[0].productId, "prod-valid");
  });
});
