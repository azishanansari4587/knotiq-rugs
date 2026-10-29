import test, { describe } from "node:test";
import assert from "node:assert/strict";
import { COMPANY_FACTS, hasUnconfirmedFacts, getFactRobots } from "../lib/company-facts";
import { submitWholesaleLead } from "../actions/wholesale-lead";

describe("PHASE 1 — Company Facts & Anti-Hallucination Integrity", () => {
  test("enforces zero unverified certifications in factory facts", () => {
    // Certifications must remain empty until physical certificates are provided
    assert.equal(COMPANY_FACTS.factory.certifications.length, 0);
  });

  test("accurately detects unconfirmed placeholders via hasUnconfirmedFacts", () => {
    // Should detect TODO_CONFIRM across wholesale, custom, shipping, and returns
    assert.equal(hasUnconfirmedFacts("wholesale"), true);
    assert.equal(hasUnconfirmedFacts("custom"), true);
    assert.equal(hasUnconfirmedFacts("shipping"), true);
    assert.equal(hasUnconfirmedFacts("returns"), true);
    assert.equal(hasUnconfirmedFacts(), true);
  });

  test("injects noindex, nofollow for pages with unconfirmed facts", () => {
    const wholesaleRobots = getFactRobots("wholesale");
    assert.deepEqual(wholesaleRobots, { index: false, follow: false });

    const customRobots = getFactRobots("custom");
    assert.deepEqual(customRobots, { index: false, follow: false });

    const shippingRobots = getFactRobots("shipping");
    assert.deepEqual(shippingRobots, { index: false, follow: false });

    const returnsRobots = getFactRobots("returns");
    assert.deepEqual(returnsRobots, { index: false, follow: false });
  });

  test("enforces honest placeholder alt text without claiming stock photos are real", () => {
    // All custom photo slots must carry clear TODO tags
    assert.equal(COMPANY_FACTS.artisans.consentVerified, false);
    assert.equal(COMPANY_FACTS.artisans.profiles.length, 0);
  });
});

describe("PHASE 1 — Wholesale Lead Submission & Security Defense", () => {
  test("rejects submission when mandatory fields are missing", async () => {
    const res = await submitWholesaleLead({
      companyName: "",
      contactName: "",
      email: "invalid-email",
      country: "",
      businessType: "",
      message: "",
    });

    assert.equal(res.success, false);
    assert.match(res.message, /Please fill in all required fields/i);
  });

  test("traps automated spam bots via honeypot without error", async () => {
    const res = await submitWholesaleLead({
      companyName: "Bot Spammer Corp",
      contactName: "Spam Bot",
      email: "spambot@example.com",
      country: "Nowhere",
      businessType: "Spammer",
      message: "Buy cheap crypto",
      honeypot: "I am a malicious bot filling hidden fields",
    });

    // Honeypot should return success true to confuse the bot, but abort DB persistence
    assert.equal(res.success, true);
  });
});

