import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { db } from "../lib/db";
import {
  getBuyerDashboardData,
  validateSkusOrCsv,
  createQuickOrderRFQ,
  getTradeQuotes,
  getTradeQuoteById,
  respondToQuote,
  convertQuoteToOrder,
  requestCustomQuote,
  getTradeOrders,
  getTradeOrderById,
  respondToStrikeOff,
  confirmOrderDelivery,
  submitOrderClaim,
  getTradeSamplesAndMemos,
  requestMemoExtension,
  createRugHold,
  releaseRugHold,
  getTradeProjects,
  getTradeProjectById,
  createTradeProject,
  addRugToProject,
  toggleProjectSharing,
  getPublicProjectShare,
  getTradeInvoices,
  uploadPaymentProof,
  getTradeAccountProfile,
  createTradeAddress,
  getTradeMessages,
  sendTradeMessage,
} from "../actions/trade-portal";

describe("Phase 4: Buyer Portal (International Feature Set) Integration Tests", () => {
  const testEmail = `buyer_portal_${Date.now()}@knotiq-spec.com`;
  const companyName = "Studio Horizon Architecture";
  let testUserId = "";
  let testAccountId = "";
  let seededProductId = "";
  let seededVariantId = "";
  let seededSku = "";

  let createdQuoteId = "";
  let createdOrderId = "";
  let createdProjectId = "";
  let projectShareToken = "";
  let createdInvoiceId = "";
  let createdHoldId = "";
  let createdAddressId = "";

  before(async () => {
    // 1. Create a confirmed user & trade account
    const user = await db.user.create({
      data: {
        email: testEmail,
        password: "$2a$10$abcdefghijklmnopqrstuvwxyz123456", // dummy hash
        firstName: "Elena",
        lastName: "Rostova",
        role: "CUSTOMER",
        tradeStatus: "APPROVED",
        tradeTrack: "DESIGNER",
      },
    });
    testUserId = user.id;

    const account = await db.tradeAccount.create({
      data: {
        userId: user.id,
        companyName,
        businessType: "Architecture & Interior Design",
        track: "DESIGNER",
        tradeStatus: "APPROVED",
        country: "United Arab Emirates",
        city: "Dubai",
        currency: "USD",
        discountPercent: 25.0,
        priceMultiplier: 0.75,
        creditLimit: 50000,
        paymentTermsText: "Net 30 Days Wire Transfer",
        assignedManager: "Amina Al-Mansoor",
        approvedAt: new Date(),
      },
    });
    testAccountId = account.id;

    // 2. Set up global test session hook for trade actions
    (globalThis as any).__TEST_TRADE_SESSION__ = {
      isAuthenticated: true,
      isTradeApproved: true,
      isAdmin: false,
      tradeStatus: "APPROVED",
      tradeTrack: "DESIGNER",
      tradeAccount: {
        id: account.id,
        userId: user.id,
        companyName: account.companyName,
        businessType: account.businessType,
        tradeStatus: "APPROVED",
        track: "DESIGNER",
        country: "United Arab Emirates",
        city: "Dubai",
        currency: "USD",
        discountPercent: 25.0,
        priceMultiplier: 0.75,
        creditLimit: 50000,
        paymentTermsText: "Net 30 Days Wire Transfer",
        assignedManager: "Amina Al-Mansoor",
        approvedAt: account.approvedAt,
      },
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: "CUSTOMER",
      },
    };

    // 3. Ensure a test product and variant exist
    const product = await db.product.findFirst({
      where: { isArchived: false, variants: { some: {} } },
      include: { variants: true },
    });

    assert.ok(product, "Expected at least one active product with variants in DB");
    seededProductId = product.id;
    seededVariantId = product.variants[0].id;
    seededSku = product.variants[0].sku;
  });

  after(async () => {
    delete (globalThis as any).__TEST_TRADE_SESSION__;

    // Cleanup created test records
    try {
      if (createdAddressId) {
        await db.tradeAddress.delete({ where: { id: createdAddressId } }).catch(() => null);
      }
      if (createdHoldId) {
        await db.tradeHold.delete({ where: { id: createdHoldId } }).catch(() => null);
      }
      if (createdOrderId) {
        await db.tradeOrderMilestone.deleteMany({ where: { orderId: createdOrderId } }).catch(() => null);
        await db.tradeOrderItem.deleteMany({ where: { orderId: createdOrderId } }).catch(() => null);
        await db.tradeOrder.delete({ where: { id: createdOrderId } }).catch(() => null);
      }
      if (createdQuoteId) {
        await db.quoteItem.deleteMany({ where: { quoteId: createdQuoteId } }).catch(() => null);
        await db.quoteVersion.deleteMany({ where: { quoteId: createdQuoteId } }).catch(() => null);
        await db.quote.delete({ where: { id: createdQuoteId } }).catch(() => null);
      }
      if (createdProjectId) {
        await db.tradeProjectItem.deleteMany({ where: { projectId: createdProjectId } }).catch(() => null);
        await db.tradeProject.delete({ where: { id: createdProjectId } }).catch(() => null);
      }
      if (createdInvoiceId) {
        await db.invoice.delete({ where: { id: createdInvoiceId } }).catch(() => null);
      }
      if (testAccountId) {
        await db.tradeAccount.delete({ where: { id: testAccountId } }).catch(() => null);
      }
      if (testUserId) {
        await db.user.delete({ where: { id: testUserId } }).catch(() => null);
      }
    } catch (cleanupErr) {
      console.warn("Cleanup warning:", cleanupErr);
    }
  });

  it("1. getBuyerDashboardData: retrieves comprehensive onboarding checklist, account manager & metrics", async () => {
    const data = await getBuyerDashboardData();
    assert.ok(data, "Dashboard data should be returned");
    assert.equal(data.account.companyName, companyName);
    assert.equal(data.account.track, "DESIGNER");
    assert.ok(data.accountManager, "Account manager card data must be present");
    assert.ok(data.accountManager.name, "Account manager name must be present");
    assert.ok(data.accountManager.email, "Account manager email must be present");
    assert.ok(Array.isArray(data.onboardingChecklist), "Onboarding checklist must be an array");
    assert.ok(data.onboardingChecklist.length > 0, "Onboarding checklist should contain items");
    assert.equal(typeof data.account.availableCredit, "number");
  });

  it("2. validateSkusOrCsv: parses SKUs and computes server-gated trade pricing with tier discount", async () => {
    const csvInput = `SKU\tQuantity\n${seededSku}\t2\nINVALID-SKU-999\t1`;
    const res = await validateSkusOrCsv(csvInput);

    assert.equal(res.validItems.length, 1, "Expected 1 valid item matched to DB variant");
    assert.equal(res.invalidItems.length, 1, "Expected 1 invalid item for unrecognized SKU");

    const valid = res.validItems[0];
    assert.equal(valid.sku, seededSku);
    assert.equal(valid.quantity, 2);
    // Verified server-calculated price: discountPercent is 25%
    const expectedUnitPrice = valid.retailPrice * 0.75;
    assert.equal(valid.unitTradePrice, expectedUnitPrice, "Unit trade price must match 25% discount tier");
    assert.equal(valid.totalTradePrice, expectedUnitPrice * 2);
  });

  it("3. requestCustomQuote: creates custom bespoke RFQ with specifications and target delivery", async () => {
    const rfqRes = await requestCustomQuote({
      productName: "Penthouse Burj Crown Custom Rug",
      size: "12x15 ft",
      shape: "Rectangle",
      craft: "Hand-Knotted",
      material: "60% Hand-spun Wool / 40% Raw Mulberry Silk",
      targetDeliveryWeeks: "10-12 weeks",
      notes: "Custom geometric motif with sage green and cream accents.",
      quantity: 1,
    });

    assert.equal(rfqRes.success, true);
    assert.ok(rfqRes.rfqNumber, "RFQ number must be returned");

    // Also seed a formal Quote record to test quote revision and conversion
    const q = await db.quote.create({
      data: {
        quoteNumber: `QUO-SPEC-${Date.now()}`,
        tradeAccountId: testAccountId,
        status: "SENT",
        version: 1,
        currency: "USD",
        subtotalAmount: 7200,
        shippingAmount: 450,
        totalAmount: 7650,
        incoterm: "DAP",
        leadTimeWeeks: "8-10 weeks",
        validUntil: new Date(Date.now() + 14 * 86400000),
        createdBy: testUserId,
        items: {
          create: [
            {
              productId: seededProductId,
              productName: "Penthouse Custom Rug",
              sku: seededSku,
              size: "12x15 ft",
              craft: "Hand-Knotted",
              material: "Wool and Silk",
              quantity: 1,
              unitTradePrice: 7200,
              totalPrice: 7200,
            },
          ],
        },
      },
    });
    createdQuoteId = q.id;

    const fetchedQuote = await getTradeQuoteById(createdQuoteId);
    assert.ok(fetchedQuote, "Must be able to fetch created quote detail");
    assert.equal(fetchedQuote.quoteNumber, q.quoteNumber);
    assert.equal(fetchedQuote.status, "SENT");
  });

  it("4. respondToQuote: allows buyer to request revision and accept quotes", async () => {
    // 1. Request revision
    const revRes = await respondToQuote({
      quoteId: createdQuoteId,
      action: "REVISION_REQUESTED",
      comments: "Please adjust the silk proportion to 50% and quote airfreight option.",
    });
    assert.equal(revRes.success, true);

    let q = await getTradeQuoteById(createdQuoteId);
    assert.equal(q.status, "REVISION_REQUESTED");

    // 2. Accept quote
    const acceptRes = await respondToQuote({
      quoteId: createdQuoteId,
      action: "ACCEPT",
      comments: "Commercial terms and lead time accepted.",
    });
    assert.equal(acceptRes.success, true);

    q = await getTradeQuoteById(createdQuoteId);
    assert.equal(q.status, "ACCEPTED");
  });

  it("5. convertQuoteToOrder: seamlessly converts accepted quote into TradeOrder with PO number", async () => {
    const convertRes = await convertQuoteToOrder({
      quoteId: createdQuoteId,
      buyerPoNumber: "PO-HORIZON-2026-0042",
    });

    assert.equal(convertRes.success, true);
    assert.ok(convertRes.orderId, "Order ID must be generated");
    assert.ok(convertRes.orderNumber, "Order number must be generated");
    createdOrderId = convertRes.orderId!;

    const order = await getTradeOrderById(createdOrderId);
    assert.ok(order, "Trade order must be retrievable");
    assert.equal(order.buyerPoNumber, "PO-HORIZON-2026-0042");
    assert.ok(order.milestones.length > 0, "Order must initialize production milestones");
  });

  it("6. getTradeOrders & respondToStrikeOff: manages production milestone pipeline and strike-off sign-off", async () => {
    const ordersRes = await getTradeOrders();
    assert.ok(ordersRes.orders.length > 0, "Orders list should include the converted order");
    const found = ordersRes.orders.find((o: any) => o.id === createdOrderId);
    assert.ok(found, "Converted order should be in the orders list");

    // Strike-off approval response
    const strikeOffRes = await respondToStrikeOff({
      orderId: createdOrderId,
      approved: true,
      notes: "Strike-off wool dye lot approved for full loom production.",
    });
    assert.equal(strikeOffRes.success, true);
    assert.equal(strikeOffRes.approved, true);

    const updatedOrder = await getTradeOrderById(createdOrderId);
    assert.equal(updatedOrder.strikeOffApproved, true);
  });

  it("7. submitOrderClaim: records damage claim with issue classification and notes", async () => {
    const claimRes = await submitOrderClaim({
      orderId: createdOrderId,
      claimType: "FIBER_DEFECT",
      description: "Minor pile shear irregularity on the top left border.",
      photoUrls: ["/uploads/claims/photo1.jpg"],
    });

    assert.equal(claimRes.success, true);
  });

  it("8. getTradeSamplesAndMemos & requestMemoExtension: manages memo loans and requests extension", async () => {
    // 1. Create a test memo loan in DB
    const returnDueDate = new Date();
    returnDueDate.setDate(returnDueDate.getDate() + 14);

    const memo = await db.tradeMemo.create({
      data: {
        tradeAccountId: testAccountId,
        productId: seededProductId,
        memoNumber: `MEMO-${Date.now()}`,
        status: "ACTIVE_LOAN",
        returnDueDate,
        rugDetails: { rugName: "Sultanabad Heritage Rug", size: "8x10 ft" },
        depositAmount: 150,
        conditionNotes: "Client presentation memo kit",
      },
    });

    const samplesData = await getTradeSamplesAndMemos();
    assert.ok(samplesData.memos.length > 0, "Memos should be listed");
    const foundMemo = samplesData.memos.find((m: any) => m.id === memo.id);
    assert.ok(foundMemo, "Created memo loan should be retrieved");

    // 2. Request extension
    const extRes = await requestMemoExtension({
      memoId: memo.id,
      requestedReturnDate: "2026-11-20",
      reason: "Client rescheduled presentation to next Thursday.",
    });
    assert.equal(extRes.success, true);

    // Cleanup memo
    await db.tradeMemo.delete({ where: { id: memo.id } });
  });

  it("9. createRugHold & releaseRugHold: manages 72-hour inventory reservations", async () => {
    const holdRes = await createRugHold({
      productId: seededProductId,
      variantId: seededVariantId,
      clientLabel: "Holding for client living room approval",
      notes: "Preferred sample reserved",
    });

    assert.equal(holdRes.success, true);
    assert.ok(holdRes.id, "Hold ID must be returned");
    createdHoldId = holdRes.id;

    const samplesData = await getTradeSamplesAndMemos();
    const foundHold = samplesData.holds.find((h: any) => h.id === createdHoldId);
    assert.ok(foundHold, "Active inventory hold must be visible");

    // Release hold
    const relRes = await releaseRugHold({ holdId: createdHoldId });
    assert.equal(relRes.success, true);
  });

  it("10. createTradeProject & getPublicProjectShare: enforces zero prices on client presentation link", async () => {
    // 1. Create project folder
    const projRes = await createTradeProject({
      name: "Emirates Hills Villa 47",
      clientName: "Mr. Al-Zahra",
      notes: "Master bedroom and formal majlis rug selection.",
    });

    assert.equal(projRes.success, true);
    assert.ok(projRes.id, "Project ID must be returned");
    createdProjectId = projRes.id;

    // 2. Add rug item to project
    const addRes = await addRugToProject({
      projectId: createdProjectId,
      productId: seededProductId,
      variantId: seededVariantId,
      roomLabel: "Formal Majlis",
      notes: "Specified size 10x14 ft",
    });
    assert.equal(addRes.success, true);

    // 3. Enable public sharing
    await toggleProjectSharing({
      projectId: createdProjectId,
      isShareable: true,
    });

    const project = await getTradeProjectById(createdProjectId);
    assert.ok(project, "Project detail must be retrievable");
    assert.ok(project.shareToken, "Project must have a secure share token");
    projectShareToken = project.shareToken;

    // 4. Test public client-safe presentation endpoint
    const shareData = await getPublicProjectShare(projectShareToken);
    assert.ok(shareData, "Public share lookup must return data");
    assert.equal(shareData.projectName, "Emirates Hills Villa 47");
    assert.equal(shareData.clientName, "Mr. Al-Zahra");

    // CRITICAL SECURITY ASSERTION: No wholesale, trade, or retail prices anywhere in client share payload
    const serializedShare = JSON.stringify(shareData);
    assert.equal(serializedShare.includes("unitTradePrice"), false, "Trade price must NOT leak into client share payload");
    assert.equal(serializedShare.includes("wholesale"), false, "Wholesale pricing must NOT leak into client share payload");
    assert.equal(serializedShare.includes("discountPercent"), false, "Discount percent must NOT leak into client share payload");
  });

  it("11. getTradeInvoices & uploadPaymentProof: lists invoices and processes remittance advice", async () => {
    // 1. Seed an invoice in DB with retry for remote socket drops
    let inv: any = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        inv = await db.invoice.create({
          data: {
            invoiceNumber: `INV-${Date.now()}-${attempt}`,
            status: "ISSUED",
            tradeAccountId: testAccountId,
            subtotalAmount: 9600,
            taxAmount: 0,
            shippingAmount: 400,
            totalAmount: 10000,
            balanceDue: 10000,
            currency: "USD",
            dueDate: new Date(Date.now() + 30 * 86400000),
          },
        });
        break;
      } catch (e) {
        if (attempt === 2) throw e;
        await new Promise((r) => setTimeout(r, 1000));
      }
    }
    createdInvoiceId = inv.id;

    const invoicesData = await getTradeInvoices();
    assert.ok(invoicesData.invoices.length > 0, "Invoices list should contain invoices");
    assert.equal(invoicesData.currency, "USD");

    // 2. Upload remittance advice
    const proofRes = await uploadPaymentProof({
      invoiceId: createdInvoiceId,
      referenceNumber: "WIRE-TT-998877",
      amount: 10000,
      proofFileUrl: "/uploads/payments/wire_receipt.pdf",
      notes: "Full balance transferred via HSBC UAE.",
    });

    assert.equal(proofRes.success, true);
    assert.ok(proofRes.paymentId);
  });

  it("12. getTradeAccountProfile & createTradeAddress: manages saved destinations and team profile", async () => {
    const profile = await getTradeAccountProfile();
    assert.ok(profile, "Account profile must be retrievable");
    assert.equal(profile.account.companyName, companyName);
    assert.equal(profile.account.creditLimit, 50000);

    const addrRes = await createTradeAddress({
      label: "Jebel Ali Freezone Receiving Bay",
      recipientName: "Tariq Mansoor",
      companyName: "Studio Horizon Logistics Hub",
      phone: "+97148812345",
      streetAddress: "JAFZA South, Warehouse B4",
      city: "Dubai",
      country: "United Arab Emirates",
      postalCode: "00000",
      isDefault: true,
    });

    assert.equal(addrRes.success, true);
    assert.ok(addrRes.id);
    createdAddressId = addrRes.id;

    const updatedProfile = await getTradeAccountProfile();
    assert.ok(updatedProfile.addresses.length > 0, "Saved addresses should include the new destination");
  });

  it("13. sendTradeMessage & getTradeMessages: threaded messages with account manager", async () => {
    const sendRes = await sendTradeMessage({
      content: "Hello Amina, please find our project board updated with the client's final selections.",
      subject: "Project Selections Updated",
      quoteId: createdQuoteId,
    });

    assert.equal(sendRes.success, true);

    const threads = await getTradeMessages({ quoteId: createdQuoteId });
    assert.ok(threads.length > 0, "Message threads should be retrievable");
    assert.equal(threads[0].senderRole, "BUYER");
  });
});
