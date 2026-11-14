import { db } from "@/lib/db";
import { createTransporter, getSmtpConfig } from "@/lib/mail";
import { ReferralNotificationChannel, ReferralNotificationStatus } from "./types";
import { formatMoney } from "@/lib/currency/fx";

const BRAND_NAME = "Knotiq Rugs";
const BRAND_GOLD = "#A88A4E";
const BRAND_INK = "#1F1B16";
const BRAND_BG = "#FAF7F2";

/**
 * Dispatches queued referral notifications (Email & WhatsApp) with deduplication.
 */
export async function processReferralNotification(notificationId: string) {
  const notification = await db.referralNotification.findUnique({
    where: { id: notificationId },
    include: { referrer: true },
  });

  if (!notification || notification.status === ReferralNotificationStatus.SENT) {
    return { success: true, skipped: true };
  }

  try {
    if (notification.channel === ReferralNotificationChannel.EMAIL) {
      await dispatchReferralEmail(notification);
    } else if (notification.channel === ReferralNotificationChannel.WHATSAPP) {
      await dispatchReferralWhatsApp(notification);
    }

    await db.referralNotification.update({
      where: { id: notification.id },
      data: {
        status: ReferralNotificationStatus.SENT,
        sentAt: new Date(),
        error: null,
      },
    });

    return { success: true };
  } catch (error: any) {
    console.error(`[ReferralNotification] Failed to send notification ${notification.id}:`, error);

    await db.referralNotification.update({
      where: { id: notification.id },
      data: {
        status: ReferralNotificationStatus.FAILED,
        error: error?.message || String(error),
        retryCount: { increment: 1 },
      },
    });

    return { success: false, error: error?.message };
  }
}

/**
 * Formats and sends branded email to the referrer.
 * Privacy-safe: Never reveals buyer personal identifiable information (name, address, email).
 */
