import test, { describe } from "node:test";
import assert from "node:assert/strict";
import { TradeApplicationSchema } from "../lib/validations/trade-application";

describe("D1: Trade Application URL Safety & Document Optionality", () => {
  const baseValidPayload = {
    track: "designer" as const,
    companyName: "Studio Atelier Design",
    tradingName: "Studio Atelier",
    businessType: "Licensed Interior Designer / Architecture Studio",
    registrationNumber: "REG-987654",
    taxId: "VAT-123456",
    website: "https://www.studioatelier.com",
    instagram: "@studioatelier",
    portfolioUrl: "https://portfolio.studioatelier.com",
    country: "United States",
    city: "New York",
    streetAddress: "123 Fifth Avenue",
    postalCode: "10001",
    yearsInBusiness: "5-10 years",
    contactName: "Sarah Jenkins",
    contactRole: "Principal Designer",
    contactEmail: "sarah@studioatelier.com",
    contactPhone: "+12125550199",
    verificationToken: "token_verified_12345",
    categoriesOfInterest: ["Hand-Knotted Rugs (Wool & Pure Silk)"],
    estimatedVolume: "$35,000 - $75,000 / year",
    preferredStyles: ["Modern Minimalist & Architectural Wools"],
    customNeeds: true,
    targetMarkets: "High-end residential",
    hearAboutUs: "Colleague Referral",
    notes: "Residential project in Tribeca",
    acceptTradeTerms: true,
    acceptPrivacyPolicy: true,
    documents: [],
  };

  test("rejects javascript: URLs on website and portfolioUrl", () => {
    const maliciousWebsite = {
      ...baseValidPayload,
      website: "javascript:alert('pwned')",
    };
    const resultWebsite = TradeApplicationSchema.safeParse(maliciousWebsite);
    assert.equal(resultWebsite.success, false);

    const maliciousPortfolio = {
      ...baseValidPayload,
      portfolioUrl: "javascript:void(0)",
    };
    const resultPortfolio = TradeApplicationSchema.safeParse(maliciousPortfolio);
    assert.equal(resultPortfolio.success, false);
  });

  test("rejects data: URLs on website and portfolioUrl", () => {
    const maliciousWebsite = {
      ...baseValidPayload,
      website: "data:text/html,<script>alert(1)</script>",
    };
    const resultWebsite = TradeApplicationSchema.safeParse(maliciousWebsite);
    assert.equal(resultWebsite.success, false);

    const maliciousPortfolio = {
      ...baseValidPayload,
      portfolioUrl: "data:application/javascript;base64,YWxlcnQoMSk=",
    };
    const resultPortfolio = TradeApplicationSchema.safeParse(maliciousPortfolio);
    assert.equal(resultPortfolio.success, false);
  });

  test("rejects whitespace-only values on website, portfolioUrl, and instagram", () => {
    const whitespaceWebsite = {
      ...baseValidPayload,
      website: "     ",
    };
    const resWeb = TradeApplicationSchema.safeParse(whitespaceWebsite);
    assert.equal(resWeb.success, false);

    const whitespacePortfolio = {
      ...baseValidPayload,
      portfolioUrl: "   \t  ",
    };
    const resPort = TradeApplicationSchema.safeParse(whitespacePortfolio);
    assert.equal(resPort.success, false);

    const whitespaceInstagram = {
      ...baseValidPayload,
      instagram: "    ",
    };
    const resInsta = TradeApplicationSchema.safeParse(whitespaceInstagram);
    assert.equal(resInsta.success, false);
  });

  test("accepts valid https:// URLs on website and portfolioUrl", () => {
    const validPayload = {
      ...baseValidPayload,
      website: "https://studio.design/home?ref=trade",
      portfolioUrl: "https://portfolio.design/projects/2026",
    };
    const result = TradeApplicationSchema.safeParse(validPayload);
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.website, "https://studio.design/home?ref=trade");
      assert.equal(result.data.portfolioUrl, "https://portfolio.design/projects/2026");
    }
  });

  test("normalizes Instagram handles (@handle, plain handle, and full URL) to https://instagram.com/<handle>", () => {
    const payloadWithAt = {
      ...baseValidPayload,
      instagram: "@design_studio.99",
    };
    const resAt = TradeApplicationSchema.safeParse(payloadWithAt);
    assert.equal(resAt.success, true);
    if (resAt.success) {
      assert.equal(resAt.data.instagram, "https://instagram.com/design_studio.99");
    }

    const payloadPlain = {
      ...baseValidPayload,
      instagram: "atelier_rugs",
    };
    const resPlain = TradeApplicationSchema.safeParse(payloadPlain);
    assert.equal(resPlain.success, true);
    if (resPlain.success) {
      assert.equal(resPlain.data.instagram, "https://instagram.com/atelier_rugs");
    }

    const payloadFullUrl = {
      ...baseValidPayload,
      instagram: "https://www.instagram.com/architectural_spaces/",
    };
    const resFull = TradeApplicationSchema.safeParse(payloadFullUrl);
    assert.equal(resFull.success, true);
    if (resFull.success) {
      assert.equal(resFull.data.instagram, "https://instagram.com/architectural_spaces");
    }
  });

  test("designer application with valid URL and 0 documents is valid", () => {
    const designerNoDocs = {
      ...baseValidPayload,
      track: "designer" as const,
      website: "https://sarahjenkins.design",
      portfolioUrl: "https://sarahjenkins.design/portfolio",
      documents: [],
    };
    const res = TradeApplicationSchema.safeParse(designerNoDocs);
    assert.equal(res.success, true);
    if (res.success) {
      assert.deepEqual(res.data.documents, []);
      assert.equal(res.data.track, "designer");
    }
  });

  test("wholesale application with 0 documents is still valid (no regression)", () => {
    const wholesaleNoDocs = {
      ...baseValidPayload,
      track: "wholesale" as const,
      businessType: "Wholesale Distributor / Regional Importer",
      documents: [],
    };
    const res = TradeApplicationSchema.safeParse(wholesaleNoDocs);
    assert.equal(res.success, true);
    if (res.success) {
      assert.deepEqual(res.data.documents, []);
      assert.equal(res.data.track, "wholesale");
    }
  });
});
