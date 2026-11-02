import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  generateNewsletterToken,
  verifyNewsletterToken,
  hashIpOrUserAgent,
} from "../lib/newsletter/tokens";
import {
  CONFIRMED_PHYSICAL_ADDRESS,
  CONSENT_TEXT_VERSION,
  GENERIC_SUCCESS_MESSAGE,
  SENDER_EMAIL,
  SENDER_NAME,
  SUPPORT_EMAIL,
  SUPPORT_WHATSAPP,
} from "../lib/newsletter/constants";
import {
  renderConfirmationEmail,
  renderWelcomeEmail,
  renderAlreadySubscribedEmail,
  renderCampaignEmail,
} from "../lib/newsletter/email-templates";
import { MockConsoleProvider } from "../lib/newsletter/provider";

describe("Newsletter System — Security, Tokens & Verification Architecture", () => {
  test("generates and verifies HMAC-signed tokens with expiration integrity", () => {
    const email = "collector@curator.com";
    const subscriberId = "sub_123456789";

    const confirmToken = generateNewsletterToken(email, "CONFIRM", subscriberId, 7);
    const prefsToken = generateNewsletterToken(email, "PREFS", subscriberId, 30);
    const unsubToken = generateNewsletterToken(email, "UNSUB", subscriberId, 90);
    const dataToken = generateNewsletterToken(email, "DATA", subscriberId, 1);

    // Verify valid tokens
    const verifyConfirm = verifyNewsletterToken(confirmToken, "CONFIRM");
    assert.equal(verifyConfirm.valid, true);
    assert.equal(verifyConfirm.payload?.email, email);
    assert.equal(verifyConfirm.payload?.subscriberId, subscriberId);
    assert.equal(verifyConfirm.payload?.type, "CONFIRM");

    const verifyPrefs = verifyNewsletterToken(prefsToken, "PREFS");
    assert.equal(verifyPrefs.valid, true);
    assert.equal(verifyPrefs.payload?.type, "PREFS");

    const verifyUnsub = verifyNewsletterToken(unsubToken, "UNSUB");
    assert.equal(verifyUnsub.valid, true);
    assert.equal(verifyUnsub.payload?.type, "UNSUB");

    const verifyData = verifyNewsletterToken(dataToken, "DATA");
    assert.equal(verifyData.valid, true);
    assert.equal(verifyData.payload?.type, "DATA");

    // Action mismatch rejection (e.g. attempting to use UNSUB token as CONFIRM)
    const crossActionVerify = verifyNewsletterToken(unsubToken, "CONFIRM");
    assert.equal(crossActionVerify.valid, false);

    // Tampered token rejection
    const tampered = confirmToken.slice(0, -6) + "xxxxxx";
    const verifyTampered = verifyNewsletterToken(tampered, "CONFIRM");
    assert.equal(verifyTampered.valid, false);

    // Expired token rejection
    const expiredToken = generateNewsletterToken(email, "CONFIRM", subscriberId, -1);
    const verifyExpired = verifyNewsletterToken(expiredToken, "CONFIRM");
    assert.equal(verifyExpired.valid, false);
    assert.equal(verifyExpired.expired, true);
  });

  test("hashes IP addresses and User-Agents via deterministic one-way SHA-256", () => {
    const ip = "192.168.1.1";
    const ua = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";

    const hash1 = hashIpOrUserAgent(ip);
    const hash2 = hashIpOrUserAgent(ip);
    const hashUa = hashIpOrUserAgent(ua);

    assert.equal(hash1, hash2);
    assert.equal(hash1.length, 64);
    assert.notEqual(hash1, ip);
    assert.notEqual(hash1, hashUa);
  });

  test("preserves invariant confirmed C04 physical address across all email footers", () => {
    assert.equal(CONFIRMED_PHYSICAL_ADDRESS.cityState, "Devpurwa, Bhadohi-Mirzapur 231001, UP, India");
    assert.equal(SUPPORT_WHATSAPP, "+971 544829117");
    assert.equal(SUPPORT_EMAIL, "info@knotiqrugs.com");

    const confirmResult = renderConfirmationEmail({
      recipientEmail: "test@example.com",
      confirmUrl: "https://knotiqrugs.com/en/newsletter/confirm?token=xyz",
      unsubscribeUrl: "https://knotiqrugs.com/en/unsubscribe?token=abc",
      preferencesUrl: "https://knotiqrugs.com/en/newsletter/preferences?token=def",
      locale: "en",
    });

    assert.ok(confirmResult.html.includes("Devpurwa, Bhadohi-Mirzapur 231001, UP, India"));
    assert.ok(confirmResult.html.includes("+971 544829117"));
    assert.ok(confirmResult.html.includes("info@knotiqrugs.com"));

    // Check size limit: Under 102KB to prevent Gmail clipping
    const htmlByteLength = Buffer.byteLength(confirmResult.html, "utf8");
    assert.ok(htmlByteLength < 100 * 1024, `Confirmation email size ${htmlByteLength} exceeds 100KB`);
  });

  test("renders honest, editorial welcome email without fake discount codes", () => {
    const welcomeResult = renderWelcomeEmail({
      recipientEmail: "collector@interiors.com",
      subscriberName: "Vance",
      unsubscribeUrl: "https://knotiqrugs.com/en/unsubscribe?token=abc",
      preferencesUrl: "https://knotiqrugs.com/en/newsletter/preferences?token=def",
      locale: "en",
    });

    // Invariant: zero fake discount codes or invented marketing claims
    assert.ok(!welcomeResult.html.includes("WELCOME10"));
    assert.ok(!welcomeResult.html.includes("10% OFF"));
    assert.ok(!welcomeResult.html.includes("DISCOUNT"));
    assert.ok(welcomeResult.html.includes("Devpurwa, Bhadohi-Mirzapur 231001, UP, India"));
    assert.ok(welcomeResult.html.includes("Dear Vance,"));
  });

  test("renders localized Arabic RTL templates with complete typography", () => {
    const welcomeAr = renderWelcomeEmail({
      recipientEmail: "client@dubai.ae",
      unsubscribeUrl: "https://knotiqrugs.com/ar/unsubscribe?token=abc",
      preferencesUrl: "https://knotiqrugs.com/ar/newsletter/preferences?token=def",
      locale: "ar",
    });

    assert.ok(welcomeAr.html.includes("direction: rtl"));
    assert.ok(welcomeAr.html.includes("بهادوهي"));
    assert.ok(welcomeAr.html.includes("كوتيك رغز"));
  });

  test("mock email transport handles batching and individual sends safely in test environment", async () => {
    const mock = new MockConsoleProvider();

    const sendRes = await mock.sendEmail({
      to: "test@knotiqrugs.com",
      subject: "Test Single Send",
      html: "<p>Test</p>",
    });

    assert.equal(sendRes.success, true);
    assert.ok(sendRes.messageId?.startsWith("mock_msg_"));
    assert.equal(mock.sentMails.length, 1);

    const batchRes = await mock.sendBatch([
      { to: "sub1@knotiqrugs.com", subject: "B1", html: "<p>1</p>" },
      { to: "sub2@knotiqrugs.com", subject: "B2", html: "<p>2</p>" },
    ]);

    assert.equal(batchRes.success, true);
    assert.equal(batchRes.results.length, 2);
    assert.equal(mock.sentMails.length, 3);
  });
});
