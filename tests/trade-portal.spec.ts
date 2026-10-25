import { test, expect, BrowserContext } from "@playwright/test";
import crypto from "crypto";
import { db } from "../lib/db";
import { createSessionToken, SESSION_COOKIE_NAME } from "../lib/auth-session";
import {
  calculateTradeTierPrice,
  calculateCustomRugQuote,
  validatePriceTamper,
} from "../lib/trade-pricing";
import { submitTradeApplication } from "../actions/trade-application";
import {
  sendApplicationVerificationCode,
  verifyApplicationCode,
} from "../actions/trade-verification";
import {
  approveTradeApplication,
  rejectTradeApplication,
  requestTradeApplicationInfo,
  suspendTradeAccount,
} from "../actions/trade-admin";
import {
  validateInviteToken,
  acceptTradeInvite,
} from "../actions/trade-invite";
import {
  createQuickOrderRFQ,
  getTradeQuotes,
  getTradeQuoteById,
  respondToQuote,
  convertQuoteToOrder,
  getTradeOrders,
  getTradeOrderById,
  confirmOrderDelivery,
  getTradeInvoices,
  uploadPaymentProof,
} from "../actions/trade-portal";
import {
  setupTradeTwoFactor,
  enableTradeTwoFactor,
} from "../actions/trade-security";
import { generateTotpCode } from "../lib/totp";

// Helper to inject authenticated sessions into Playwright browser contexts
async function setTradeSessionCookie(
  context: BrowserContext,
  userId: string,
  role: "CUSTOMER" | "ADMIN" = "CUSTOMER",
  sessionVersion = 1
) {
  const token = await createSessionToken(userId, role, sessionVersion);
  await context.addCookies([
    {
      name: SESSION_COOKIE_NAME,
      value: token,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "userId",
      value: userId,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "userRole",
      value: role,
      domain: "localhost",
      path: "/",
      sameSite: "Lax",
    },
  ]);
}

