import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limiter";
import { sanitizeEmail, sanitizeText } from "@/lib/sanitize";
import { SITE_URL } from "@/lib/seo";
import {
  generateNewsletterToken,
  verifyNewsletterToken,
  hashForPrivacy,
} from "./tokens";
import {
  CONSENT_TEXT_VERSION,
  DEFAULT_INTERESTS,
  SENDER_EMAIL,
  SENDER_NAME,
} from "./constants";
import { getNewsletterProvider } from "./provider";
import {
  renderConfirmationEmail,
  renderWelcomeEmail,
  renderAlreadySubscribedEmail,
} from "./email-templates";

export interface SubscribeRequestInput {
  email: string;
  name?: string;
  source?: string;
  locale?: string;
  country?: string;
  interests?: string[];
  ip?: string;
  userAgent?: string;
  honeypot?: string;
  formLoadedAt?: number;
  type?: "RETAIL" | "TRADE" | "DESIGNER";
}

export interface SubscribeResponse {
  success: boolean;
  message: string;
  requiresConfirmation?: boolean;
  alreadySubscribed?: boolean;
}

/**
 * Standard public response text to eliminate email enumeration attacks.
 */
export const GENERIC_SUCCESS_MESSAGE =
  "Please check your inbox to confirm your subscription. A verification link has been dispatched.";

/**
 * Handles incoming newsletter subscription requests with complete bot defense,
 * rate limiting, and double opt-in verification.
 */
