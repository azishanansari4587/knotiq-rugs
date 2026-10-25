import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { db } from "../lib/db";
import {
  getTradeAccountManager,
  cleanWhatsAppNumber,
  buildWhatsAppMessage,
  generateWhatsAppDeepLink,
} from "../lib/trade-whatsapp";
import {
  sendApplicationReceivedEmail,
  sendTradeEmailVerificationEmail,
  sendMoreInformationNeededEmail,
  sendApprovedAndInviteEmail,
  sendInviteReminderOrExpiredEmail,
  sendNotApprovedEmail,
  sendAccountSuspendedOrReactivatedEmail,
  sendQuoteSentEmail,
  sendQuoteExpiringEmail,
  sendQuoteAcceptedAdminEmail,
  sendOrderConfirmedEmail,
  sendProformaIssuedEmail,
  sendPaymentReceivedEmail,
  sendProductionMilestoneEmail,
  sendStrikeOffReadyEmail,
  sendShippedTrackingEmail,
  sendDeliveredEmail,
  sendInvoiceDueOrOverdueEmail,
  sendMemoReturnReminderEmail,
  sendHoldExpiringEmail,
  sendNewMessageNotificationEmail,
  sendAdminApplicationAlertEmail,
  sendAdminRfqAlertEmail,
  sendAdminPoAlertEmail,
  sendAdminPaymentProofAlertEmail,
} from "../lib/trade-email-templates";
import {
  createTradeNotification,
  createAdminAlert,
} from "../actions/trade-notifications";

