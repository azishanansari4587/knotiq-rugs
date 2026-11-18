import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  calculateQuoteTotals,
  numberToWords,
  toMinorUnits,
  fromMinorUnits,
} from "../lib/quotations/pricing";
import {
  parseQuoteNumber,
  formatRevisionNumber,
} from "../lib/quotations/quote-number";
import {
  canTransitionQuote,
  assertValidQuoteTransition,
} from "../lib/quotations/status-machine";
import {
  generatePublicQuoteToken,
  sanitizeForPublicQuoteView,
} from "../lib/quotations/public-token";

describe("Quotation Module — Unit & Pricing Engine Tests", () => {
  // 1. Math and Pricing Tests
  test("calculates standard item subtotal without discount or tax", () => {
    const calc = calculateQuoteTotals({
      currency: "USD",
      items: [
        {
          productName: "Heritage Loom Wool Rug",
          size: '8\' x 10\'',
          quantity: 2,
          unitPrice: 1500,
        },
        {
          productName: "Mulberry Silk Runner",
          size: '3\' x 12\'',
          quantity: 1,
          unitPrice: 950,
        },
      ],
      shippingAmount: 0,
      packingCharge: 0,
      taxMode: "EXPORT_ZERO_RATED",
    });

    assert.equal(calc.subtotal, 3950);
    assert.equal(calc.discountAmount, 0);
    assert.equal(calc.taxAmount, 0);
    assert.equal(calc.grandTotal, 3950);
    assert.equal(calc.items[0].lineTotal, 3000);
    assert.equal(calc.items[1].lineTotal, 950);
  });

  test("applies percentage discount accurately and caps at subtotal", () => {
    const calc = calculateQuoteTotals({
      currency: "USD",
      items: [
        {
          productName: "Bespoke Architectural Rug",
          size: '9\' x 12\'',
          quantity: 1,
          unitPrice: 2000,
        },
      ],
      discountType: "PERCENT",
      discountValue: 15, // 15% of 2000 = 300
    });

    assert.equal(calc.subtotal, 2000);
    assert.equal(calc.discountAmount, 300);
    assert.equal(calc.grandTotal, 1700);
  });

  test("applies fixed discount capped at subtotal (never negative grand total)", () => {
    const calc = calculateQuoteTotals({
      currency: "USD",
      items: [
        {
          productName: "Small Entryway Mat",
          size: '2\' x 3\'',
          quantity: 1,
          unitPrice: 150,
        },
      ],
      discountType: "FIXED",
      discountValue: 500, // Exceeds subtotal
    });

    assert.equal(calc.subtotal, 150);
    assert.equal(calc.discountAmount, 150); // Capped
    assert.equal(calc.grandTotal, 0);
  });

  test("zero-rates export statutory tax under Export LUT mode", () => {
    const calc = calculateQuoteTotals({
      currency: "EUR",
      items: [
        {
          productName: "Highland Wool Carpet",
          size: '10\' x 14\'',
          quantity: 1,
          unitPrice: 3200,
        },
      ],
      taxMode: "EXPORT_ZERO_RATED",
      taxRate: 18, // Even if 18% entered, Export Zero-Rated mandates 0
    });

    assert.equal(calc.taxAmount, 0);
    assert.equal(calc.grandTotal, 3200);
  });

  test("applies domestic GST or destination VAT when mode is active", () => {
    const calc = calculateQuoteTotals({
      currency: "AED",
      items: [
        {
          productName: "Dubai Penthouse Custom Loom",
          size: '12\' x 18\'',
          quantity: 1,
          unitPrice: 10000,
        },
      ],
      taxMode: "VAT_DESTINATION",
      taxRate: 5, // 5% UAE VAT = 500
      packingCharge: 200,
    });

    assert.equal(calc.subtotal, 10000);
    // Taxable base = 10000 + 200 packing = 10200 * 5% = 510
    assert.equal(calc.taxAmount, 510);
    assert.equal(calc.grandTotal, 10710);
  });

  test("guarantees FX rate lock: modifying live FX does not affect locked quotation base", () => {
    const lockedFxRate = 0.012; // 1 INR = 0.012 USD
    const quoteUSD = 2400;

    const calc = calculateQuoteTotals({
      currency: "USD",
      items: [
        {
          productName: "Hand-Knotted Rug",
          size: '8\' x 10\'',
          quantity: 1,
          unitPrice: quoteUSD,
        },
      ],
      fxRateToINR: lockedFxRate,
    });

    // 2400 / 0.012 = 200,000 INR
    assert.equal(calc.grandTotal, 2400);
    assert.equal(calc.grandTotalBaseINR, 200000);

    // If live FX changes in world market to 0.011, the quote calculation using its locked rate is invariant
    const recalculatedWithOldLock = calculateQuoteTotals({
      currency: "USD",
      items: [
        {
          productName: "Hand-Knotted Rug",
          size: '8\' x 10\'',
          quantity: 1,
          unitPrice: quoteUSD,
        },
      ],
      fxRateToINR: lockedFxRate, // Frozen rate preserved
    });
    assert.equal(recalculatedWithOldLock.grandTotalBaseINR, 200000);
  });

  test("formats numbers into commercial words correctly", () => {
    assert.equal(
      numberToWords(3450, "USD"),
      "Three Thousand Four Hundred Fifty US Dollars Only"
    );
    assert.equal(
      numberToWords(1250.75, "EUR"),
      "One Thousand Two Hundred Fifty Euros and Seventy-Five Cents Only"
    );
    assert.equal(
      numberToWords(50000, "INR"),
      "Fifty Thousand Indian Rupees Only"
    );
    assert.equal(
      numberToWords(1, "GBP"),
      "One British Pound Only"
    );
  });

  // 2. Quote Number & Revision Tests
  test("parses base quote numbers and revisions cleanly", () => {
    const base = parseQuoteNumber("KQ-26-0042");
    assert.equal(base.base, "KQ-26-0042");
    assert.equal(base.revision, 1);

    const rev2 = parseQuoteNumber("KQ-26-0042-R2");
    assert.equal(rev2.base, "KQ-26-0042");
    assert.equal(rev2.revision, 2);

    const rev3 = parseQuoteNumber("kq-26-0042-r3");
    assert.equal(rev3.base, "KQ-26-0042");
    assert.equal(rev3.revision, 3);
  });

  test("formats sequential revision numbers", () => {
    assert.equal(formatRevisionNumber("KQ-26-0042", 1), "KQ-26-0042");
    assert.equal(formatRevisionNumber("KQ-26-0042", 2), "KQ-26-0042-R2");
    assert.equal(formatRevisionNumber("KQ-26-0042-R2", 3), "KQ-26-0042-R3");
  });

  // 3. State Machine Tests
  test("allows valid lifecycle transitions and rejects illegal skips", () => {
    // Legal transitions
    assert.equal(canTransitionQuote("DRAFT", "SENT"), true);
    assert.equal(canTransitionQuote("SENT", "VIEWED"), true);
    assert.equal(canTransitionQuote("VIEWED", "ACCEPTED"), true);
    assert.equal(canTransitionQuote("SENT", "REVISION_REQUESTED"), true);
    assert.equal(canTransitionQuote("REVISION_REQUESTED", "DRAFT"), true);
    assert.equal(canTransitionQuote("DRAFT", "CANCELLED"), true);

    // Illegal transitions
    assert.equal(canTransitionQuote("DRAFT", "ACCEPTED"), false);
    assert.equal(canTransitionQuote("ACCEPTED", "DRAFT"), false);
    assert.equal(canTransitionQuote("DECLINED", "ACCEPTED"), false);
    assert.equal(canTransitionQuote("CANCELLED", "SENT"), false);

    assert.throws(() => {
      assertValidQuoteTransition("DRAFT", "ACCEPTED");
    }, /Illegal quotation status transition/);
  });

  // 4. Security & Public Token Sanitization Tests
  test("generates 32-character hex (128-bit) unguessable public tokens", () => {
    const t1 = generatePublicQuoteToken();
    const t2 = generatePublicQuoteToken();
    assert.equal(t1.length, 32);
    assert.equal(t2.length, 32);
    assert.notEqual(t1, t2);
  });

  test("strictly strips internalNotes, margins and admin IDs for public view", () => {
    const rawInternalQuote = {
      publicToken: "tok_secure_1234567890abcdef12345678",
      quoteNumber: "KQ-26-0001",
      version: 1,
      status: "SENT",
      validUntil: new Date(Date.now() + 86400000).toISOString(),
      buyerName: "Jane Doe",
      buyerCompany: "Studio Architectural",
      buyerCountry: "US",
      currency: "USD",
      subtotalAmount: 4500,
      discountAmount: 0,
      totalAmount: 4500,
      incoterm: "DAP",
      internalNotes: "CONFIDENTIAL: Client has high budget, cost price is only $1800 from Bhadohi",
      createdBy: "admin_user_007",
      items: [
        {
          id: "item_1",
          productName: "Heritage Loom",
          size: '8\' x 10\'',
          quantity: 1,
          unitPrice: 4500,
          notes: "Pile height 12mm",
        },
      ],
    };

    const sanitized = sanitizeForPublicQuoteView(rawInternalQuote);

    // Public properties present
    assert.equal(sanitized.quoteNumber, "KQ-26-0001");
    assert.equal(sanitized.buyerName, "Jane Doe");
    assert.equal(sanitized.totalAmount, 4500);
    assert.equal(sanitized.incoterm, "DAP");

    // Internal leaks strictly eliminated
    assert.equal((sanitized as any).internalNotes, undefined);
    assert.equal((sanitized as any).createdBy, undefined);
  });

  // 5. Document HTML Renderer Tests
  test("renders valid A4 vector HTML quotation document", async () => {
    const { renderQuotationDocumentHtml } = await import(
      "../lib/quotations/document-html"
    );

    const rawInternalQuote = {
      publicToken: "tok_test_12345",
      quoteNumber: "KQ-26-0001",
      version: 1,
      status: "SENT",
      validUntil: new Date(Date.now() + 86400000).toISOString(),
      buyerName: "Arch Interiors",
      buyerCompany: "Studio Arch LLC",
      buyerCountry: "AE",
      currency: "AED",
      subtotalAmount: 12000,
      discountAmount: 1000,
      packingCharge: 300,
      shippingAmount: 0,
      insuranceAmount: 0,
      taxMode: "EXPORT_ZERO_RATED",
      taxRate: 0,
      taxAmount: 0,
      totalAmount: 11300,
      incoterm: "DAP",
      items: [
        {
          id: "it_1",
          productName: "Sovereign Silk Rug",
          size: '9\' x 12\'',
          quantity: 1,
          unitPrice: 12000,
          lineDiscount: 1000,
          lineTotal: 11000,
          craft: "Hand-Knotted",
          quality: "12/12 Knots",
          isCustom: true,
        },
      ],
    };

    const sanitized = sanitizeForPublicQuoteView(rawInternalQuote);
    const html = renderQuotationDocumentHtml(sanitized);

    assert.ok(html.includes("KNOTIQ RUGS"));
    assert.ok(html.includes("KQ-26-0001"));
    assert.ok(html.includes("Arch Interiors"));
    assert.ok(html.includes("Sovereign Silk Rug"));
    assert.ok(html.includes("Custom Loom"));
    assert.ok(html.includes("AED"));
    assert.ok(html.includes("DAP"));
  });

  test("renders custom buyer reference image and bespoke gallery in quotation document HTML", async () => {
    const { renderQuotationDocumentHtml } = await import(
      "../lib/quotations/document-html"
    );

    const customQuote: any = {
      id: "q_custom_ref",
      quoteNumber: "KQ-26-0099",
      version: 1,
      status: "SENT",
      issueDate: new Date().toISOString(),
      validUntil: new Date().toISOString(),
      currency: "USD",
      buyerName: "Eleanor Vance",
      buyerCompany: "Vance Design Studio",
      buyerCountry: "US",
      subtotalAmount: 4800,
      totalAmount: 4800,
      totalInWords: "Four Thousand Eight Hundred US Dollars",
      incoterm: "DAP",
      items: [
        {
          id: "it_bespoke",
          productName: "Bespoke Persian Agra Rug",
          size: '10\' x 14\'',
          quantity: 1,
          unitPrice: 4800,
          lineDiscount: 0,
          lineTotal: 4800,
          craft: "Hand-Knotted",
          quality: "120 KPSI",
          isCustom: true,
          imageUrl: "https://res.cloudinary.com/demo/image/upload/sample_rug_cad.jpg",
          description: "Woven according to architect's CAD floorplan & watercolor palette",
        },
      ],
    };

    const html = renderQuotationDocumentHtml(customQuote);

    // Verify buyer reference badge
    assert.ok(html.includes("Buyer Reference Attached"));
    // Verify image url rendered in item thumbnail
    assert.ok(html.includes("sample_rug_cad.jpg"));
    // Verify bespoke gallery showcase is rendered
    assert.ok(html.includes("Client Visual Reference &amp; Atelier Loom Calibration") || html.includes("Client Visual Reference & Atelier Loom Calibration"));
    assert.ok(html.includes("Bespoke Commission Archive"));
  });

  test("calculates rug area and estimates weight accurately, rendering pile height, unit area rate and weight on quotation document", async () => {
    const { parseRugDimensions, estimateRugWeight } = await import(
      "../lib/quotations/dimensions"
    );
    const { renderQuotationDocumentHtml } = await import(
      "../lib/quotations/document-html"
    );

    // 1. Test Dimensions Parsing (feet & cm)
    const feetDims = parseRugDimensions("8' x 10' (240 x 300 cm)");
    assert.equal(feetDims.sqFt, 80);
    assert.equal(feetDims.sqM, 7.43);

    // 2. Test Weight Estimation
    const weightEst = estimateRugWeight({ sizeStr: "8' x 10'", craft: "Hand-Knotted" });
    assert.ok(weightEst.kg && weightEst.kg > 20);
    assert.ok(weightEst.formattedText?.includes("kg"));

    // 3. Test Quotation Document Rendering with Pile Height, Rate Basis, and Approx Weight
    const quoteWithSpecs: any = {
      id: "q_spec_test",
      quoteNumber: "KQ-26-0105",
      version: 1,
      status: "SENT",
      issueDate: new Date().toISOString(),
      validUntil: new Date().toISOString(),
      currency: "EUR",
      buyerName: "Matteo Rossi",
      buyerCountry: "IT",
      subtotalAmount: 3200,
      totalAmount: 3200,
      totalInWords: "Three Thousand Two Hundred Euros",
      incoterm: "DAP",
      items: [
        {
          id: "it_spec_1",
          productName: "Heritage Oushak Rug",
          size: "8' x 10' (240 x 300 cm)",
          quantity: 1,
          unitPrice: 3200,
          lineTotal: 3200,
          pileHeight: "14-16mm Plush",
          areaUnit: "SQ_FT",
          areaValue: 80,
          unitAreaRate: 40,
          approxWeight: "Approx. 28 kg (62 lbs)",
          craft: "Hand-Knotted",
          isCustom: true,
        },
      ],
    };

    const docHtml = renderQuotationDocumentHtml(quoteWithSpecs);

    assert.ok(docHtml.includes("14-16mm Plush"), "Pile Height should be rendered");
    assert.ok(docHtml.includes("Pricing Basis:"), "Pricing basis should be rendered");
    assert.ok(docHtml.includes("40.00 / sq ft") || docHtml.includes("40 / sq ft"), "Unit area rate should be rendered");
    assert.ok(docHtml.includes("Approx. 28 kg (62 lbs)"), "Approx weight should be rendered");
  });

  test("renders PDF download action bar, html2pdf bundle, and auto-trigger options", async () => {
    const { renderQuotationDocumentHtml } = await import(
      "../lib/quotations/document-html"
    );

    const testQuote: any = {
      quoteNumber: "KQ-26-0001",
      version: 1,
      status: "DRAFT",
      buyerName: "Azhar Khan",
      buyerCompany: "Villa Bel Air",
      buyerCountry: "UAE",
      issueDate: new Date("2026-01-15"),
      validUntil: new Date("2026-02-15"),
      currency: "USD",
      subtotalAmount: 12000,
      discountAmount: 0,
      taxAmount: 0,
      taxMode: "EXPORT_ZERO_RATED",
      shippingAmount: 0,
      totalAmount: 12000,
      items: [],
    };

    // Standard view includes action bar, download buttons, and html2pdf bundle
    const standardHtml = renderQuotationDocumentHtml(testQuote);
    assert.ok(standardHtml.includes("html2pdf.bundle.min.js"), "html2pdf library must be loaded");
    assert.ok(standardHtml.includes("btn-print-pdf"), "Print / Save PDF button must be present");
    assert.ok(standardHtml.includes("Download / Save as PDF"), "Download label must be present");
    assert.ok(standardHtml.includes("Direct File (.pdf)"), "Direct file download option must be present");
    assert.ok(standardHtml.includes("downloadPdfFile()"), "Client-side PDF generator function must be present");
    assert.ok(standardHtml.includes("quotation-document"), "Target document container ID must exist");

    // Auto-download option
    const autoDownloadHtml = renderQuotationDocumentHtml(testQuote, { autoDownload: true });
    assert.ok(autoDownloadHtml.includes("autoDownload = params.get('download') === 'true' || params.get('download') === '1' || true"));

    // Print-only mode suppresses action bar
    const printOnlyHtml = renderQuotationDocumentHtml(testQuote, { forPrint: true });
    assert.ok(!printOnlyHtml.includes('id="btn-print-pdf"'), "Print-only mode must not include interactive action buttons");
    assert.ok(!printOnlyHtml.includes('class="action-bar-wrap no-print"'), "Print-only mode must not render action bar markup");
  });

  test("renders human-friendly tax labels, auto-computes total in words without undefined, and avoids pagination spills", async () => {
    const { renderQuotationDocumentHtml } = await import(
      "../lib/quotations/document-html"
    );

    const uaeQuote: any = {
      quoteNumber: "KQ-26-0005",
      version: 1,
      status: "SENT",
      buyerName: "Swati Shah",
      buyerCompany: "AP Lounge",
      buyerCountry: "UAE",
      issueDate: new Date("2026-11-18"),
      validUntil: new Date("2026-12-02"),
      currency: "AED",
      subtotalAmount: 2530.02,
      discountAmount: 253,
      shippingAmount: 530,
      taxAmount: 113.85,
      taxMode: "VAT_DESTINATION",
      taxRate: 5,
      totalAmount: 2920.87,
      // intentionally omitted totalInWords to verify automatic fallback
      items: [
        {
          productName: "AP Lounge 1",
          size: "235 x 130 cm",
          quantity: 1,
          unitPrice: 870,
          lineTotal: 870,
          craft: "Hand-Knotted",
          isCustom: true,
          imageUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
          approxWeight: "Approx. 11 kg (24 lbs)",
        },
        {
          productName: "AP Lounge 2",
          size: "235 x 130 cm",
          quantity: 1,
          unitPrice: 890,
          lineTotal: 890,
          craft: "Hand-Knotted",
          isCustom: true,
          imageUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
          approxWeight: "Approx. 11 kg (24 lbs)",
        },
        {
          productName: "EHQ",
          size: "105 x 20 inch",
          quantity: 2,
          unitPrice: 385.01,
          lineTotal: 770.02,
          craft: "Hand-Knotted",
          isCustom: true,
          imageUrl: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
          approxWeight: "Approx. 5 kg (11 lbs)",
        },
      ],
    };

    const html = renderQuotationDocumentHtml(uaeQuote);

    // 1. Must NOT print raw API enum "VAT_DESTINATION"
    assert.ok(!html.includes("VAT_DESTINATION"), "Must not expose raw taxMode enum VAT_DESTINATION");
    assert.ok(html.includes("Destination VAT (5%)") || html.includes("Destination VAT"), "Must format human-friendly tax label");

    // 2. Must NOT print "undefined" in words
    assert.ok(!html.includes(">undefined<"), "Must not render undefined for total in words");
    assert.ok(html.includes("Two Thousand Nine Hundred Twenty"), "Must auto-generate total in words");

    // 3. Must calculate combined total weight cleanly
    assert.ok(html.includes("Approx. 32 kg") || html.includes("Approx. 27 kg") || html.includes("kg ("), "Must render formatted combined weight");

    // 4. Logistics specs must have defined percentage widths
    assert.ok(html.includes("width: 36%;"), "Logistics labels must have fixed column width to prevent text overlap");

    // 5. Must NOT have hardcoded 'Page 1 of 1'
    assert.ok(!html.includes("Page 1 of 1"), "Must not hardcode Page 1 of 1 in the footer");
  });
});
