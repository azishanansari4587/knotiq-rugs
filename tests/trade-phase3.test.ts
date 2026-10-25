import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { db } from "../lib/db";
import {
  getTradeApplications,
  getTradeAccounts,
  getTradeTiersList,
  requestTradeApplicationInfo,
  waitlistTradeApplication,
  rejectTradeApplication,
  approveTradeApplication,
  updateTradeAccountTerms,
  suspendTradeAccount,
  reactivateTradeAccount,
  revokeTradeAccount,
  resendTradeInvite,
} from "../actions/trade-admin";
import {
  validateInviteToken,
  acceptTradeInvite,
} from "../actions/trade-invite";

describe("Phase 3: Admin Review, Commercial Terms, and Onboarding Invite Flow", () => {
  const testEmail = `phase3_partner_${Date.now()}@knotiq-spec.com`;
  const companyName = "Atelier Luxe Interior Design";
  let createdAppId = "";
  let createdAppNumber = "";
  let rawInviteToken = "";
  let createdAccountId = "";
  let seededTierId = "";

  before(async () => {
    // Enable admin execution context for Phase 3 tests
    (globalThis as any).__TEST_ADMIN_SESSION__ = {
      userId: "test-admin-id",
      role: "ADMIN",
      exp: 9999999999,
    };

    // 1. Get or create a baseline tier
    const tier = await db.tradeTier.findFirst({
      where: { track: "DESIGNER" },
    });
    if (tier) {
      seededTierId = tier.id;
    } else {
      const newTier = await db.tradeTier.create({
        data: {
          name: "Interior Designer Premium Tier",
          track: "DESIGNER",
          discountPercent: 25.0,
          priceMultiplier: 0.75,
        },
      });
      seededTierId = newTier.id;
    }

    // 2. Create a fresh trade application for testing
    createdAppNumber = `APP-2026-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const app = await db.tradeApplication.create({
      data: {
        applicationNumber: createdAppNumber,
        companyName,
        businessType: "Interior Architecture",
        track: "DESIGNER",
        status: "PENDING",
        appStatus: "PENDING",
        country: "United Arab Emirates",
        city: "Dubai",
        taxId: "VAT-AE-998877",
        contactName: "Layla Al-Hashemi",
        contactRole: "Design Principal",
        contactEmail: testEmail,
        contactPhone: "+971501112233",
        categoriesOfInterest: ["Hand-Knotted Wool & Silk"],
        estimatedVolume: "10-25 rugs / year",
        notes: "Hospitality villa fit-outs in Palm Jumeirah",
      },
    });
    createdAppId = app.id;
  });

  after(async () => {
    // Clean up created test entities
    try {
      if (createdAccountId) {
        await db.tradeInvite.deleteMany({ where: { tradeAccountId: createdAccountId } });
        await db.tradeMember.deleteMany({ where: { tradeAccountId: createdAccountId } });
        await db.tradeAgreementAcceptance.deleteMany({ where: { tradeAccountId: createdAccountId } });
        await db.tradeAccount.delete({ where: { id: createdAccountId } }).catch(() => {});
      }
      if (createdAppId) {
        await db.tradeAuditLog.deleteMany({ where: { entityId: createdAppId } });
        await db.tradeApplicationDocument.deleteMany({ where: { applicationId: createdAppId } });
        await db.tradeApplication.delete({ where: { id: createdAppId } }).catch(() => {});
      }
      await db.user.delete({ where: { email: testEmail } }).catch(() => {});
    } catch (cleanupErr) {
      console.warn("Cleanup warning:", cleanupErr);
    } finally {
      delete (globalThis as any).__TEST_ADMIN_SESSION__;
    }
  });

  it("allows admin to request additional information from applicant", async () => {
    const res = await requestTradeApplicationInfo(
      createdAppId,
      "Please provide your UAE Federal Tax Authority VAT Registration Certificate."
    );
    assert.equal(res.success, true);

    const updatedApp = await db.tradeApplication.findUnique({
      where: { id: createdAppId },
    });
    assert.equal(updatedApp?.appStatus, "INFO_REQUESTED");
    assert.equal(updatedApp?.status, "PENDING");
    assert.match(updatedApp?.adminNotes || "", /UAE Federal Tax Authority/i);

    // Audit log check
    const log = await db.tradeAuditLog.findFirst({
      where: { entityId: createdAppId, action: "INFO_REQUESTED" },
    });
    assert.ok(log, "Expected audit log for INFO_REQUESTED");
  });

  it("allows admin to move application to waitlist", async () => {
    const res = await waitlistTradeApplication(createdAppId, "Awaiting Q4 artisan capacity allocation.");
    assert.equal(res.success, true);

    const updatedApp = await db.tradeApplication.findUnique({
      where: { id: createdAppId },
    });
    assert.equal(updatedApp?.appStatus, "WAITLISTED");
  });

  it("approves application with explicit commercial terms and creates single-use invite", async () => {
    // Set status back to PENDING for approval
    await db.tradeApplication.update({
      where: { id: createdAppId },
      data: { status: "PENDING", appStatus: "UNDER_REVIEW" },
    });

    const approveResult = await approveTradeApplication(createdAppId, {
      track: "DESIGNER",
      tierId: seededTierId,
      discountPercent: 25.0,
      currency: "USD",
      paymentTermsText: "Proforma / 50% Deposit, 50% Pre-Dispatch",
      creditLimit: 25000,
      moq: "1 Custom Rug",
      assignedManager: "Dubai Trade Concierge Lounge",
      welcomeNote: "Welcome Layla and the Atelier Luxe design team.",
    });

    assert.equal(approveResult.success, true);
    assert.ok(approveResult.inviteUrl, "Expected inviteUrl with secure token");

    // Extract raw token from inviteUrl
    const url = new URL(approveResult.inviteUrl!);
    rawInviteToken = url.searchParams.get("token") || "";
    assert.ok(rawInviteToken.length >= 32, "Expected 64-hex cryptographic token");

    // Verify DB entities created atomically
    const user = await db.user.findUnique({
      where: { email: testEmail },
    });
    assert.ok(user, "Expected owner user record");
    assert.equal(user.password, "", "Owner user must be created with NO password before invite acceptance");
    assert.equal(user.tradeStatus, "APPROVED");

    const account = await db.tradeAccount.findUnique({
      where: { userId: user.id },
      include: { members: true, invites: true },
    });
    assert.ok(account, "Expected TradeAccount record");
    assert.equal(account.status, "ACTIVE");
    assert.equal(Number(account.discountPercent), 25.0);
    assert.equal(account.currency, "USD");
    assert.equal(account.paymentTermsText, "Proforma / 50% Deposit, 50% Pre-Dispatch");
    assert.equal(Number(account.creditLimit), 25000);
    assert.equal(account.members.length, 1);
    assert.equal(account.members[0].role, "OWNER");

    // Check single-use invite in DB
    assert.equal(account.invites.length, 1);
    assert.equal(account.invites[0].role, "OWNER");
    assert.equal(account.invites[0].usedAt, null);

    createdAccountId = account.id;
  });

  it("validates an active onboarding invite token", async () => {
    const val = await validateInviteToken(rawInviteToken);
    assert.equal(val.valid, true);
    assert.ok(val.invite);
    assert.equal(val.invite.email, testEmail);
    assert.equal(val.invite.companyName, companyName);
    assert.equal(val.invite.discountPercent, 25.0);
    assert.equal(val.invite.currency, "USD");
  });

  it("rejects invite acceptance if password does not meet security strength rules", async () => {
    const weakRes = await acceptTradeInvite({
      token: rawInviteToken,
      password: "weak",
      acceptAgreement: true,
    });
    assert.equal(weakRes.success, false);
    assert.match(weakRes.message, /uppercase, lowercase, number, and special/i);
  });

  it("rejects invite acceptance if Trade Master Agreement is not accepted", async () => {
    const noAgreeRes = await acceptTradeInvite({
      token: rawInviteToken,
      password: "StrongPassword2026!@",
      acceptAgreement: false,
    });
    assert.equal(noAgreeRes.success, false);
    assert.match(noAgreeRes.message, /Trade Terms to proceed/i);
  });

  it("successfully accepts invite, sets password with bcrypt, logs agreement, and activates member", async () => {
    const acceptRes = await acceptTradeInvite({
      token: rawInviteToken,
      password: "SuperSecretPassword2026!#",
      acceptAgreement: true,
      enable2FA: true,
    });

    assert.equal(acceptRes.success, true);
    assert.equal(acceptRes.redirectUrl, "/trade/portal/dashboard");

    // Verify user password is now hashed and verified
    const user = await db.user.findUnique({
      where: { email: testEmail },
    });
    assert.ok(user?.password && user.password.length > 20, "Expected bcrypt hashed password");
    const isPwCorrect = await bcrypt.compare("SuperSecretPassword2026!#", user!.password);
    assert.equal(isPwCorrect, true, "Bcrypt password comparison must pass");
    assert.ok(user?.emailVerified, "Expected emailVerified timestamp");

    // Verify invite marked as used (cannot be re-used)
    const tokenHash = crypto.createHash("sha256").update(rawInviteToken).digest("hex");
    const invite = await db.tradeInvite.findUnique({
      where: { tokenHash },
    });
    assert.ok(invite?.usedAt, "Invite usedAt timestamp must be recorded");

    // Verify agreement acceptance audit
    const acceptance = await db.tradeAgreementAcceptance.findFirst({
      where: { tradeAccountId: createdAccountId },
      include: { agreement: true },
    });
    assert.ok(acceptance, "Expected trade agreement acceptance record");
    assert.equal(acceptance.agreement?.version || (acceptance as any).agreementVersion, "v2026.1");

    // Verify account state
    const account = await db.tradeAccount.findUnique({
      where: { id: createdAccountId },
    });
    assert.equal(account?.agreementVersionAccepted, "v2026.1");
    assert.ok(account?.agreementAcceptedAt);
  });

  it("enforces single-use invite guarantee (cannot be re-used after redemption)", async () => {
    const val = await validateInviteToken(rawInviteToken);
    assert.equal(val.valid, false);
    assert.equal(val.reason, "USED");
    assert.match(val.message || "", /already been used/i);

    const reAccept = await acceptTradeInvite({
      token: rawInviteToken,
      password: "AnotherPassword123!@",
      acceptAgreement: true,
    });
    assert.equal(reAccept.success, false);
    assert.match(reAccept.message, /already been redeemed/i);
  });

  it("allows admin to edit account terms and records before/after state diff in audit log", async () => {
    const updateRes = await updateTradeAccountTerms(createdAccountId, {
      discountPercent: 28.0,
      currency: "USD",
      paymentTermsText: "Net 30 Days (Approved Credit)",
      creditLimit: 50000,
      moq: "None",
      assignedManager: "Dubai Trade Concierge Lounge",
      notes: "Upgraded discount tier after project commitment.",
    });

    assert.equal(updateRes.success, true);

    const account = await db.tradeAccount.findUnique({
      where: { id: createdAccountId },
    });
    assert.equal(Number(account?.discountPercent), 28.0);
    assert.equal(account?.paymentTermsText, "Net 30 Days (Approved Credit)");
    assert.equal(Number(account?.creditLimit), 50000);

    // Audit log check with before/after diff
    const log = await db.tradeAuditLog.findFirst({
      where: { entityId: createdAccountId, action: "TERMS_UPDATED" },
      orderBy: { createdAt: "desc" },
    });
    assert.ok(log, "Expected TERMS_UPDATED audit log");
    assert.equal((log.previousState as any)?.discountPercent, 25.0);
    assert.equal((log.newState as any)?.discountPercent, 28.0);
  });

  it("allows admin to suspend, reactivate, and revoke trade account access", async () => {
    // 1. Suspend
    const suspendRes = await suspendTradeAccount(createdAccountId, "Compliance review pending.");
    assert.equal(suspendRes.success, true);
    let acc = await db.tradeAccount.findUnique({ where: { id: createdAccountId } });
    assert.equal(acc?.tradeStatus, "SUSPENDED");

    // 2. Reactivate
    const reactivateRes = await reactivateTradeAccount(createdAccountId);
    assert.equal(reactivateRes.success, true);
    acc = await db.tradeAccount.findUnique({ where: { id: createdAccountId } });
    assert.equal(acc?.tradeStatus, "APPROVED");

    // 3. Revoke
    const revokeRes = await revokeTradeAccount(createdAccountId, "Partnership terminated by mutual agreement.");
    assert.equal(revokeRes.success, true);
    acc = await db.tradeAccount.findUnique({ where: { id: createdAccountId } });
    assert.equal(acc?.tradeStatus, "REJECTED");
  });

  it("allows admin to re-issue fresh 72h onboarding invite", async () => {
    const resendRes = await resendTradeInvite(createdAccountId, testEmail);
    assert.equal(resendRes.success, true);
    assert.ok(resendRes.inviteUrl);

    const freshUrl = new URL(resendRes.inviteUrl);
    const freshToken = freshUrl.searchParams.get("token") || "";

    const val = await validateInviteToken(freshToken);
    assert.equal(val.valid, true);
    assert.equal(val.invite?.email, testEmail);
  });
});
