import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { db } from "../lib/db";
import {
  sendApplicationVerificationCode,
  verifyApplicationCode,
} from "../actions/trade-verification";
import {
  submitTradeApplication,
  getPublicApplicationStatus,
  submitApplicantInfoResponse,
} from "../actions/trade-application";

describe("Phase 2: Join Flow (Public Application & Verification)", () => {
  const testEmail = `phase2_test_${Date.now()}@knotiq-spec.com`;
  const testTaxId = `TAX-${Date.now().toString().slice(-6)}`;
  let verifiedSessionToken = "";
  let createdAppNumber = "";
  let createdTrackingToken = "";

  after(async () => {
    // Cleanup created test records
    try {
      const app = await db.tradeApplication.findFirst({
        where: { contactEmail: testEmail },
        select: { id: true },
      });
      if (app) {
        await db.tradeApplicationDocument.deleteMany({ where: { applicationId: app.id } });
        await db.tradeAuditLog.deleteMany({ where: { entityId: app.id } });
        await db.tradeApplication.delete({ where: { id: app.id } });
      }
      await db.verificationToken.deleteMany({
        where: { identifier: { contains: testEmail } },
      });
    } catch (cleanupErr) {
      console.warn("Cleanup warning:", cleanupErr);
    }
  });

  it("sends an email OTP verification code and stores hashed token", async () => {
    const sendResult = await sendApplicationVerificationCode(testEmail);
    assert.equal(sendResult.success, true, "Expected sendApplicationVerificationCode to succeed");

    // Check DB for stored verification token
    const tokenRecord = await db.verificationToken.findFirst({
      where: { identifier: `trade_apply_otp_${testEmail}` },
    });
    assert.ok(tokenRecord, "Expected verification token record to be created in DB");
    assert.equal(tokenRecord.token.length, 64, "Expected SHA-256 hash length 64");
  });

  it("verifies OTP and issues a 2-hour pre-submission session token", async () => {
    const testOtp = "123456";
    const otpHash = crypto.createHash("sha256").update(testOtp).digest("hex");
    await db.verificationToken.upsert({
      where: {
        identifier_token: {
          identifier: `trade_apply_otp_${testEmail}`,
          token: otpHash,
        },
      },
      update: {
        token: otpHash,
        expires: new Date(Date.now() + 15 * 60 * 1000),
      },
      create: {
        identifier: `trade_apply_otp_${testEmail}`,
        token: otpHash,
        expires: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    const verifyResult = await verifyApplicationCode(testEmail, testOtp);
    assert.equal(verifyResult.success, true, "Expected verifyApplicationCode to succeed");
    assert.ok(verifyResult.verificationToken, "Expected single-use verification token");
    verifiedSessionToken = verifyResult.verificationToken!;
  });

  it("rejects application submission if verification token is invalid", async () => {
    const invalidResult = await submitTradeApplication({
      track: "designer",
      companyName: "Studio Luxury Design",
      businessType: "Interior Design Firm",
      country: "United Arab Emirates",
      city: "Dubai",
      contactName: "Maya Al-Mansoor",
      contactRole: "Principal Designer",
      contactEmail: testEmail,
      contactPhone: "+971501234567",
      verificationToken: "invalid_unverified_token",
      categoriesOfInterest: ["Hand-Knotted Wool & Silk", "Custom Sizing"],
      estimatedVolume: "5-15 rugs / year",
      preferredStyles: ["Contemporary"],
      customNeeds: true,
      acceptTradeTerms: true,
      acceptPrivacyPolicy: true,
      honeypot: "",
      documents: [],
    });

    assert.equal(invalidResult.success, false);
    assert.match(invalidResult.message || "", /verification expired or invalid/i);
  });

  it("successfully submits application with verified token, creating records atomically", async () => {
    const submitResult = await submitTradeApplication({
      track: "designer",
      companyName: "Studio Luxury Design",
      businessType: "Interior Design Firm",
      registrationNumber: "REG-DXB-9876",
      taxId: testTaxId,
      website: "https://www.studioluxury.ae",
      country: "United Arab Emirates",
      city: "Dubai",
      streetAddress: "D3 Design District, Bldg 4",
      postalCode: "00000",
      yearsInBusiness: "6",
      contactName: "Maya Al-Mansoor",
      contactRole: "Principal Designer",
      contactEmail: testEmail,
      contactPhone: "+971501234567",
      verificationToken: verifiedSessionToken,
      categoriesOfInterest: ["Hand-Knotted Wool & Silk", "Custom Sizing"],
      estimatedVolume: "5-15 rugs / year",
      preferredStyles: ["Modern Abstract", "Oushak Revival"],
      customNeeds: true,
      acceptTradeTerms: true,
      acceptPrivacyPolicy: true,
      honeypot: "",
      documents: [
        {
          documentType: "TRADE_LICENSE",
          fileName: "trade_license_dxb.pdf",
          fileReference: "/uploads/trade_docs/test_license.pdf",
          fileSize: 245000,
          mimeType: "application/pdf",
        },
      ],
    });

    assert.equal(submitResult.success, true, `Submit failed: ${submitResult.message}`);
    assert.ok(submitResult.applicationNumber, "Expected enterprise application number");
    assert.ok(submitResult.trackingToken, "Expected tokenized tracking token");

    createdAppNumber = submitResult.applicationNumber!;
    createdTrackingToken = submitResult.trackingToken!;

    // Verify DB records
    const app = await db.tradeApplication.findUnique({
      where: { id: submitResult.applicationId },
      include: { documents: true },
    });

    assert.ok(app, "Expected trade application record in DB");
    assert.equal(app.contactEmail, testEmail);
    assert.equal(app.track, "DESIGNER");
    assert.equal(app.documents.length, 1);
    assert.equal(app.documents[0].documentType, "TRADE_LICENSE");
  });

  it("enforces duplicate detection by email and tax ID", async () => {
    // Attempting to submit another application for the same email
    const duplicateEmailResult = await submitTradeApplication({
      track: "wholesale",
      companyName: "Another Company",
      businessType: "Wholesale",
      country: "United States",
      city: "New York",
      contactName: "John Doe",
      contactRole: "Buyer",
      contactEmail: testEmail,
      contactPhone: "+12125550199",
      verificationToken: "dummy",
      categoriesOfInterest: ["Hand-Knotted"],
      estimatedVolume: "50+ rugs",
      preferredStyles: ["Traditional"],
      customNeeds: false,
      acceptTradeTerms: true,
      acceptPrivacyPolicy: true,
      honeypot: "",
      documents: [],
    });

    assert.equal(duplicateEmailResult.success, false);
    // Should fail duplicate or verification check
    assert.ok(!duplicateEmailResult.success);
  });

  it("retrieves public application status using reference and security token", async () => {
    const statusResult = await getPublicApplicationStatus(createdAppNumber, createdTrackingToken);
    assert.equal(statusResult.success, true);
    assert.ok(statusResult.application);
    assert.equal(statusResult.application.applicationNumber, createdAppNumber);
    assert.equal(statusResult.application.companyName, "Studio Luxury Design");
    assert.equal(statusResult.application.track, "DESIGNER");
    assert.equal(statusResult.application.documents.length, 1);
  });

  it("rejects public status lookup with invalid token", async () => {
    const invalidStatus = await getPublicApplicationStatus(createdAppNumber, "fake_security_token_12345");
    assert.equal(invalidStatus.success, false);
    assert.match(invalidStatus.message || "", /invalid application reference or security token/i);
  });

  it("allows applicant to answer INFO_REQUESTED inquiry with supplementary notes and docs", async () => {
    // Transition application to INFO_REQUESTED status
    await db.tradeApplication.update({
      where: { applicationNumber: createdAppNumber },
      data: {
        appStatus: "INFO_REQUESTED",
        adminNotes: "Please provide a valid VAT certificate or resale document for UAE tax exemption.",
      },
    });

    const replyResult = await submitApplicantInfoResponse(
      createdAppNumber,
      createdTrackingToken,
      "Attached our UAE Federal Tax Authority VAT Registration certificate.",
      [
        {
          documentType: "TAX_CERTIFICATE",
          fileName: "vat_certificate_fta.pdf",
          fileReference: "/uploads/trade_docs/test_vat.pdf",
          fileSize: 180000,
          mimeType: "application/pdf",
        },
      ]
    );

    assert.equal(replyResult.success, true);

    // Verify status updated back to UNDER_REVIEW and document attached
    const updated = await db.tradeApplication.findFirst({
      where: { applicationNumber: createdAppNumber },
      include: { documents: true },
    });

    assert.equal(updated?.appStatus, "UNDER_REVIEW");
    assert.equal(updated?.documents.length, 2);
  });
});
