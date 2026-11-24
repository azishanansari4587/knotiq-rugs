import test, { describe, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { requestCatalogDownload } from "../actions/contact";
import { db } from "../lib/db";

describe("D2: Trade Catalogue Request & Source Tracking", () => {
  let originalCreate: typeof db.contactInquiry.create;
  let interceptedPayloads: any[] = [];

  beforeEach(() => {
    interceptedPayloads = [];
    originalCreate = db.contactInquiry.create;
    // Intercept to protect live production DB and verify recorded payload
    (db.contactInquiry as any).create = async (args: any) => {
      interceptedPayloads.push(args.data);
      return { id: "mock-inquiry-" + Date.now(), ...args.data };
    };
  });

  afterEach(() => {
    db.contactInquiry.create = originalCreate;
  });

  test("rejects request if mandatory fields (name or email) are missing", async () => {
    const resNoName = await requestCatalogDownload({
      name: "",
      email: "buyer@luxuryinteriors.com",
      country: "United States",
      source: "trade",
    });
    assert.equal(resNoName.success, false);
    assert.equal(interceptedPayloads.length, 0);

    const resNoEmail = await requestCatalogDownload({
      name: "Marcus Aurelius",
      email: "",
      country: "Italy",
      source: "trade",
    });
    assert.equal(resNoEmail.success, false);
    assert.equal(interceptedPayloads.length, 0);
  });

  test("stores source: 'trade' in companyName, hearAboutUs, and structured message", async () => {
    const res = await requestCatalogDownload({
      name: "Jonathan Adler Studio",
      email: "procurement@jonathanadler.example",
      country: "United States",
      phone: "+12125550188",
      source: "trade",
    });

    assert.equal(res.success, true);
    assert.ok(res.downloadUrl && res.downloadUrl.length > 0);
    assert.equal(interceptedPayloads.length, 1);

    const payload = interceptedPayloads[0];
    assert.equal(payload.email, "procurement@jonathanadler.example");
    assert.equal(payload.inquiryType, "CATALOG_REQUEST");
    assert.equal(payload.hearAboutUs, "trade");
    assert.equal(payload.companyName, "Source: trade");
    assert.ok(payload.message.includes("[Source: trade]"));
    assert.ok(payload.message.includes("Trade Catalogue & Spec Sheet"));
  });

  test("stores source: 'wholesale' with correct attribution", async () => {
    const res = await requestCatalogDownload({
      name: "Elena Rostova",
      email: "import@rostova-carpets.example",
      country: "Germany",
      phone: "+4930123456",
      source: "wholesale",
    });

    assert.equal(res.success, true);
    assert.ok(res.downloadUrl);
    assert.equal(interceptedPayloads.length, 1);

    const payload = interceptedPayloads[0];
    assert.equal(payload.email, "import@rostova-carpets.example");
    assert.equal(payload.inquiryType, "CATALOG_REQUEST");
    assert.equal(payload.hearAboutUs, "wholesale");
    assert.equal(payload.companyName, "Source: wholesale");
    assert.ok(payload.message.includes("[Source: wholesale]"));
  });

  test("preserves existing D2C catalog behavior when source is omitted", async () => {
    const res = await requestCatalogDownload({
      name: "Arthur Pendelton",
      email: "arthur@residential.example",
      country: "United Kingdom",
    });

    assert.equal(res.success, true);
    assert.ok(res.downloadUrl);
    assert.equal(interceptedPayloads.length, 1);

    const payload = interceptedPayloads[0];
    assert.equal(payload.email, "arthur@residential.example");
    assert.equal(payload.inquiryType, "CATALOG_REQUEST");
    assert.equal(payload.hearAboutUs, null);
    assert.equal(payload.companyName, null);
    assert.equal(payload.message, "Requested Knotiq Rugs Atelier Digital Lookbook & Catalog.");
  });
});
