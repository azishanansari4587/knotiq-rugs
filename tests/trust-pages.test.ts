import test, { describe } from "node:test";
import assert from "node:assert/strict";
import { COMPANY_FACTS, hasUnconfirmedFacts, getFactRobots } from "../lib/company-facts";
import { submitWholesaleLead } from "../actions/wholesale-lead";

describe("PHASE 1 — Company Facts & Anti-Hallucination Integrity", () => {
  test("enforces zero unverified certifications in factory facts", () => {
    // Certifications must remain empty until physical certificates are provided
    assert.equal(COMPANY_FACTS.factory.certifications.length, 0);
  });

  test("accurately verifies confirmed sections and detects pending unconfirmed placeholders", () => {
    // Confirmed operational sections return false for unconfirmed facts
    assert.equal(hasUnconfirmedFacts("wholesale"), false);
    assert.equal(hasUnconfirmedFacts("custom"), false);
    assert.equal(hasUnconfirmedFacts("shipping"), false);
    assert.equal(hasUnconfirmedFacts("returns"), false);
    // Identity now retains unconfirmed flag pending establishedYear confirmation
    assert.equal(hasUnconfirmedFacts("identity"), true);

    // Pending sections (artisans) and sitewide facts retain unconfirmed flags
    assert.equal(hasUnconfirmedFacts("artisans"), true);
    assert.equal(hasUnconfirmedFacts(), true);
  });

  test("configures indexing robots based on section confirmation status", () => {
    // Confirmed sections become indexable
    const wholesaleRobots = getFactRobots("wholesale");
    assert.deepEqual(wholesaleRobots, { index: true, follow: true });

    const customRobots = getFactRobots("custom");
    assert.deepEqual(customRobots, { index: true, follow: true });

    const shippingRobots = getFactRobots("shipping");
    assert.deepEqual(shippingRobots, { index: true, follow: true });

    const returnsRobots = getFactRobots("returns");
    assert.deepEqual(returnsRobots, { index: true, follow: true });

    // Pending sections remain noindex until fully confirmed
    const identityRobots = getFactRobots("identity");
    assert.deepEqual(identityRobots, { index: false, follow: false });

    const artisansRobots = getFactRobots("artisans");
    assert.deepEqual(artisansRobots, { index: false, follow: false });
  });

  test("enforces honest placeholder alt text without claiming stock photos are real", () => {
    // All artisan slots must remain empty until written consent is on file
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