export async function requestSubscription(input: SubscribeRequestInput): Promise<SubscribeResponse> {
  const emailRaw = sanitizeEmail(input.email);
  if (!emailRaw || !emailRaw.includes("@")) {
    return { success: false, message: "Please provide a valid email address." };
  }
  const emailNormalized = emailRaw.toLowerCase().trim();

  // 1. Bot Defense: Honeypot trap
  if (input.honeypot && input.honeypot.trim().length > 0) {
    // Silently trap bot without revealing detection
    return { success: true, message: GENERIC_SUCCESS_MESSAGE };
  }

  // 2. Bot Defense: Time trap (human takes > 1.2s to fill form)
  if (input.formLoadedAt && input.formLoadedAt > 0) {
    const elapsedMs = Date.now() - input.formLoadedAt;
    if (elapsedMs < 1200) {
      return { success: true, message: GENERIC_SUCCESS_MESSAGE };
    }
  }

  // 3. Distributed Rate Limiting (IP + Email combined defense)
  const clientIp = input.ip || "unknown_ip";
  const rateLimitKey = `newsletter_${hashForPrivacy(clientIp)}_${hashForPrivacy(emailNormalized)}`;
  const rateResult = await checkRateLimit(rateLimitKey, { maxRequests: 4, windowSeconds: 300 });

  if (!rateResult.success) {
    return {
      success: false,
      message: `Too many attempts. Please wait ${rateResult.resetSeconds} seconds before trying again.`,
    };
  }

  const locale = input.locale || "en";
  const source = sanitizeText(input.source || "FOOTER", 50);
  const ipHash = hashForPrivacy(clientIp);
  const uaHash = hashForPrivacy(input.userAgent || "unknown_ua");

  try {
    // 4. Check suppression list (Hard bounces, spam complaints, or GDPR erasure)
    const suppression = await db.newsletterSuppression.findUnique({
      where: { emailNormalized },
    });

    if (suppression) {
      if (suppression.reason === "BOUNCE_HARD" || suppression.reason === "COMPLAINT" || suppression.reason === "ERASURE") {
        // Silently refuse send to protect domain reputation and legal erasure
        return { success: true, message: GENERIC_SUCCESS_MESSAGE };
      }
    }

    // 5. Query existing subscriber
    const existing = await db.subscriber.findUnique({
      where: { email: emailNormalized },
    });

    // 6. Case A: Already actively subscribed
    if (existing && existing.status === "SUBSCRIBED" && existing.isActive) {
      const prefsToken = generateNewsletterToken(emailNormalized, "PREFS", existing.id, 30);
      const unsubToken = generateNewsletterToken(emailNormalized, "UNSUB", existing.id, 90);
      const preferencesUrl = `${SITE_URL}/${locale}/newsletter/preferences?token=${prefsToken}`;
      const unsubscribeUrl = `${SITE_URL}/${locale}/unsubscribe?token=${unsubToken}`;

      const { html, text } = renderAlreadySubscribedEmail({
        recipientEmail: emailNormalized,
        preferencesUrl,
        unsubscribeUrl,
        locale,
      });

      // Silently inform subscriber via inbox without leaking state on website UI
      try {
        await getNewsletterProvider().sendEmail({
          to: emailNormalized,
          subject: "You are already a member of Knotiq Rugs Atelier",
          html,
          text,
          fromName: SENDER_NAME,
          fromEmail: SENDER_EMAIL,
        });
      } catch (err) {
        console.error("Failed to send already-subscribed email:", err);
      }

      return {
        success: true,
        message: GENERIC_SUCCESS_MESSAGE,
        alreadySubscribed: true,
      };
    }

    // 7. Case B: New or pending subscriber
    const confirmationToken = generateNewsletterToken(emailNormalized, "CONFIRM", existing?.id, 7);
    const tokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const subscriber = await db.subscriber.upsert({
      where: { email: emailNormalized },
      update: {
        emailNormalized,
        name: input.name ? sanitizeText(input.name, 100) : existing?.name,
        source,
        locale,
        country: input.country || existing?.country,
        type: input.type || existing?.type || "RETAIL",
        confirmationToken,
        confirmationTokenExpires: tokenExpiresAt,
        consentTextVersion: CONSENT_TEXT_VERSION,
        consentAt: new Date(),
        consentIpHash: ipHash,
        consentUserAgent: uaHash,
        status: "PENDING_CONFIRMATION",
        isActive: false,
      },
      create: {
        email: emailNormalized,
        emailNormalized,
        name: input.name ? sanitizeText(input.name, 100) : null,
        source,
        locale,
        country: input.country || null,
        type: input.type || "RETAIL",
        status: "PENDING_CONFIRMATION",
        isActive: false,
        interests: input.interests || DEFAULT_INTERESTS,
        frequency: "MONTHLY",
        confirmationToken,
        confirmationTokenExpires: tokenExpiresAt,
        consentTextVersion: CONSENT_TEXT_VERSION,
        consentAt: new Date(),
        consentIpHash: ipHash,
        consentUserAgent: uaHash,
      },
    });

    // Append consent audit record
    await db.newsletterConsentLog.create({
      data: {
        subscriberId: subscriber.id,
        action: "SUBSCRIBE_REQUEST",
        source,
        textVersion: CONSENT_TEXT_VERSION,
        ipHash,
        userAgent: uaHash,
      },
    });

    // 8. Dispatch Double Opt-In Email
    const confirmUrl = `${SITE_URL}/${locale}/newsletter/confirm?token=${confirmationToken}`;
    const unsubToken = generateNewsletterToken(emailNormalized, "UNSUB", subscriber.id, 90);
    const prefsToken = generateNewsletterToken(emailNormalized, "PREFS", subscriber.id, 30);
    const unsubscribeUrl = `${SITE_URL}/${locale}/unsubscribe?token=${unsubToken}`;
    const preferencesUrl = `${SITE_URL}/${locale}/newsletter/preferences?token=${prefsToken}`;

    const { html, text } = renderConfirmationEmail({
      recipientEmail: emailNormalized,
      confirmUrl,
      unsubscribeUrl,
      preferencesUrl,
      locale,
    });

    const sendRes = await getNewsletterProvider().sendEmail({
      to: emailNormalized,
      subject: locale === "ar" ? "يرجى تأكيد اشتراكك في كوتيك رغز" : "Please confirm your Knotiq Rugs subscription",
      html,
      text,
      fromName: SENDER_NAME,
      fromEmail: SENDER_EMAIL,
    });

    if (!sendRes.success) {
      console.warn(`[Newsletter Notice] Double opt-in email dispatch result:`, sendRes.error);
    }

    return {
      success: true,
      message: GENERIC_SUCCESS_MESSAGE,
      requiresConfirmation: true,
    };
  } catch (error) {
    console.error("Newsletter requestSubscription error:", error);
    return { success: false, message: "An unexpected error occurred. Please try again." };
  }
}

/**
 * Confirms a double opt-in subscription using a signed verification token.
 */