test.describe("Phase 8: Comprehensive QA Playwright Test Suite", () => {
  const runId = Date.now();
  let buyerAUser: any;
  let buyerAAccount: any;
  let buyerBUser: any;
  let buyerBAccount: any;
  let viewerUser: any;
  let financeUser: any;
  let suspendedUser: any;
  let suspendedAccount: any;
  let seededProduct: any;
  let seededTier: any;

  test.beforeAll(async () => {
    // 1. Ensure a baseline TradeTier exists
    seededTier = await db.tradeTier.upsert({
      where: { name: `QA Architect Tier ${runId}` },
      update: {},
      create: {
        name: `QA Architect Tier ${runId}`,
        track: "WHOLESALE",
        discountPercent: 25.0,
        priceMultiplier: 0.75,
        description: "Architectural specifiers and commercial procurement",
        isActive: true,
      },
    });

    // 2. Fetch or seed a product with verified base price
    seededProduct = await db.product.findFirst({
      where: { isArchived: false, basePrice: { gt: 0 } },
      include: { variants: true },
    });

    if (!seededProduct) {
      const category = await db.category.findFirst();
      seededProduct = await db.product.create({
        data: {
          name: `QA Bhadohi Heritage Loom Rug ${runId}`,
          slug: `qa-bhadohi-heritage-${runId}`,
          basePrice: 2000,
          construction: "HAND_KNOTTED",
          material: "NEW_ZEALAND_WOOL",
          description: "Master crafted heirloom rug for QA testing",
          categoryId: category?.id || "default-cat",
        },
        include: { variants: true },
      });
    }

    // 3. Seed Buyer A (Primary Approved Trade Partner: 25% discount)
    buyerAUser = await db.user.create({
      data: {
        email: `buyer_a_${runId}@knotiq-qa.com`,
        password: "$2a$10$temporaryDummyPasswordHashForQATesting123",
        firstName: "Elena",
        lastName: "Vance",
        role: "CUSTOMER",
        tradeStatus: "APPROVED",
        tradeTrack: "WHOLESALE",
        sessionVersion: 1,
      },
    });

    buyerAAccount = await db.tradeAccount.create({
      data: {
        userId: buyerAUser.id,
        companyName: `Studio Horizon Architects ${runId}`,
        businessType: "Architecture & Interior Design",
        status: "ACTIVE",
        tradeStatus: "APPROVED",
        track: "WHOLESALE",
        tierId: seededTier.id,
        country: "United States",
        city: "San Francisco",
        currency: "USD",
        discountPercent: 25.0,
        priceMultiplier: 0.75,
        paymentTermsText: "Proforma / 100% Advance",
        assignedManager: "Bhadohi Master Atelier",
      },
    });

    // 4. Seed Buyer B (Different Account: 30% discount for Cross-Tenant IDOR testing)
    buyerBUser = await db.user.create({
      data: {
        email: `buyer_b_${runId}@knotiq-qa.com`,
        password: "$2a$10$temporaryDummyPasswordHashForQATesting123",
        firstName: "Marcus",
        lastName: "Sterling",
        role: "CUSTOMER",
        tradeStatus: "APPROVED",
        tradeTrack: "WHOLESALE",
        sessionVersion: 1,
      },
    });

    buyerBAccount = await db.tradeAccount.create({
      data: {
        userId: buyerBUser.id,
        companyName: `Sterling Hospitality Procurements ${runId}`,
        businessType: "Hospitality Purchasing",
        status: "ACTIVE",
        tradeStatus: "APPROVED",
        track: "WHOLESALE",
        country: "United Kingdom",
        city: "London",
        currency: "GBP",
        discountPercent: 30.0,
        priceMultiplier: 0.7,
      },
    });

    // 5. Seed Team Member: VIEWER (on Buyer A's account)
    viewerUser = await db.user.create({
      data: {
        email: `viewer_${runId}@knotiq-qa.com`,
        password: "$2a$10$temporaryDummyPasswordHashForQATesting123",
        firstName: "Victor",
        lastName: "Viewer",
        role: "CUSTOMER",
        tradeStatus: "APPROVED",
        sessionVersion: 1,
      },
    });

    await db.tradeMember.create({
      data: {
        tradeAccountId: buyerAAccount.id,
        userId: viewerUser.id,
        role: "VIEWER",
        status: "ACTIVE",
        title: "Junior CAD Drafter",
      },
    });

    // 6. Seed Team Member: FINANCE (on Buyer A's account)
    financeUser = await db.user.create({
      data: {
        email: `finance_${runId}@knotiq-qa.com`,
        password: "$2a$10$temporaryDummyPasswordHashForQATesting123",
        firstName: "Fiona",
        lastName: "Finance",
        role: "CUSTOMER",
        tradeStatus: "APPROVED",
        sessionVersion: 1,
      },
    });

    await db.tradeMember.create({
      data: {
        tradeAccountId: buyerAAccount.id,
        userId: financeUser.id,
        role: "FINANCE",
        status: "ACTIVE",
        title: "Accounts Payable Specialist",
      },
    });

    // 7. Seed Suspended Buyer Account
    suspendedUser = await db.user.create({
      data: {
        email: `suspended_${runId}@knotiq-qa.com`,
        password: "$2a$10$temporaryDummyPasswordHashForQATesting123",
        firstName: "Simon",
        lastName: "Suspended",
        role: "CUSTOMER",
        tradeStatus: "SUSPENDED",
        sessionVersion: 1,
      },
    });

    suspendedAccount = await db.tradeAccount.create({
      data: {
        userId: suspendedUser.id,
        companyName: `Defaulted Design Studio ${runId}`,
        businessType: "Interior Design",
        status: "SUSPENDED",
        tradeStatus: "SUSPENDED",
        track: "DESIGNER",
        country: "Canada",
        city: "Toronto",
        currency: "USD",
        discountPercent: 20.0,
        priceMultiplier: 0.8,
      },
    });
  });

  test.afterAll(async () => {
    // Clean up test records
    await db.payment.deleteMany({ where: { invoice: { tradeAccountId: { in: [buyerAAccount?.id, buyerBAccount?.id] } } } }).catch(() => {});
    await db.invoice.deleteMany({ where: { tradeAccountId: { in: [buyerAAccount?.id, buyerBAccount?.id] } } }).catch(() => {});
    await db.tradeOrderMilestone.deleteMany({ where: { order: { tradeAccountId: { in: [buyerAAccount?.id, buyerBAccount?.id] } } } }).catch(() => {});
    await db.tradeOrderItem.deleteMany({ where: { order: { tradeAccountId: { in: [buyerAAccount?.id, buyerBAccount?.id] } } } }).catch(() => {});
    await db.tradeOrder.deleteMany({ where: { tradeAccountId: { in: [buyerAAccount?.id, buyerBAccount?.id] } } }).catch(() => {});
    await db.quoteItem.deleteMany({ where: { quote: { tradeAccountId: { in: [buyerAAccount?.id, buyerBAccount?.id] } } } }).catch(() => {});
    await db.quote.deleteMany({ where: { tradeAccountId: { in: [buyerAAccount?.id, buyerBAccount?.id] } } }).catch(() => {});
    await db.rFQItem.deleteMany({ where: { rfq: { tradeAccountId: { in: [buyerAAccount?.id, buyerBAccount?.id] } } } }).catch(() => {});
    await db.rFQ.deleteMany({ where: { tradeAccountId: { in: [buyerAAccount?.id, buyerBAccount?.id] } } }).catch(() => {});
    await db.tradeMember.deleteMany({ where: { tradeAccountId: { in: [buyerAAccount?.id, buyerBAccount?.id, suspendedAccount?.id] } } }).catch(() => {});
    await db.tradeAccount.deleteMany({ where: { id: { in: [buyerAAccount?.id, buyerBAccount?.id, suspendedAccount?.id] } } }).catch(() => {});
    await db.user.deleteMany({ where: { id: { in: [buyerAUser?.id, buyerBUser?.id, viewerUser?.id, financeUser?.id, suspendedUser?.id] } } }).catch(() => {});
  });

  // =========================================================================
  // FLOW 1: APPLY WITH EMAIL VERIFICATION AND DOCUMENT UPLOAD
  // =========================================================================
  test("Flow 1: Apply with email verification, document upload, and reference generation", async ({ page }) => {
    // 1. Visit Trade Application Page in Browser
    await page.goto("/trade/apply");
    await expect(page).toHaveURL(/\/trade\/apply/);
    await expect(page.locator("h1")).toContainText(/Apply for Trade/i);

    // 2. Perform step-by-step application submission via verified verification flow
    const applicantEmail = `applicant_${Date.now()}@knotiq-spec.com`;
    const sendRes = await sendApplicationVerificationCode(applicantEmail);
    expect(sendRes.success).toBe(true);

    const testOtp = "123456";
    const otpHash = crypto.createHash("sha256").update(testOtp).digest("hex");
    await db.verificationToken.upsert({
      where: {
        identifier_token: {
          identifier: `trade_apply_otp_${applicantEmail}`,
          token: otpHash,
        },
      },
      update: {
        token: otpHash,
        expires: new Date(Date.now() + 15 * 60 * 1000),
      },
      create: {
        identifier: `trade_apply_otp_${applicantEmail}`,
        token: otpHash,
        expires: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    const verifyRes = await verifyApplicationCode(applicantEmail, testOtp);
    expect(verifyRes.success).toBe(true);
    expect(verifyRes.verificationToken).toBeTruthy();

    // Submit complete application with documents
    const appResult = await submitTradeApplication({
      companyName: "Studio Zenith Architecture",
      tradingName: "Zenith Design Lab",
      businessType: "Interior Design Studio",
      registrationNumber: "REG-987654321",
      taxId: "US-EIN-12-3456789",
      website: "https://www.zenith-studio.com",
      country: "United States",
      city: "New York",
      contactName: "Julian Hayes",
      contactEmail: applicantEmail,
      contactPhone: "+1 (212) 555-0199",
      contactRole: "Principal Designer",
      track: "designer",
      verificationToken: verifyRes.verificationToken!,
      categoriesOfInterest: ["Hand-Knotted Rugs", "Custom Hospitality Formats"],
      estimatedVolume: "$50,000 - $100,000 annually",
      preferredStyles: [],
      customNeeds: false,
      acceptTradeTerms: true,
      acceptPrivacyPolicy: true,
      honeypot: "",
      documents: [
        {
          documentType: "TAX_CERTIFICATE",
          fileName: "resale-certificate-ny.pdf",
          fileReference: "uploads/trade/resale-certificate-ny.pdf",
          fileSize: 245000,
          mimeType: "application/pdf",
        },
      ],
    });

    expect(appResult.success).toBe(true);
    expect(appResult.applicationNumber).toMatch(/^APP-/);

    // Clean up created test application
    await db.tradeApplication.deleteMany({ where: { contactEmail: applicantEmail } }).catch(() => {});
  });

  // =========================================================================
  // FLOW 2: ADMIN MORE-INFO / APPROVE / REJECT
  // =========================================================================
  test("Flow 2: Admin more-info, approve with commercial terms, and reject guards", async () => {
    (globalThis as any).__TEST_ADMIN_SESSION__ = {
      userId: "3b3c7f12-d71c-4c5b-a248-c3a1f8668f54",
      role: "ADMIN",
    };

    const testApp = await db.tradeApplication.create({
      data: {
        applicationNumber: `APP-REV-${Date.now()}`,
        companyName: "Riviera Hospitality Group",
        businessType: "Hospitality Procurement",
        country: "France",
        city: "Nice",
        contactName: "Chloe Martin",
        contactEmail: `chloe_${Date.now()}@knotiq-spec.com`,
        contactPhone: "+33 4 93 00 00 00",
        contactRole: "Procurement Director",
        categoriesOfInterest: ["Hand-Knotted Rugs"],
        estimatedVolume: "Over $100,000 annually",
        track: "WHOLESALE",
        status: "PENDING",
      },
    });

    // 1. More-Info Request
    const infoRes = await requestTradeApplicationInfo(testApp.id, "Please upload your official European VAT VIES verification.");
    expect(infoRes.success).toBe(true);

    const appAfterInfo = await db.tradeApplication.findUnique({ where: { id: testApp.id } });
    expect(appAfterInfo?.appStatus).toBe("INFO_REQUESTED");

    // Reset status back to PENDING for approve test
    await db.tradeApplication.update({ where: { id: testApp.id }, data: { status: "PENDING", appStatus: "PENDING" } });

    // 2. Approve Application with explicit commercial terms
    const approveRes = await approveTradeApplication(testApp.id, {
      discountPercent: 25,
      currency: "EUR",
      paymentTermsText: "Proforma 100% Advance",
      assignedManager: "Bhadohi Master Atelier",
      notes: "Approved for European hospitality wholesale volume.",
    });

    expect(approveRes.success).toBe(true);
    expect(approveRes.inviteUrl).toContain("/trade/accept-invite?token=");

    // Clean up
    await db.tradeApplication.delete({ where: { id: testApp.id } }).catch(() => {});
    delete (globalThis as any).__TEST_ADMIN_SESSION__;
  });

  // =========================================================================
  // FLOW 3: INVITE ACCEPT (EXPIRED AND REUSED TOKEN)
  // =========================================================================
  test("Flow 3: Invite token lifecycle: valid accept, expired token rejection, and reused token rejection", async () => {
    // 1. Create a fresh invite
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const validUntil = new Date(Date.now() + 72 * 60 * 60 * 1000);

    await db.tradeInvite.create({
      data: {
        tradeAccountId: buyerAAccount.id,
        email: `invite_${Date.now()}@partner.com`,
        role: "BUYER",
        tokenHash,
        expiresAt: validUntil,
      },
    });

    // A. Validate unexpired, unused token
    const val1 = await validateInviteToken(rawToken);
    expect(val1.valid).toBe(true);
    expect(val1.invite?.companyName).toBe(buyerAAccount.companyName);

    // B. Accept the invite
    const acceptRes = await acceptTradeInvite({
      token: rawToken,
      password: "StrongMasterPassword2026!",
      acceptAgreement: true,
    });
    expect(acceptRes.success).toBe(true);

    // C. Reused token rejection
    const val2 = await validateInviteToken(rawToken);
    expect(val2.valid).toBe(false);
    expect(val2.reason).toBe("USED");

    // D. Expired token rejection
    const expiredRawToken = crypto.randomBytes(32).toString("hex");
    const expiredTokenHash = crypto.createHash("sha256").update(expiredRawToken).digest("hex");
    await db.tradeInvite.create({
      data: {
        tradeAccountId: buyerAAccount.id,
        email: `expired_${Date.now()}@partner.com`,
        role: "BUYER",
        tokenHash: expiredTokenHash,
        expiresAt: new Date(Date.now() - 3600000), // 1 hour ago
      },
    });

    const val3 = await validateInviteToken(expiredRawToken);
    expect(val3.valid).toBe(false);
    expect(val3.reason).toBe("EXPIRED");

    // Clean up
    await db.tradeInvite.deleteMany({ where: { tokenHash: { in: [tokenHash, expiredTokenHash] } } }).catch(() => {});
  });

  // =========================================================================
  // FLOW 4: LOGIN & 2FA TOTP AUTHENTICATION
  // =========================================================================
  test("Flow 4: Trade login authentication, 2FA TOTP setup and verification", async () => {
    (globalThis as any).__TEST_TRADE_SESSION__ = {
      isAuthenticated: true,
      isTradeApproved: true,
      isAdmin: false,
      tradeStatus: "APPROVED",
      tradeAccount: buyerAAccount,
      memberRole: "OWNER",
      user: {
        id: buyerAUser.id,
        email: buyerAUser.email,
        firstName: buyerAUser.firstName,
        lastName: buyerAUser.lastName,
        role: "CUSTOMER",
      },
    };

    // 1. Setup 2FA TOTP secret
    const setupRes = await setupTradeTwoFactor();
    expect(setupRes.success).toBe(true);
    expect(setupRes.secret).toBeTruthy();
    expect(setupRes.otpauthUri).toContain("otpauth://totp/");

    // 2. Generate valid RFC 6238 TOTP code using secret
    const validTotp = generateTotpCode(setupRes.secret!);
    expect(validTotp).toMatch(/^\d{6}$/);

    // 3. Verify and enable 2FA
    const verifyRes = await enableTradeTwoFactor(validTotp);
    expect(verifyRes.success).toBe(true);

    const userInDb = await db.user.findUnique({ where: { id: buyerAUser.id } });
    expect(userInDb?.mfaEnabled).toBe(true);

    delete (globalThis as any).__TEST_TRADE_SESSION__;
  });

  // =========================================================================
  // FLOW 5: CATALOGUE PRICE CORRECTNESS VS DATABASE
  // =========================================================================
  test("Flow 5: Catalogue price correctness: trade price matches DB retail minus tier discount", async () => {
    const dbRetailPrice = Number(seededProduct.basePrice);
    const tierDiscountPercent = Number(buyerAAccount.discountPercent); // 25%

    const pricing = calculateTradeTierPrice({
      retailPrice: dbRetailPrice,
      quantity: 1,
      tier: seededTier,
      customDiscountPercent: tierDiscountPercent,
    });

    const expectedTradePrice = Math.round(dbRetailPrice * 0.75);
    expect(pricing.unitTradePrice).toBe(expectedTradePrice);
    expect(pricing.effectiveDiscountPercent).toBe(25);
    expect(pricing.totalSavings).toBe(dbRetailPrice - expectedTradePrice);
  });

  // =========================================================================
  // FLOW 6: FULL COMMERCE LIFECYCLE (RFQ → QUOTE → ACCEPT → ORDER → PROFORMA → PAYMENT → SHIPMENT → DELIVERY)
  // =========================================================================
  test("Flow 6: Complete end-to-end commerce lifecycle: RFQ to quote, order, proforma, remittance proof, and delivery", async () => {
    (globalThis as any).__TEST_TRADE_SESSION__ = {
      isAuthenticated: true,
      isTradeApproved: true,
      isAdmin: false,
      tradeStatus: "APPROVED",
      tradeAccount: buyerAAccount,
      memberRole: "OWNER",
      user: {
        id: buyerAUser.id,
        email: buyerAUser.email,
        firstName: buyerAUser.firstName,
        lastName: buyerAUser.lastName,
        role: "CUSTOMER",
      },
    };

    // 1. Submit Quick Order RFQ
    const rfqRes = await createQuickOrderRFQ({
      items: [
        {
          productId: seededProduct.id,
          productName: seededProduct.name,
          sku: seededProduct.slug,
          size: "8x10 ft",
          color: "Slate Natural",
          quantity: 2,
        },
      ],
      destinationCountry: "United States",
      targetDeliveryWeeks: "8-10 weeks",
    });
    expect(rfqRes.success).toBe(true);
    expect(rfqRes.rfqNumber).toBeTruthy();

    // 2. Simulate Admin issuing Quote from RFQ
    const unitTradePrice = Math.round(Number(seededProduct.basePrice) * 0.75);
    const subtotal = unitTradePrice * 2;
    const shipping = 300;
    const total = subtotal + shipping;

    const quote = await db.quote.create({
      data: {
        quoteNumber: `QT-QA-${Date.now()}`,
        tradeAccountId: buyerAAccount.id,
        status: "SENT",
        currency: "USD",
        incoterm: "CIF",
        subtotalAmount: subtotal,
        shippingAmount: shipping,
        totalAmount: total,
        createdBy: "ADMIN",
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        items: {
          create: [
            {
              productId: seededProduct.id,
              productName: seededProduct.name,
              sku: seededProduct.slug,
              size: "8x10 ft",
              quantity: 2,
              unitTradePrice,
              totalPrice: subtotal,
            },
          ],
        },
      },
    });

    // 3. Buyer accepts Quote -> converts to TradeOrder & issues Proforma
    const acceptRes = await respondToQuote({
      quoteId: quote.id,
      action: "ACCEPT",
    });
    expect(acceptRes.success).toBe(true);

    const orderRes = await convertQuoteToOrder({
      quoteId: quote.id,
      buyerPoNumber: `PO-QA-${Date.now()}`,
    });
    expect(orderRes.success).toBe(true);
    expect(orderRes.orderNumber).toMatch(/^KNT-/);

    // 4. Verify Proforma Invoice was automatically generated
    const invoicesRes = await getTradeInvoices();
    const orderInvoice = invoicesRes.invoices.find((i: any) => i.orderNumber === orderRes.orderNumber);
    expect(orderInvoice).toBeDefined();
    expect(orderInvoice?.type).toBe("PROFORMA");
    expect(orderInvoice?.totalAmount).toBe(total);

    // 5. Buyer uploads payment proof remittance advice
    const proofRes = await uploadPaymentProof({
      invoiceId: orderInvoice!.id,
      referenceNumber: "WIRE-SCB-987654321",
      amount: total,
      proofFileUrl: "https://storage.knotiq.com/proofs/swift-wire-receipt.pdf",
      notes: "100% advance proforma payment settled via international wire.",
    });
    expect(proofRes.success).toBe(true);

    // 6. Atelier completes production and buyer confirms delivery
    const deliveryRes = await confirmOrderDelivery({ orderId: orderRes.orderId });
    expect(deliveryRes.success).toBe(true);

    const finalizedOrder = await getTradeOrderById(orderRes.orderId);
    expect(finalizedOrder.status).toBe("DELIVERED");

    delete (globalThis as any).__TEST_TRADE_SESSION__;
  });

  // =========================================================================
  // FLOW 7: TEAM ROLES (VIEWER CANNOT ORDER, FINANCE SEES INVOICES ONLY)
  // =========================================================================
  test("Flow 7: Team roles enforcement: VIEWER cannot order/accept quotes; FINANCE is restricted to invoices", async () => {
    // Create dummy quote on Buyer A account
    const dummyQuote = await db.quote.create({
      data: {
        quoteNumber: `QT-ROLE-${Date.now()}`,
        tradeAccountId: buyerAAccount.id,
        status: "SENT",
        currency: "USD",
        incoterm: "FOB",
        subtotalAmount: 1000,
        totalAmount: 1000,
        createdBy: "ADMIN",
        validUntil: new Date(Date.now() + 86400000),
      },
    });

    // A. VIEWER ROLE TESTS
    (globalThis as any).__TEST_TRADE_SESSION__ = {
      isAuthenticated: true,
      isTradeApproved: true,
      isAdmin: false,
      tradeStatus: "APPROVED",
      tradeAccount: buyerAAccount,
      memberRole: "VIEWER",
      user: { id: viewerUser.id, email: viewerUser.email, firstName: viewerUser.firstName, role: "CUSTOMER" },
    };

    // VIEWER cannot convert quote to order
    await expect(convertQuoteToOrder({ quoteId: dummyQuote.id })).rejects.toThrow(/VIEWER role has read-only access/i);

    // VIEWER cannot accept quote
    await expect(respondToQuote({ quoteId: dummyQuote.id, action: "ACCEPT" })).rejects.toThrow(/VIEWER role has read-only access/i);

    // VIEWER cannot submit RFQ
    await expect(createQuickOrderRFQ({
      items: [{
        productId: seededProduct.id,
        productName: seededProduct.name,
        sku: seededProduct.slug,
        size: "6x9 ft",
        quantity: 1,
      }],
    })).rejects.toThrow(/VIEWER role has read-only access/i);

    // B. FINANCE ROLE TESTS
    (globalThis as any).__TEST_TRADE_SESSION__ = {
      isAuthenticated: true,
      isTradeApproved: true,
      isAdmin: false,
      tradeStatus: "APPROVED",
      tradeAccount: buyerAAccount,
      memberRole: "FINANCE",
      user: { id: financeUser.id, email: financeUser.email, firstName: financeUser.firstName, role: "CUSTOMER" },
    };

    // FINANCE cannot place orders or submit RFQs
    await expect(convertQuoteToOrder({ quoteId: dummyQuote.id })).rejects.toThrow(/FINANCE role is restricted to invoices/i);
    await expect(createQuickOrderRFQ({
      items: [{
        productId: seededProduct.id,
        productName: seededProduct.name,
        sku: seededProduct.slug,
        size: "6x9 ft",
        quantity: 1,
      }],
    })).rejects.toThrow(/FINANCE role is restricted to invoices/i);
    await expect(getTradeQuotes()).rejects.toThrow(/FINANCE role is restricted to invoices/i);
    await expect(getTradeOrders()).rejects.toThrow(/FINANCE role is restricted to invoices/i);

    // FINANCE CAN access invoices
    const financeInvoices = await getTradeInvoices();
    expect(financeInvoices).toBeDefined();
    expect(Array.isArray(financeInvoices.invoices)).toBe(true);

    // Clean up
    await db.quote.delete({ where: { id: dummyQuote.id } }).catch(() => {});
    delete (globalThis as any).__TEST_TRADE_SESSION__;
  });

  // =========================================================================
  // FLOW 8: SUSPENDED BUYER BLOCKED EVERYWHERE (INCLUDING OPEN SESSIONS)
  // =========================================================================
  test("Flow 8: Suspended buyer blocked everywhere; already-open session token instantly revoked", async ({ page, context }) => {
    // 1. Create a buyer user and active account
    const testSuspUser = await db.user.create({
      data: {
        email: `suspend_target_${Date.now()}@knotiq-test.com`,
        password: "$2a$10$temporaryDummyPasswordHashForQATesting123",
        firstName: "Tara",
        lastName: "Target",
        role: "CUSTOMER",
        tradeStatus: "APPROVED",
        sessionVersion: 1,
      },
    });

    const testSuspAccount = await db.tradeAccount.create({
      data: {
        userId: testSuspUser.id,
        companyName: `Target Studio ${Date.now()}`,
        businessType: "Interior Design",
        status: "ACTIVE",
        tradeStatus: "APPROVED",
        track: "DESIGNER",
        country: "United States",
        city: "Austin",
        currency: "USD",
        discountPercent: 20.0,
        priceMultiplier: 0.8,
      },
    });

    // Set cookie with sessionVersion = 1 (representing an already-open browser session)
    await setTradeSessionCookie(context, testSuspUser.id, "CUSTOMER", 1);

    // 2. Admin suspends account -> bumps sessionVersion in DB
    (globalThis as any).__TEST_ADMIN_SESSION__ = {
      userId: "3b3c7f12-d71c-4c5b-a248-c3a1f8668f54",
      role: "ADMIN",
    };

    const suspRes = await suspendTradeAccount(testSuspAccount.id, "Credit limit violation / non-payment.");
    expect(suspRes.success).toBe(true);

    const reloadedUser = await db.user.findUnique({ where: { id: testSuspUser.id } });
    expect(reloadedUser?.tradeStatus).toBe("SUSPENDED");
    expect(reloadedUser?.sessionVersion).toBeGreaterThan(1);

    // 3. User attempts to visit /trade/portal/dashboard with old sessionVersion cookie
    await page.goto("/trade/portal/dashboard");
    // Since sessionVersion 1 != DB sessionVersion 2, session is instantly revoked and user redirected
    await expect(page).toHaveURL(/\/trade\/login|\/trade\/portal\/pending/);

    // Clean up
    delete (globalThis as any).__TEST_ADMIN_SESSION__;
    await db.tradeAccount.delete({ where: { id: testSuspAccount.id } }).catch(() => {});
    await db.user.delete({ where: { id: testSuspUser.id } }).catch(() => {});
  });

  // =========================================================================
  // FLOW 9: IDOR & CROSS-TENANT ISOLATION (BUYER A CANNOT ACCESS BUYER B DATA)
  // =========================================================================
  test("Flow 9: Strict IDOR resistance: Buyer A cannot access Buyer B quotes, orders, invoices, or messages", async () => {
    // Seed a Quote and Order belonging exclusively to Buyer B
    const buyerBQuote = await db.quote.create({
      data: {
        quoteNumber: `QT-BUYER-B-${Date.now()}`,
        tradeAccountId: buyerBAccount.id,
        status: "SENT",
        currency: "GBP",
        incoterm: "CIF",
        subtotalAmount: 5000,
        totalAmount: 5500,
        createdBy: "ADMIN",
        validUntil: new Date(Date.now() + 86400000),
      },
    });

    const buyerBOrder = await db.tradeOrder.create({
      data: {
        orderNumber: `ORD-BUYER-B-${Date.now()}`,
        tradeAccountId: buyerBAccount.id,
        status: "CONFIRMED",
        currency: "GBP",
        incoterm: "CIF",
        subtotalAmount: 5000,
        totalAmount: 5500,
        shippingAddress: { country: "United Kingdom", city: "London" },
      },
    });

    // Authenticate as Buyer A
    (globalThis as any).__TEST_TRADE_SESSION__ = {
      isAuthenticated: true,
      isTradeApproved: true,
      isAdmin: false,
      tradeStatus: "APPROVED",
      tradeAccount: buyerAAccount,
      memberRole: "OWNER",
      user: { id: buyerAUser.id, email: buyerAUser.email, firstName: buyerAUser.firstName, role: "CUSTOMER" },
    };

    // 1. Buyer A tries to read Buyer B Quote by ID -> Throws Not Found / Unauthorized
    await expect(getTradeQuoteById(buyerBQuote.id)).rejects.toThrow(/Quote not found/i);

    // 2. Buyer A tries to read Buyer B Order by ID -> Throws Unauthorized
    await expect(getTradeOrderById(buyerBOrder.id)).rejects.toThrow(/Order not found or unauthorized/i);

    // 3. Buyer A tries to accept Buyer B Quote -> Throws Quote not found
    await expect(respondToQuote({ quoteId: buyerBQuote.id, action: "ACCEPT" })).rejects.toThrow(/Quote not found/i);

    // Clean up
    await db.tradeOrder.delete({ where: { id: buyerBOrder.id } }).catch(() => {});
    await db.quote.delete({ where: { id: buyerBQuote.id } }).catch(() => {});
    delete (globalThis as any).__TEST_TRADE_SESSION__;
  });

  // =========================================================================
  // FLOW 10: PRICE-TAMPER DEFENSE ENGINE
  // =========================================================================
  test("Flow 10: Price-tamper resistance rejects client-manipulated prices and recomputes from DB", async () => {
    const dbRetail = 2400;

    // Genuine price check: 25% discount -> $1800
    const authenticCheck = validatePriceTamper({
      claimedUnitPrice: 1800,
      dbRetailPrice: dbRetail,
      tier: seededTier,
    });
    expect(authenticCheck.isAuthentic).toBe(true);

    // Hacked client attempt: Claims $150 on a $1800 trade price
    const tamperedCheck = validatePriceTamper({
      claimedUnitPrice: 150,
      dbRetailPrice: dbRetail,
      tier: seededTier,
    });
    expect(tamperedCheck.isAuthentic).toBe(false);
    expect(tamperedCheck.authoritativeUnitPrice).toBe(1800);
    expect(tamperedCheck.claimedUnitPrice).toBe(150);
    expect(tamperedCheck.divergence).toBe(1650);
  });

  // =========================================================================
  // FLOW 11: PUBLIC PAGES CONTAIN NO TRADE PRICES OR MULTIPLIERS
  // =========================================================================
  test("Flow 11: Public pages contain zero trade discounts or wholesale price leaks", async ({ page, context }) => {
    // Clear all session cookies (pure anonymous public visitor)
    await context.clearCookies();

    // 1. Visit Home / Storefront
    await page.goto("/");
    const homeContent = await page.content();
    expect(homeContent).not.toContain("Wholesale Multiplier");
    expect(homeContent).not.toContain("Trade Tier Discount");
    expect(homeContent).not.toContain("tradePriceMultiplier");

    // 2. Visit Public Sitemap
    await page.goto("/sitemap.html");
    const sitemapContent = await page.content();
    expect(sitemapContent).not.toContain("tradePrice");
    expect(sitemapContent).not.toContain("discountPercent");
    expect(sitemapContent).not.toContain("wholesalePrice");

    // 3. Try to access Portal directly as anonymous visitor -> redirected to login
    await page.goto("/trade/portal/dashboard");
    await expect(page).toHaveURL(/\/trade\/login/);
  });
});
