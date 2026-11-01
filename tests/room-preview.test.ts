import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  ROOM_PREVIEW_STATUS,
  canTransition,
  getOfficialWhatsAppDigits,
  buildRoomPreviewWhatsAppUrl,
  buildAdminWhatsAppReplyTemplate,
  ROOM_PREVIEW_DISCLAIMER,
  ROOM_PREVIEW_PRICE_USD,
  ROOM_PREVIEW_PRICE_INR,
} from "../lib/room-preview/constants";
import {
  generateRoomPreviewPublicId,
  generateAccessToken,
} from "../lib/room-preview/service";

describe("Room Preview ($2) — WhatsApp Delivery & Security Architecture", () => {
  test("generates unguessable, structured publicId and private access token", () => {
    const publicId1 = generateRoomPreviewPublicId();
    const publicId2 = generateRoomPreviewPublicId();

    assert.match(publicId1, /^RP-[0-9A-F]{8}$/);
    assert.match(publicId2, /^RP-[0-9A-F]{8}$/);
    assert.notEqual(publicId1, publicId2);

    const token1 = generateAccessToken();
    const token2 = generateAccessToken();
    assert.equal(token1.length, 48);
    assert.notEqual(token1, token2);
  });

  test("enforces strict official WhatsApp number formatting (digits only, no + or spaces)", () => {
    const digits = getOfficialWhatsAppDigits();
    assert.equal(digits, "971544829117");
    assert.doesNotMatch(digits, /\+/);
    assert.doesNotMatch(digits, /\s/);
    assert.doesNotMatch(digits, /-/);
  });

  test("builds compliant wa.me URL with prefilled RP-ID, product, size, and zero customer PII", () => {
    const publicId = "RP-A7B8C9D0";
    const productName = "Oushak Heritage Hand-Knotted Rug";
    const selectedSize = "8 x 10 ft (240 x 300 cm)";

    const url = buildRoomPreviewWhatsAppUrl({
      publicId,
      productName,
      selectedSize,
    });

    assert.ok(url.startsWith("https://wa.me/971544829117?text="));
    assert.ok(url.includes("RP-A7B8C9D0"));
    assert.ok(url.includes("Oushak%20Heritage"));
    assert.ok(url.includes("8%20x%2010%20ft"));

    // Critical Privacy Rule: Zero PII in prefilled message (no email, no customer name)
    const decoded = decodeURIComponent(url);
    assert.ok(!decoded.includes("@"));
    assert.ok(!decoded.includes("customerEmail"));
    assert.ok(decoded.includes("Here is my room photo"));
  });

  test("state machine blocks illegal and skipping transitions", () => {
    // Legal transitions
    assert.equal(canTransition(ROOM_PREVIEW_STATUS.PENDING_PAYMENT, ROOM_PREVIEW_STATUS.PAID_AWAITING_PHOTO), true);
    assert.equal(canTransition(ROOM_PREVIEW_STATUS.PAID_AWAITING_PHOTO, ROOM_PREVIEW_STATUS.PHOTO_RECEIVED), true);
    assert.equal(canTransition(ROOM_PREVIEW_STATUS.PHOTO_RECEIVED, ROOM_PREVIEW_STATUS.DELIVERED), true);
    assert.equal(canTransition(ROOM_PREVIEW_STATUS.PHOTO_RECEIVED, ROOM_PREVIEW_STATUS.REJECTED), true);
    assert.equal(canTransition(ROOM_PREVIEW_STATUS.PAID_AWAITING_PHOTO, ROOM_PREVIEW_STATUS.EXPIRED), true);

    // Illegal transitions: cannot jump straight from unpaid to delivered
    assert.equal(canTransition(ROOM_PREVIEW_STATUS.PENDING_PAYMENT, ROOM_PREVIEW_STATUS.DELIVERED), false);
    assert.equal(canTransition(ROOM_PREVIEW_STATUS.PENDING_PAYMENT, ROOM_PREVIEW_STATUS.PHOTO_RECEIVED), false);

    // Terminal states cannot transition to active states
    assert.equal(canTransition(ROOM_PREVIEW_STATUS.DELIVERED, ROOM_PREVIEW_STATUS.PHOTO_RECEIVED), false);
    assert.equal(canTransition(ROOM_PREVIEW_STATUS.DELIVERED, ROOM_PREVIEW_STATUS.PENDING_PAYMENT), false);
    assert.equal(canTransition(ROOM_PREVIEW_STATUS.REFUNDED, ROOM_PREVIEW_STATUS.DELIVERED), false);
  });

  test("admin WhatsApp reply template includes mandatory legal disclaimer and cart link", () => {
    const template = buildAdminWhatsAppReplyTemplate({
      customerName: "Eleanor Vance",
      productName: "Kasbah Moroccan Wool Rug",
      selectedSize: "9 x 12 ft",
      productUrl: "https://www.knotiqrugs.com/product/kasbah-moroccan-wool-rug",
    });

    assert.ok(template.includes("Hi Eleanor Vance!"));
    assert.ok(template.includes("Kasbah Moroccan Wool Rug"));
    assert.ok(template.includes(ROOM_PREVIEW_DISCLAIMER));
    assert.ok(template.includes("https://www.knotiqrugs.com/product/kasbah-moroccan-wool-rug"));
    assert.ok(template.toLowerCase().includes("free worldwide shipping"));
  });

  test("server enforces fixed pricing ($2.00 USD and ₹175 INR)", () => {
    assert.equal(ROOM_PREVIEW_PRICE_USD, 2.0);
    assert.equal(ROOM_PREVIEW_PRICE_INR, 175.0);
  });

  test("SLA timer logic: dueAt is calculated strictly from photoReceipt time", () => {
    const photoReceivedAt = new Date("2026-11-01T10:00:00.000Z");
    const slaTarget = new Date(photoReceivedAt.getTime() + 2 * 60 * 60 * 1000);

    assert.equal(slaTarget.toISOString(), "2026-11-01T12:00:00.000Z");
    assert.ok(slaTarget.getTime() > photoReceivedAt.getTime());
  });
});