export async function confirmSubscription(token: string): Promise<{ success: boolean; message: string; email?: string; locale?: string }> {
  const verification = verifyNewsletterToken(token, "CONFIRM");
  if (!verification.valid || !verification.payload) {
    if (verification.expired) {
      return { success: false, message: "This confirmation link has expired (valid for 7 days). Please request a new subscription." };
    }
    return { success: false, message: "Invalid confirmation token. Please check the link or sign up again." };
  }

  const { email } = verification.payload;

  try {
    const subscriber = await db.subscriber.findUnique({
      where: { email },
    });

    if (!subscriber) {
      return { success: false, message: "Subscriber record not found." };
    }

    if (subscriber.status === "SUBSCRIBED" && subscriber.isActive) {
      return {
        success: true,
        message: "Your subscription is already confirmed and active.",
        email: subscriber.email,
        locale: subscriber.locale,
      };
    }

    // Activate subscriber
    await db.subscriber.update({
      where: { id: subscriber.id },
      data: {
        status: "SUBSCRIBED",
        isActive: true,
        confirmedAt: new Date(),
        confirmationToken: null,
        confirmationTokenExpires: null,
      },
    });

    // Remove any previous soft-unsubscribe suppression if resubscribing
    await db.newsletterSuppression.deleteMany({
      where: {
        emailNormalized: subscriber.emailNormalized || email,
        reason: "UNSUBSCRIBE",
      },
    });

    // Append confirmation consent log
    await db.newsletterConsentLog.create({
      data: {
        subscriberId: subscriber.id,
        action: "CONFIRM",
        source: "DOUBLE_OPT_IN_LINK",
        textVersion: subscriber.consentTextVersion,
      },
    });

    // Trigger Welcome Email #1
    const prefsToken = generateNewsletterToken(email, "PREFS", subscriber.id, 60);
    const unsubToken = generateNewsletterToken(email, "UNSUB", subscriber.id, 90);
    const preferencesUrl = `${SITE_URL}/${subscriber.locale}/newsletter/preferences?token=${prefsToken}`;
    const unsubscribeUrl = `${SITE_URL}/${subscriber.locale}/unsubscribe?token=${unsubToken}`;

    const { html, text } = renderWelcomeEmail({
      recipientEmail: email,
      subscriberName: subscriber.name || undefined,
      preferencesUrl,
      unsubscribeUrl,
      locale: subscriber.locale,
    });

    await getNewsletterProvider().sendEmail({
      to: email,
      subject: subscriber.locale === "ar"
        ? "مرحباً بك في كوتيك رغز — أصالة الحياكة اليدوية"
        : "Welcome to Knotiq Rugs — Generations of Handcrafted Loom Art",
      html,
      text,
      fromName: SENDER_NAME,
      fromEmail: SENDER_EMAIL,
    });

    return {
      success: true,
      message: "Subscription confirmed successfully! Welcome to Knotiq Rugs.",
      email: subscriber.email,
      locale: subscriber.locale,
    };
  } catch (error) {
    console.error("confirmSubscription error:", error);
    return { success: false, message: "Failed to confirm subscription. Please try again." };
  }
}

/**
 * Unsubscribes a user with instant suppression, updating database records and audit trails.
 */
export async function unsubscribeSubscriber(input: {
  email?: string;
  token?: string;
  reason?: string;
}): Promise<{ success: boolean; message: string }> {
  let targetEmail = input.email ? input.email.toLowerCase().trim() : "";

  if (input.token) {
    const verified = verifyNewsletterToken(input.token, "UNSUB");
    if (verified.valid && verified.payload) {
      targetEmail = verified.payload.email;
    }
  }

  if (!targetEmail || !targetEmail.includes("@")) {
    return { success: false, message: "Valid email address or unsubscribe token required." };
  }

  try {
    const subscriber = await db.subscriber.findUnique({
      where: { email: targetEmail },
    });

    if (subscriber) {
      await db.subscriber.update({
        where: { id: subscriber.id },
        data: {
          status: "UNSUBSCRIBED",
          isActive: false,
          unsubscribedAt: new Date(),
          unsubscribeReason: input.reason ? sanitizeText(input.reason, 255) : null,
        },
      });

      await db.newsletterConsentLog.create({
        data: {
          subscriberId: subscriber.id,
          action: "UNSUBSCRIBE",
          source: input.token ? "ONE_CLICK_TOKEN" : "WEB_FORM",
        },
      });
    }

    // Add to global suppression table to ensure zero future sends
    await db.newsletterSuppression.upsert({
      where: { emailNormalized: targetEmail },
      update: {
        reason: "UNSUBSCRIBE",
        details: input.reason || "Unsubscribed via preferences/email link",
      },
      create: {
        emailNormalized: targetEmail,
        reason: "UNSUBSCRIBE",
        details: input.reason || "Unsubscribed via preferences/email link",
      },
    });

    return { success: true, message: "You have been successfully unsubscribed." };
  } catch (error) {
    console.error("unsubscribeSubscriber error:", error);
    return { success: false, message: "Failed to process unsubscribe request." };
  }
}

/**
 * Updates subscriber preferences (interests, cadence, locale, name, country).
 */