async function dispatchReferralEmail(notification: any) {
  const payload = (notification.payload || {}) as Record<string, any>;
  const referrerName = notification.referrer.name;
  const config = getSmtpConfig();

  let subject = `New Referral Commission Earned | ${BRAND_NAME}`;
  let headline = "New Commission Earned!";
  let detailHtml = "";

  const orderNum = payload.orderNumber ? `#${payload.orderNumber}` : "Qualifying Order";
  const commissionFormatted = payload.commissionAmount
    ? formatMoney(payload.commissionAmount, payload.currency || "INR")
    : "₹0.00";

  if (notification.event === "ORDER_PAID_COMMISSION") {
    subject = `You earned a new commission on Order ${orderNum} | ${BRAND_NAME}`;
    headline = "Congratulations!";
    detailHtml = `
      <p style="color: #44403C; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">
        A customer just placed a qualifying order using your referral code.
      </p>
      <div style="background-color: #FFFFFF; border: 1px solid #E7E5E4; border-radius: 6px; padding: 20px; margin: 24px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #78716C; font-size: 13px;">Order Reference</td>
            <td style="padding: 8px 0; color: #1F1B16; font-size: 14px; font-weight: 600; text-align: right;">${orderNum}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #78716C; font-size: 13px;">Estimated Commission</td>
            <td style="padding: 8px 0; color: ${BRAND_GOLD}; font-size: 18px; font-weight: 700; text-align: right;">${commissionFormatted}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #78716C; font-size: 13px;">Status</td>
            <td style="padding: 8px 0; color: #B5573A; font-size: 13px; font-weight: 600; text-align: right;">Pending (14-day return window)</td>
          </tr>
        </table>
      </div>
      <p style="color: #78716C; font-size: 13px; line-height: 1.5;">
        As per Knotiq Rugs partner policy, commission becomes eligible for payout once the 14-day client satisfaction window concludes.
      </p>
    `;
  } else if (notification.event === "PAYOUT_PROCESSED") {
    subject = `Your Referral Payout has been processed | ${BRAND_NAME}`;
    headline = "Payout Processed";
    detailHtml = `
      <p style="color: #44403C; font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">
        We have transferred your referral commission earnings.
      </p>
      <div style="background-color: #FFFFFF; border: 1px solid #E7E5E4; border-radius: 6px; padding: 20px; margin: 24px 0;">
        <p style="margin: 0; color: ${BRAND_GOLD}; font-size: 22px; font-weight: 700;">${commissionFormatted}</p>
        <p style="margin: 8px 0 0 0; color: #78716C; font-size: 13px;">Reference / UTR: ${payload.reference || "N/A"}</p>
      </div>
    `;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>${subject}</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: ${BRAND_BG}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: ${BRAND_BG}; padding: 40px 15px;">
          <tr>
            <td align="center">
              <table width="100%" max-width="560" border="0" cellspacing="0" cellpadding="0" style="max-width: 560px; background-color: #FAF7F2; border: 1px solid #E7E5E4; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
                <!-- Header -->
                <tr>
                  <td align="center" style="padding: 32px 30px; background-color: #1B2A41; color: #FFFFFF;">
                    <h1 style="margin: 0; font-family: 'Cormorant Garamond', Georgia, serif; font-size: 26px; font-weight: 400; letter-spacing: 0.1em; text-transform: uppercase;">
                      ${BRAND_NAME}
                    </h1>
                    <p style="margin: 6px 0 0 0; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: #CBD5E1;">
                      Artisan Atelier &bull; Bhadohi &bull; Dubai
                    </p>
                  </td>
                </tr>
                <!-- Body -->
                <tr>
                  <td style="padding: 32px 30px;">
                    <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; color: ${BRAND_GOLD};">
                      Partner Notification
                    </p>
                    <h2 style="margin: 0 0 16px 0; color: ${BRAND_INK}; font-size: 20px; font-weight: 600;">
                      Hello ${referrerName},
                    </h2>
                    ${detailHtml}
                    <!-- CTA -->
                    <div style="text-align: center; margin: 32px 0 12px 0;">
                      <a href="https://www.knotiqrugs.com/referral" style="display: inline-block; background-color: #1B2A41; color: #FFFFFF; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-size: 14px; font-weight: 500; letter-spacing: 0.05em;">
                        View Partner Portal
                      </a>
                    </div>
                  </td>
                </tr>
                <!-- Footer -->
                <tr>
                  <td style="padding: 20px 30px; background-color: #F2ECE2; border-top: 1px solid #E7E5E4; text-align: center;">
                    <p style="margin: 0; color: #78716C; font-size: 11px; line-height: 1.5;">
                      Knotiq Rugs Atelier &bull; Bhadohi (India) &bull; Dubai (UAE)<br>
                      For support, reply to <a href="mailto:info@knotiqrugs.com" style="color: #1B2A41; text-decoration: underline;">info@knotiqrugs.com</a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;

  if (!config.pass) {
    console.log(`[Referral Email Simulated] To: ${notification.recipient}, Subject: ${subject}`);
    return;
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from: config.from,
    to: notification.recipient,
    subject,
    html: htmlContent,
  });
}

/**
 * Dispatches WhatsApp message via Meta Cloud API or creates clickable wa.me links.
 */
async function dispatchReferralWhatsApp(notification: any) {
  const payload = (notification.payload || {}) as Record<string, any>;
  const orderNum = payload.orderNumber ? `#${payload.orderNumber}` : "Qualifying Order";
  const commissionFormatted = payload.commissionAmount
    ? formatMoney(payload.commissionAmount, payload.currency || "INR")
    : "₹0.00";

  const messageText = `✨ *Knotiq Rugs Partner Update*\n\nHello ${notification.referrer.name},\nGreat news! A customer just placed order ${orderNum} using your referral code.\n\n*Estimated Commission:* ${commissionFormatted}\n*Status:* Pending (14-day hold)\n\nTrack your earnings: https://www.knotiqrugs.com/referral`;

  // Check if Meta WhatsApp Cloud API credentials are configured
  const token = process.env.WHATSAPP_API_TOKEN || process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (token && phoneId) {
    const cleanPhone = notification.recipient.replace(/[^0-9]/g, "");
    const res = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: cleanPhone,
        type: "text",
        text: { body: messageText },
      }),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(`WhatsApp API error: ${JSON.stringify(errJson)}`);
    }
  } else {
    // Log simulated WhatsApp message and generate manual fallback wa.me URL
    const manualWaLink = generateManualWhatsAppLink(notification.recipient, messageText);
    console.log(`[Referral WhatsApp Simulated] Direct Link: ${manualWaLink}`);
  }
}

/**
 * Creates a pre-filled wa.me direct chat link for manual admin dispatch fallback.
 */
export function generateManualWhatsAppLink(phone: string, text: string): string {
  const cleanPhone = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}