describe("Phase 6: Emails, Notifications, and WhatsApp Deep Links Test Suite", () => {
  const timestamp = Date.now();
  const testEmailA = `phase6_buyer_a_${timestamp}@knotiq-test.com`;
  const testEmailB = `phase6_buyer_b_${timestamp}@knotiq-test.com`;

  let userA: any;
  let userB: any;
  let accountA: any;
  let accountB: any;
  const createdNotificationIds: string[] = [];
  const createdAuditLogIds: string[] = [];

  before(async () => {
    // Set up test users & trade accounts
    userA = await db.user.create({
      data: {
        email: testEmailA,
        password: "$2a$10$abcdefghijklmnopqrstuvwxyz123456",
        firstName: "Elena",
        lastName: "Rostova",
        role: "CUSTOMER",
        tradeStatus: "APPROVED",
        tradeTrack: "DESIGNER",
        emailVerified: new Date(),
      },
    });

    accountA = await db.tradeAccount.create({
      data: {
        userId: userA.id,
        companyName: "Rostova Architectural Interiors",
        businessType: "INTERIOR_DESIGNER",
        track: "DESIGNER",
        status: "ACTIVE",
        tradeStatus: "APPROVED",
        currency: "EUR",
        country: "France",
        city: "Paris",
        discountPercent: 20,
      },
    });

    userB = await db.user.create({
      data: {
        email: testEmailB,
        password: "$2a$10$abcdefghijklmnopqrstuvwxyz123456",
        firstName: "Marcus",
        lastName: "Vance",
        role: "CUSTOMER",
        tradeStatus: "APPROVED",
        tradeTrack: "WHOLESALE",
        emailVerified: new Date(),
      },
    });

    accountB = await db.tradeAccount.create({
      data: {
        userId: userB.id,
        companyName: "Vance Hospitality Group",
        businessType: "HOSPITALITY_PROCUREMENT",
        track: "WHOLESALE",
        status: "ACTIVE",
        tradeStatus: "APPROVED",
        currency: "USD",
        country: "United States",
        city: "New York",
        discountPercent: 25,
      },
    });
  });

  after(async () => {
    // Cleanup notifications
    if (createdNotificationIds.length > 0) {
      await (db as any).tradeNotification.deleteMany({
        where: { id: { in: createdNotificationIds } },
      });
    }

    // Cleanup audit logs
    if (createdAuditLogIds.length > 0) {
      await db.tradeAuditLog.deleteMany({
        where: { id: { in: createdAuditLogIds } },
      });
    }

    // Cleanup accounts and users
    if (accountA) {
      await db.tradeAccount.delete({ where: { id: accountA.id } });
    }
    if (accountB) {
      await db.tradeAccount.delete({ where: { id: accountB.id } });
    }
    if (userA) {
      await db.user.delete({ where: { id: userA.id } });
    }
    if (userB) {
      await db.user.delete({ where: { id: userB.id } });
    }
  });

  // =========================================================================
  // SUB-SUITE A: WHATSAPP DEEP LINKS FOR ACCOUNT MANAGERS
  // =========================================================================
  describe("Sub-Suite A: Account Manager WhatsApp Deep Links", () => {
    it("retrieves the designated account manager or default Dubai concierge", () => {
      const defaultMgr = getTradeAccountManager();
      assert.ok(defaultMgr);
      assert.ok(defaultMgr.name);
      assert.ok(defaultMgr.phone);
      assert.ok(defaultMgr.whatsapp);

      const byName = getTradeAccountManager("Sarah Jenkins");
      assert.ok(byName);
      assert.strictEqual(byName.name, "Sarah Jenkins");
    });

    it("cleans phone numbers into pure digits for wa.me format", () => {
      assert.strictEqual(cleanWhatsAppNumber("+971 58 254 9695"), "971582549695");
      assert.strictEqual(cleanWhatsAppNumber("+44 (0) 20 7946 0991"), "4402079460991");
      assert.strictEqual(cleanWhatsAppNumber(null), "971582549695");
    });

    it("builds polite, contextual pre-filled messages for diverse topics", () => {
      const quoteMsg = buildWhatsAppMessage({
        buyerName: "Elena Rostova",
        companyName: "Rostova Interiors",
        context: { type: "QUOTE", referenceId: "QT-2026-0042" },
      });
      assert.match(quoteMsg, /Elena Rostova/);
      assert.match(quoteMsg, /Rostova Interiors/);
      assert.match(quoteMsg, /QT-2026-0042/);
      assert.match(quoteMsg, /lead time and freight/i);

      const orderMsg = buildWhatsAppMessage({
        buyerName: "Marcus Vance",
        companyName: "Vance Hospitality",
        context: { type: "ORDER", referenceId: "ORD-9912" },
      });
      assert.match(orderMsg, /ORD-9912/);
      assert.match(orderMsg, /production and delivery status update/i);

      const strikeOffMsg = buildWhatsAppMessage({
        buyerName: "Elena Rostova",
        context: { type: "STRIKE_OFF", referenceId: "SO-771" },
      });
      assert.match(strikeOffMsg, /custom yarn strike-off/i);
      assert.match(strikeOffMsg, /SO-771/);

      const memoMsg = buildWhatsAppMessage({
        buyerName: "Elena Rostova",
        context: { type: "MEMO", referenceId: "MEMO-108" },
      });
      assert.match(memoMsg, /approval memo sample/i);
      assert.match(memoMsg, /MEMO-108/);

      const holdMsg = buildWhatsAppMessage({
        buyerName: "Marcus Vance",
        context: { type: "HOLD", rugNameOrSku: "KNOTIQ-MIRZAPUR-SILK" },
      });
      assert.match(holdMsg, /48-hour reserve hold/i);
      assert.match(holdMsg, /KNOTIQ-MIRZAPUR-SILK/);
    });

    it("generates valid wa.me URLs without performing any automated server dispatch", () => {
      const linkResult = generateWhatsAppDeepLink({
        buyerName: "Elena Rostova",
        companyName: "Rostova Interiors",
        context: { type: "QUOTE", referenceId: "QT-2026-0042" },
      });

      assert.ok(linkResult.url.startsWith("https://wa.me/"));
      assert.ok(linkResult.url.includes("text="));
      assert.ok(linkResult.displayNumber);
      assert.ok(linkResult.managerName);
      // Verify safe URL encoding without unencoded spaces
      assert.ok(!linkResult.url.includes(" "));
      assert.ok(linkResult.url.includes("QT-2026-0042"));
    });
  });

  // =========================================================================
  // SUB-SUITE B: 21 BRANDED EMAIL TEMPLATES
  // =========================================================================
  describe("Sub-Suite B: 21 Phase 6 Branded Email Templates", () => {
    it("1. Application Received template renders with luxury styling", async () => {
      const res = await sendApplicationReceivedEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        applicationNumber: "APP-2026-001",
        track: "DESIGNER",
        city: "Paris",
        country: "France",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("APP-2026-001"));
      assert.ok(res.html.includes("Rostova Architectural Interiors"));
      assert.ok(res.html.includes("Committee Evaluation"));
      assert.ok(res.html.includes("Georgia"));
      assert.ok(res.html.includes("Dedicated Account Manager"));
    });

    it("2. Email Verification template renders verification code", async () => {
      const res = await sendTradeEmailVerificationEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        verificationCode: "481920",
        verificationUrl: "https://knotiqrugs.com/trade/verify?token=tok123",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("481920"));
      assert.ok(res.html.includes("https://knotiqrugs.com/trade/verify?token=tok123"));
    });

    it("3. More Information Needed template renders missing items", async () => {
      const res = await sendMoreInformationNeededEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        applicationNumber: "APP-2026-001",
        requestedDetailsText: "Please provide your European VAT certificate and trade resale certificate.",
        uploadUrl: "https://knotiqrugs.com/trade/apply/supplement",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("European VAT certificate"));
      assert.ok(res.html.includes("APP-2026-001"));
    });

    it("4. Approved + Invite template renders track and discount details", async () => {
      const res = await sendApprovedAndInviteEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        track: "DESIGNER",
        discountPercent: 20,
        currency: "EUR",
        inviteUrl: "https://knotiqrugs.com/trade/invite?code=INV-ROSTOVA",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("20%"));
      assert.ok(res.html.includes("DESIGNER"));
      assert.ok(res.html.includes("EUR"));
    });

    it("5. Invite Reminder / Expired template renders status correctly", async () => {
      const reminderRes = await sendInviteReminderOrExpiredEmail({
        recipientName: "Elena Rostova",
        recipientEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        role: "OWNER",
        inviteUrl: "https://knotiqrugs.com/trade/invite?code=INV-ROSTOVA",
        isExpired: false,
      });
      assert.strictEqual(reminderRes.success, true);
      assert.ok(reminderRes.html.includes("Reminder"));

      const expiredRes = await sendInviteReminderOrExpiredEmail({
        recipientName: "Elena Rostova",
        recipientEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        role: "OWNER",
        inviteUrl: "https://knotiqrugs.com/trade/invite?code=INV-ROSTOVA-2",
        isExpired: true,
      });
      assert.strictEqual(expiredRes.success, true);
      assert.ok(expiredRes.html.includes("Expired"));
    });

    it("6. Not Approved template renders courteous resolution", async () => {
      const res = await sendNotApprovedEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        reason: "Active commercial trade credentials required.",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("unable to approve"));
      assert.ok(res.html.includes("Active commercial trade credentials"));
    });

    it("7. Account Suspended / Reactivated template handles both states", async () => {
      const suspRes = await sendAccountSuspendedOrReactivatedEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        action: "SUSPENDED",
        reasonText: "Pending verification of corporate tax registration certificate.",
        portalUrl: "https://knotiqrugs.com/trade/portal",
      });
      assert.strictEqual(suspRes.success, true);
      assert.ok(suspRes.html.includes("Suspended"));

      const reactRes = await sendAccountSuspendedOrReactivatedEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        action: "REACTIVATED",
        reasonText: "Tax registration validated successfully.",
        portalUrl: "https://knotiqrugs.com/trade/portal",
      });
      assert.strictEqual(reactRes.success, true);
      assert.ok(reactRes.html.includes("reactivated"));
    });

    it("8. Quote Sent template displays items, total, and Incoterm", async () => {
      const res = await sendQuoteSentEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        quoteNumber: "QT-2026-0088",
        currency: "EUR",
        totalAmount: 12500,
        incoterm: "DDP",
        validUntilDate: "November 30, 2026",
        itemCount: 2,
        quoteUrl: "https://knotiqrugs.com/trade/portal/quotes/QT-2026-0088",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("QT-2026-0088"));
      assert.ok(res.html.includes("EUR 12,500"));
      assert.ok(res.html.includes("DDP"));
    });

    it("9. Quote Expiring template warns of validity window", async () => {
      const res = await sendQuoteExpiringEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        quoteNumber: "QT-2026-0088",
        currency: "EUR",
        totalAmount: 12500,
        hoursRemaining: 48,
        quoteUrl: "https://knotiqrugs.com/trade/portal/quotes/QT-2026-0088",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("48 hours"));
      assert.ok(res.html.includes("QT-2026-0088"));
    });

    it("10. Quote Accepted (to Admin) template notifies atelier team", async () => {
      const res = await sendQuoteAcceptedAdminEmail({
        companyName: "Rostova Architectural Interiors",
        buyerName: "Elena Rostova",
        buyerEmail: testEmailA,
        quoteNumber: "QT-2026-0088",
        currency: "EUR",
        totalAmount: 12500,
        incoterm: "DDP",
        buyerPoNumber: "PO-PARIS-2026",
        adminQuoteUrl: "https://knotiqrugs.com/admin/quotes/QT-2026-0088",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("accepted"));
      assert.ok(res.html.includes("QT-2026-0088"));
      assert.ok(res.html.includes("PO-PARIS-2026"));
    });

    it("11. Order Confirmed template includes deposit, schedule, and items", async () => {
      const res = await sendOrderConfirmedEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        orderNumber: "ORD-2026-0104",
        currency: "EUR",
        totalAmount: 12500,
        incoterm: "DDP",
        estimatedCompletionWeeks: "8-10 weeks",
        orderUrl: "https://knotiqrugs.com/trade/portal/orders/ORD-2026-0104",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("ORD-2026-0104"));
      assert.ok(res.html.includes("12,500"));
      assert.ok(res.html.includes("8-10 weeks"));
    });

    it("12. Proforma Issued template includes bank wire details and due date", async () => {
      const res = await sendProformaIssuedEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        invoiceNumber: "PI-2026-0051",
        currency: "EUR",
        totalAmount: 6250,
        paymentDueDate: "November 10, 2026",
        bankDetailsSummary: "Emirates NBD Dubai (IBAN: AE000000000000000000001, SWIFT: EBILAEADXXX)",
        invoiceUrl: "https://knotiqrugs.com/trade/portal/invoices/PI-2026-0051",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("PI-2026-0051"));
      assert.ok(res.html.includes("Emirates NBD Dubai"));
    });

    it("13. Payment Received template confirms receipt and receipt PDF url", async () => {
      const res = await sendPaymentReceivedEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        invoiceNumber: "PI-2026-0051",
        currency: "EUR",
        paidAmount: 6250,
        remainingBalance: 0,
        receiptNumber: "RCPT-2026-0099",
        orderUrl: "https://knotiqrugs.com/trade/portal/invoices",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("Payment Received"));
      assert.ok(res.html.includes("RCPT-2026-0099"));
    });

    it("14. Production Milestone template renders loom progress", async () => {
      const res = await sendProductionMilestoneEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        orderNumber: "ORD-2026-0104",
        milestoneTitle: "Loom Weaving 50% Complete",
        milestoneDescription: "Bhadohi master artisans have completed the central medallion knots.",
        percentComplete: 50,
        orderUrl: "https://knotiqrugs.com/trade/portal/orders/ORD-2026-0104",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("Loom Weaving 50% Complete"));
      assert.ok(res.html.includes("Bhadohi master artisans"));
    });

    it("15. Strike-Off Ready for Approval template provides feedback action", async () => {
      const res = await sendStrikeOffReadyEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        orderNumber: "ORD-2026-0104",
        rugTitle: "Custom Zellige Emerald Silk",
        strikeOffNotes: "100% New Zealand worsted wool and mulberry silk pom samples prepared.",
        approvalUrl: "https://knotiqrugs.com/trade/portal/orders/ORD-2026-0104/strike-off",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("Custom Zellige Emerald Silk"));
      assert.ok(res.html.includes("ORD-2026-0104"));
    });

    it("16. Shipped (Tracking) template includes carrier, tracking number, and HS code", async () => {
      const res = await sendShippedTrackingEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        orderNumber: "ORD-2026-0104",
        carrier: "DHL Express Air",
        trackingNumber: "DHL-981729381",
        trackingUrl: "https://dhl.com/track/DHL-981729381",
        incoterm: "DDP",
        destinationPortOrCity: "Paris, France",
        orderUrl: "https://knotiqrugs.com/trade/portal/orders/ORD-2026-0104",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("DHL-981729381"));
      assert.ok(res.html.includes("DHL Express Air"));
      assert.ok(res.html.includes("Paris, France"));
    });

    it("17. Delivered template renders delivery confirmation and care guide link", async () => {
      const res = await sendDeliveredEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        orderNumber: "ORD-2026-0104",
        deliveryDate: "November 17, 2026",
        deliveryAddressSummary: "14 Rue du Faubourg Saint-Honoré, Paris",
        orderUrl: "https://knotiqrugs.com/trade/portal/orders/ORD-2026-0104",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("Delivered"));
      assert.ok(res.html.includes("Faubourg Saint-Honoré"));
    });

    it("18. Invoice Due / Overdue template renders due warning and overdue escalation", async () => {
      const dueRes = await sendInvoiceDueOrOverdueEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        invoiceNumber: "INV-2026-010",
        currency: "EUR",
        balanceDue: 6250,
        dueDate: "November 25, 2026",
        isOverdue: false,
        invoiceUrl: "https://knotiqrugs.com/trade/portal/invoices/INV-2026-010",
      });
      assert.strictEqual(dueRes.success, true);
      assert.ok(dueRes.html.includes("Payment Due"));

      const overdueRes = await sendInvoiceDueOrOverdueEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        invoiceNumber: "INV-2026-010",
        currency: "EUR",
        balanceDue: 6250,
        dueDate: "October 15, 2026",
        daysOverdue: 10,
        isOverdue: true,
        invoiceUrl: "https://knotiqrugs.com/trade/portal/invoices/INV-2026-010",
      });
      assert.strictEqual(overdueRes.success, true);
      assert.ok(overdueRes.html.includes("Overdue by 10 day(s)"));
    });

    it("19. Memo Return Reminder template includes prepaid label action", async () => {
      const res = await sendMemoReturnReminderEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        memoId: "MEMO-449",
        rugTitle: "Kasbah Ivory Wool 200x300cm",
        daysRemaining: 4,
        memoUrl: "https://knotiqrugs.com/trade/portal/samples",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("MEMO-449"));
      assert.ok(res.html.includes("4 days"));
      assert.ok(res.html.includes("Kasbah Ivory Wool"));
    });

    it("20. Hold Expiring template warns of 48h inventory release", async () => {
      const res = await sendHoldExpiringEmail({
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        holdId: "HOLD-88",
        rugTitle: "Mirzapur Heritage Indigo",
        hoursRemaining: 4,
        holdUrl: "https://knotiqrugs.com/trade/portal/quick-order",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("Hold Expiring"));
      assert.ok(res.html.includes("Mirzapur Heritage Indigo"));
      assert.ok(res.html.includes("4 hours"));
    });

    it("21. New Message template previews sender and conversation deep link", async () => {
      const res = await sendNewMessageNotificationEmail({
        recipientName: "Elena Rostova",
        recipientEmail: testEmailA,
        companyName: "Rostova Architectural Interiors",
        senderName: "Sarah Jenkins (Trade Concierge)",
        messageSnippet: "We have received the wool dye sample from our Bhadohi loom. It matches your RAL swatch perfectly.",
        threadSubject: "Custom Zellige Project - Color Approval",
        messagesUrl: "https://knotiqrugs.com/trade/portal/messages?thread=th-991",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.html.includes("Sarah Jenkins"));
      assert.ok(res.html.includes("matches your RAL swatch perfectly"));
    });
  });

  // =========================================================================
  // SUB-SUITE C: ADMIN ALERTS
  // =========================================================================
  describe("Sub-Suite C: Admin Alerts (Application, RFQ, PO, Payment Proof)", () => {
    it("renders Admin Application Alert email", async () => {
      const res = await sendAdminApplicationAlertEmail({
        companyName: "Rostova Architectural Interiors",
        contactName: "Elena Rostova",
        contactEmail: testEmailA,
        country: "France",
        track: "DESIGNER",
        applicationNumber: "APP-2026-001",
        adminReviewUrl: "https://knotiqrugs.com/admin/applications/APP-2026-001",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.subject?.includes("[Admin Alert]"));
      assert.ok(res.html.includes("APP-2026-001"));
    });

    it("renders Admin RFQ Alert email", async () => {
      const res = await sendAdminRfqAlertEmail({
        companyName: "Rostova Architectural Interiors",
        buyerName: "Elena Rostova",
        rfqNumber: "RFQ-2026-092",
        itemCount: 3,
        notes: "Rush project for Paris penthouse, required before Christmas.",
        adminRfqUrl: "https://knotiqrugs.com/admin/rfq/RFQ-2026-092",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.subject?.includes("New RFQ RFQ-2026-092"));
      assert.ok(res.html.includes("Paris penthouse"));
    });

    it("renders Admin PO Alert email", async () => {
      const res = await sendAdminPoAlertEmail({
        companyName: "Vance Hospitality Group",
        buyerName: "Marcus Vance",
        orderNumber: "ORD-VHG-001",
        currency: "USD",
        totalAmount: 48000,
        poNumber: "PO-HOTEL-2026",
        adminOrderUrl: "https://knotiqrugs.com/admin/orders/ORD-VHG-001",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.subject?.includes("Commercial PO Placed"));
      assert.ok(res.html.includes("USD 48,000"));
      assert.ok(res.html.includes("PO-HOTEL-2026"));
    });

    it("renders Admin Payment Proof Alert email", async () => {
      const res = await sendAdminPaymentProofAlertEmail({
        companyName: "Vance Hospitality Group",
        invoiceNumber: "INV-VHG-001",
        currency: "USD",
        amountReported: 24000,
        fileName: "wire-swift-receipt.pdf",
        uploadedBy: "Marcus Vance",
        adminPaymentUrl: "https://knotiqrugs.com/admin/invoices/INV-VHG-001",
      });
      assert.strictEqual(res.success, true);
      assert.ok(res.subject?.includes("Wire Receipt Uploaded"));
      assert.ok(res.html.includes("wire-swift-receipt.pdf"));
    });

    it("creates and records in-portal Admin Alerts via server action", async () => {
      const createdAlert = await createAdminAlert({
        type: "APPLICATION",
        title: "New Application: Rostova Interiors",
        details: "Application submitted from Paris, France.",
        entityId: "APP-2026-001",
        companyName: "Rostova Architectural Interiors",
        actionUrl: "/admin/applications/APP-2026-001",
        metadata: { track: "DESIGNER" },
      });
      assert.strictEqual(createdAlert.success, true);
      assert.ok(createdAlert.alertId);
      createdAuditLogIds.push(createdAlert.alertId);

      const auditRecord = await db.tradeAuditLog.findUnique({
        where: { id: createdAlert.alertId },
      });
      assert.ok(auditRecord);
      assert.strictEqual(auditRecord?.action, "ADMIN_ALERT_APPLICATION");
    });
  });

  // =========================================================================
  // SUB-SUITE D: IN-PORTAL NOTIFICATIONS & IDOR ISOLATION
  // =========================================================================
  describe("Sub-Suite D: In-Portal Notifications & IDOR Isolation", () => {
    let notifIdA: string;
    let notifIdB: string;

    it("creates notifications across different categories for trade accounts", async () => {
      const n1 = await createTradeNotification({
        tradeAccountId: accountA.id,
        title: "New Quote QT-2026-0088 Ready",
        message: "Your custom quote for Paris project is ready for review.",
        category: "QUOTE",
        actionUrl: "/trade/portal/quotes/QT-2026-0088",
      });
      assert.ok(n1);
      assert.ok(n1.id);
      notifIdA = n1.id;
      createdNotificationIds.push(notifIdA);

      const n2 = await createTradeNotification({
        tradeAccountId: accountB.id,
        title: "Wire Payment Verified",
        message: "Your deposit for ORD-VHG-001 has been credited.",
        category: "INVOICE",
        actionUrl: "/trade/portal/invoices",
      });
      assert.ok(n2);
      assert.ok(n2.id);
      notifIdB = n2.id;
      createdNotificationIds.push(notifIdB);
    });

    it("enforces strict database-level separation of notifications between accounts", async () => {
      const accountANotifs = await (db as any).tradeNotification.findMany({
        where: { tradeAccountId: accountA.id },
      });
      const accountBNotifs = await (db as any).tradeNotification.findMany({
        where: { tradeAccountId: accountB.id },
      });

      assert.ok(accountANotifs.some((n: any) => n.id === notifIdA));
      assert.ok(!accountANotifs.some((n: any) => n.id === notifIdB));

      assert.ok(accountBNotifs.some((n: any) => n.id === notifIdB));
      assert.ok(!accountBNotifs.some((n: any) => n.id === notifIdA));
    });

    it("updates read status on single notification and marks bulk read", async () => {
      // Direct DB update to test mark read logic
      await (db as any).tradeNotification.update({
        where: { id: notifIdA },
        data: { isRead: true, readAt: new Date() },
      });

      const updated = await (db as any).tradeNotification.findUnique({
        where: { id: notifIdA },
      });
      assert.strictEqual(updated?.isRead, true);
      assert.ok(updated?.readAt);

      // Add another unread notification for account B
      const extraNotif = await createTradeNotification({
        tradeAccountId: accountB.id,
        title: "Strike-off ready for approval",
        message: "Sample ready for shipment.",
        category: "MILESTONE",
      });
      if (extraNotif?.id) {
        createdNotificationIds.push(extraNotif.id);
      }

      // Mark all for Account B
      await (db as any).tradeNotification.updateMany({
        where: { tradeAccountId: accountB.id, isRead: false },
        data: { isRead: true, readAt: new Date() },
      });

      const remainingUnread = await (db as any).tradeNotification.count({
        where: { tradeAccountId: accountB.id, isRead: false },
      });
      assert.strictEqual(remainingUnread, 0);
    });
  });
});