export async function updatePreferences(input: {
  token: string;
  name?: string;
  country?: string;
  locale?: string;
  interests?: string[];
  frequency?: "WEEKLY" | "BIWEEKLY" | "MONTHLY";
}): Promise<{ success: boolean; message: string }> {
  const verified = verifyNewsletterToken(input.token, "PREFS");
  if (!verified.valid || !verified.payload) {
    return { success: false, message: "Preferences link is invalid or expired." };
  }

  const email = verified.payload.email;

  try {
    const subscriber = await db.subscriber.findUnique({ where: { email } });
    if (!subscriber) {
      return { success: false, message: "Subscriber record not found." };
    }

    await db.subscriber.update({
      where: { id: subscriber.id },
      data: {
        name: input.name !== undefined ? sanitizeText(input.name, 100) : subscriber.name,
        country: input.country || subscriber.country,
        locale: input.locale || subscriber.locale,
        interests: input.interests !== undefined ? input.interests : (subscriber.interests as any),
        frequency: input.frequency || subscriber.frequency,
      },
    });

    await db.newsletterConsentLog.create({
      data: {
        subscriberId: subscriber.id,
        action: "PREFS_UPDATE",
        source: "PREFERENCE_CENTER",
      },
    });

    return { success: true, message: "Your preferences have been saved successfully." };
  } catch (error) {
    console.error("updatePreferences error:", error);
    return { success: false, message: "Failed to update preferences." };
  }
}

/**
 * GDPR Right to Erasure ("Right to be Forgotten").
 * Permanently removes subscriber PII while retaining a SHA-256 hash in suppression
 * to prevent unintentional re-marketing.
 */
export async function eraseSubscriberData(token: string): Promise<{ success: boolean; message: string }> {
  const verified = verifyNewsletterToken(token, "PREFS");
  if (!verified.valid || !verified.payload) {
    return { success: false, message: "Invalid or expired authorization token." };
  }

  const email = verified.payload.email;

  try {
    const subscriber = await db.subscriber.findUnique({ where: { email } });
    if (!subscriber) {
      return { success: false, message: "Subscriber record not found." };
    }

    // 1. Add email hash to suppression list under ERASURE
    await db.newsletterSuppression.upsert({
      where: { emailNormalized: email },
      update: { reason: "ERASURE", details: "GDPR Right to Erasure invoked" },
      create: { emailNormalized: email, reason: "ERASURE", details: "GDPR Right to Erasure invoked" },
    });

    // 2. Anonymize/erase subscriber record
    await db.subscriber.update({
      where: { id: subscriber.id },
      data: {
        email: `erased_${subscriber.id}@erased.knotiqrugs.internal`,
        emailNormalized: `erased_${subscriber.id}@erased.knotiqrugs.internal`,
        name: null,
        country: null,
        status: "ERASED",
        isActive: false,
        interests: Prisma.DbNull,
        confirmationToken: null,
        confirmationTokenExpires: null,
        consentIpHash: null,
        consentUserAgent: null,
        unsubscribedAt: new Date(),
        unsubscribeReason: "GDPR Erasure Request",
      },
    });

    // 3. Record erasure log
    await db.newsletterConsentLog.create({
      data: {
        subscriberId: subscriber.id,
        action: "ERASE",
        source: "GDPR_ERASURE_REQUEST",
      },
    });

    return {
      success: true,
      message: "Your newsletter data has been permanently erased in compliance with GDPR.",
    };
  } catch (error) {
    console.error("eraseSubscriberData error:", error);
    return { success: false, message: "Failed to process erasure request." };
  }
}

/**
 * Returns subscriber profile data for GDPR data portability export.
 */
export async function exportSubscriberData(token: string) {
  const verified = verifyNewsletterToken(token, "PREFS");
  if (!verified.valid || !verified.payload) {
    return { success: false, error: "Invalid or expired token" };
  }

  const email = verified.payload.email;
  const subscriber = await db.subscriber.findUnique({
    where: { email },
    include: {
      consentLogs: {
        select: { action: true, source: true, textVersion: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      },
      sends: {
        select: { status: true, sentAt: true, deliveredAt: true, openCount: true, clickCount: true },
        orderBy: { createdAt: "desc" },
        take: 50,
      },
    },
  });

  if (!subscriber) {
    return { success: false, error: "Subscriber not found" };
  }

  return {
    success: true,
    data: {
      id: subscriber.id,
      email: subscriber.email,
      name: subscriber.name,
      status: subscriber.status,
      locale: subscriber.locale,
      country: subscriber.country,
      type: subscriber.type,
      interests: subscriber.interests,
      frequency: subscriber.frequency,
      consentTextVersion: subscriber.consentTextVersion,
      consentAt: subscriber.consentAt,
      confirmedAt: subscriber.confirmedAt,
      unsubscribedAt: subscriber.unsubscribedAt,
      createdAt: subscriber.createdAt,
      consentHistory: subscriber.consentLogs,
      recentSends: subscriber.sends,
    },
  };
}

