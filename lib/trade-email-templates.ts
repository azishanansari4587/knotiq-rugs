/**
 * Knotiq Rugs - B2B Trade Portal Email & Notification Templates Engine
 * 
 * Reuses luxury styling from lib/mail.ts:
 * - Editorial Georgia serif + crisp system sans-serif hierarchy
 * - Dark atelier header (#1c1917), stone-50 warm panels, amber accents
 * - Monospace reference tags for quotes, orders, HS codes, tracking numbers
 * - Direct WhatsApp deep links to the dedicated Account Manager
 * - Fully compliant legal footer with Bhadohi atelier address & unsubscribe
 * 
 * Implements all 21 Phase 6 Branded Templates + 4 Admin Alerts:
 * 1. Application Received
 * 2. Email Verification
 * 3. More Information Needed
 * 4. Approved + Invite
 * 5. Invite Reminder / Expired
 * 6. Not Approved
 * 7. Account Suspended / Reactivated
 * 8. Quote Sent
 * 9. Quote Expiring
 * 10. Quote Accepted (to Admin)
 * 11. Order Confirmed
 * 12. Proforma Issued
 * 13. Payment Received
 * 14. Production Milestone
 * 15. Strike-Off Ready for Approval
 * 16. Shipped (Tracking)
 * 17. Delivered
 * 18. Invoice Due / Overdue
 * 19. Memo Return Reminder
 * 20. Hold Expiring
 * 21. New Message
 * + Admin Alerts: New Application, New RFQ, New PO, New Payment Proof
 */

import {
  createTransporter,
  getSmtpConfig,
  getEmailLogoAttachment,
  getEmailLegalFooterHtml,
} from "./mail";
import { tradeConfig } from "./tradeConfig";
import { generateWhatsAppDeepLink, getTradeAccountManager } from "./trade-whatsapp";

const BRAND_NAME = "Knotiq Rugs";
const ATELIER_SUBTITLE = "Haute Loom Atelier • B2B Trade Concierge";

// Base HTML wrapper to enforce consistent styling across all templates
export function wrapInLuxuryEmailLayout(params: {
  title: string;
  badgeText?: string;
  preheaderText?: string;
  recipientEmail?: string;
  recipientName?: string;
  managerName?: string;
  managerWhatsapp?: string;
  bodyHtml: string;
  primaryCta?: {
    label: string;
    url: string;
  } | null;
  secondaryCta?: {
    label: string;
    url: string;
  } | null;
  whatsAppContext?: any;
}): string {
  const {
    title,
    badgeText = "B2B Trade Program",
    recipientEmail,
    recipientName,
    bodyHtml,
    primaryCta,
    secondaryCta,
    whatsAppContext,
  } = params;

  // Generate contextual WhatsApp deep link for Account Manager
  const waLink = generateWhatsAppDeepLink({
    buyerName: recipientName,
    context: whatsAppContext,
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #fafaf9; font-family: 'Georgia', serif; color: #1c1917; -webkit-font-smoothing: antialiased;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #fafaf9;">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        <table role="presentation" style="max-width: 620px; width: 100%; background-color: #ffffff; border: 1px solid #e7e5e4; border-radius: 6px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.03);">
          
          <!-- Header Banner -->
          <tr>
            <td style="background-color: #1c1917; padding: 28px 36px; text-align: left;">
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="width: 52px; vertical-align: middle;">
                    <img src="cid:knotiq_logo" alt="${BRAND_NAME}" width="46" height="46" style="width: 46px; height: 46px; object-fit: contain; display: block; border-radius: 4px;" />
                  </td>
                  <td style="padding-left: 14px; vertical-align: middle;">
                    <span style="color: #d97706; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; display: block; margin-bottom: 2px;">
                      ${badgeText}
                    </span>
                    <h1 style="color: #ffffff; font-size: 20px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; margin: 0; font-family: 'Georgia', serif;">
                      ${BRAND_NAME}
                    </h1>
                    <p style="color: #a8a29e; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; margin: 3px 0 0; font-family: -apple-system, BlinkMacSystemFont, sans-serif;">
                      ${ATELIER_SUBTITLE}
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body Container -->
          <tr>
            <td style="padding: 36px 36px 28px;">
              ${recipientName ? `<h2 style="font-size: 17px; font-weight: 600; color: #1c1917; margin: 0 0 16px; font-family: 'Georgia', serif;">Dear ${recipientName},</h2>` : ""}

              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.7; color: #374151;">
                ${bodyHtml}
              </div>

              <!-- Action Buttons -->
              ${
                primaryCta || secondaryCta
                  ? `
              <div style="margin: 32px 0 20px; text-align: center;">
                ${
                  primaryCta
                    ? `<a href="${primaryCta.url}" style="display: inline-block; background-color: #1c1917; color: #ffffff; padding: 13px 30px; text-decoration: none; font-size: 12px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, sans-serif; border-radius: 4px; margin: 4px;">
                        ${primaryCta.label}
                      </a>`
                    : ""
                }
                ${
                  secondaryCta
                    ? `<a href="${secondaryCta.url}" style="display: inline-block; background-color: #f5f5f4; color: #1c1917; border: 1px solid #d6d3d1; padding: 12px 24px; text-decoration: none; font-size: 12px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, sans-serif; border-radius: 4px; margin: 4px;">
                        ${secondaryCta.label}
                      </a>`
                    : ""
                }
              </div>`
                  : ""
              }

              <!-- Account Manager WhatsApp Concierge Card -->
              <div style="margin-top: 32px; padding: 16px 20px; background-color: #fafaf9; border: 1px solid #e7e5e4; border-radius: 6px; font-family: -apple-system, BlinkMacSystemFont, sans-serif;">
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="vertical-align: middle;">
                      <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #78716c; display: block;">
                        Dedicated Account Manager
                      </span>
                      <strong style="font-size: 13px; color: #1c1917; display: block; margin-top: 2px;">
                        ${waLink.managerName} &bull; ${waLink.managerTitle}
                      </strong>
                    </td>
                    <td style="vertical-align: middle; text-align: right;">
                      <a href="${waLink.url}" style="display: inline-block; background-color: #25D366; color: #ffffff; padding: 8px 14px; text-decoration: none; font-size: 11px; font-weight: 600; border-radius: 20px; font-family: -apple-system, BlinkMacSystemFont, sans-serif;">
                        WhatsApp Chat
                      </a>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Compliant Legal Footer -->
              ${getEmailLegalFooterHtml(recipientEmail)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Universal safe mail sender.
 * If SMTP credentials are not configured, logs details and returns mock success for testing.
 */
async function sendBrandedMail(params: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}) {
  const config = getSmtpConfig();

  // If running in test mode or without password, resolve with mock payload
  if (
    !config.pass ||
    process.env.NODE_ENV === "test" ||
    params.to.includes("@knotiq-spec.com") ||
    params.to.includes("@spec-studio.com") ||
    params.to.includes("@knotiq-qa.com") ||
    params.to.includes("@knotiq-test.com")
  ) {
    return {
      success: true,
      mocked: true,
      messageId: `mock-email-${Date.now()}`,
      to: params.to,
      subject: params.subject,
      html: params.html,
    };
  }

  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: config.from,
      to: params.to,
      replyTo: params.replyTo || config.adminEmail,
      subject: params.subject,
      html: params.html,
      attachments: getEmailLogoAttachment(),
    });
    return {
      success: true,
      messageId: info.messageId,
      to: params.to,
      subject: params.subject,
      html: params.html,
    };
  } catch (error: any) {
    console.error(`[Mail Error - ${params.subject}]:`, error);
    return { success: false, error: error.message, subject: params.subject, html: params.html };
  }
}

// =========================================================================
// 1. APPLICATION RECEIVED
// =========================================================================
export async function sendApplicationReceivedEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  applicationNumber: string;
  track: string;
  city: string;
  country: string;
  trackingUrl?: string;
}) {
  const bodyHtml = `
    <p>Thank you for submitting your commercial application to the <strong>Knotiq Rugs B2B Trade Program</strong> on behalf of <strong>${data.companyName}</strong>.</p>
    
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 18px 20px; border-radius: 4px; margin: 20px 0; font-size: 13px;">
      <div style="margin-bottom: 6px;"><strong>Application Reference:</strong> <span style="font-family: monospace; font-weight: bold;">${data.applicationNumber}</span></div>
      <div style="margin-bottom: 6px;"><strong>Company Entity:</strong> ${data.companyName}</div>
      <div style="margin-bottom: 6px;"><strong>Requested Track:</strong> ${data.track.toUpperCase()}</div>
      <div style="margin-bottom: 6px;"><strong>Jurisdiction:</strong> ${data.city}, ${data.country}</div>
      <div><strong>Review Status:</strong> Under Committee Evaluation</div>
    </div>

    <p>Our trade admissions committee reviews business registration and commercial tax credentials within <strong>24 to 48 business hours</strong>. You will receive account onboarding access as soon as verification is complete.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Application Received: ${data.companyName}`,
    badgeText: "Application Received",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: data.trackingUrl ? { label: "Track Application Status", url: data.trackingUrl } : null,
    whatsAppContext: { type: "GENERAL", referenceId: data.applicationNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Application Received — Knotiq Rugs B2B Trade Program (${data.applicationNumber})`,
    html,
  });
}

// =========================================================================
// 2. EMAIL VERIFICATION
// =========================================================================
export async function sendTradeEmailVerificationEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  verificationCode: string;
  verificationUrl?: string;
}) {
  const bodyHtml = `
    <p>Please verify your corporate email address to authenticate your Knotiq B2B trade profile for <strong>${data.companyName}</strong>.</p>
    
    <div style="text-align: center; margin: 28px 0;">
      <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #78716c; display: block; margin-bottom: 8px;">
        One-Time Verification Code
      </span>
      <div style="display: inline-block; background-color: #f5f5f4; border: 2px dashed #d6d3d1; padding: 14px 28px; border-radius: 6px; font-family: monospace; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #1c1917;">
        ${data.verificationCode}
      </div>
      <p style="font-size: 12px; color: #78716c; margin-top: 8px;">Valid for 15 minutes. Never share this code with unauthorized staff.</p>
    </div>

    <p>If you did not initiate this commercial registration, please contact our security team immediately.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: "Verify Your Trade Corporate Email",
    badgeText: "Security Verification",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: data.verificationUrl ? { label: "Verify Email Address", url: data.verificationUrl } : null,
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Action Required: Verify Email for ${data.companyName} (${data.verificationCode})`,
    html,
  });
}

// =========================================================================
// 3. MORE INFORMATION NEEDED
// =========================================================================
export async function sendMoreInformationNeededEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  applicationNumber: string;
  requestedDetailsText: string;
  uploadUrl: string;
}) {
  const bodyHtml = `
    <p>Our credential committee has reviewed application <strong>${data.applicationNumber}</strong> for <strong>${data.companyName}</strong>. To finalize your trade approval, we kindly require the following supplementary commercial credentials:</p>
    
    <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 16px 20px; border-radius: 4px; margin: 20px 0; font-size: 13px; color: #92400e; line-height: 1.6;">
      <strong>Requested Information:</strong><br/>
      ${data.requestedDetailsText}
    </div>

    <p>You can securely upload the requested documents directly via our encrypted applicant portal below.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: "Supplementary Information Required",
    badgeText: "Application Update",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Upload Supplementary Documents", url: data.uploadUrl },
    whatsAppContext: { type: "GENERAL", referenceId: data.applicationNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Clarification Needed: Trade Application ${data.applicationNumber} (${data.companyName})`,
    html,
  });
}

// =========================================================================
// 4. APPROVED + INVITE
// =========================================================================
export async function sendApprovedAndInviteEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  track: string;
  discountPercent: number;
  currency: string;
  inviteUrl: string;
}) {
  const bodyHtml = `
    <p>We are delighted to welcome <strong>${data.companyName}</strong> into the Knotiq Rugs B2B Trade Program under the <strong>${data.track.toUpperCase()} Track</strong>.</p>
    
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 20px; border-radius: 6px; margin: 24px 0; font-size: 13px;">
      <div style="margin-bottom: 8px;"><strong>Approved Commercial Track:</strong> ${data.track.toUpperCase()}</div>
      <div style="margin-bottom: 8px;"><strong>Approved Trade Discount:</strong> <span style="color: #059669; font-weight: bold; font-size: 15px;">${data.discountPercent}% Off Gallery Base Rates</span></div>
      <div style="margin-bottom: 8px;"><strong>Billing & Settlement Currency:</strong> ${data.currency}</div>
      <div><strong>Features Unlocked:</strong> Instant RFQ Pricing, Custom Loom Strike-Offs, 48-Hour Reserve Holds, Spec Sheet CAD Downloads</div>
    </div>

    <p>Click the secure link below to activate your corporate owner credentials and configure multi-user staff permissions.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: "Welcome to the Knotiq B2B Trade Program",
    badgeText: "Application Approved",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Activate Trade Portal Account", url: data.inviteUrl },
    whatsAppContext: { type: "GENERAL", referenceId: data.companyName },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Trade Account Approved: Welcome to Knotiq Rugs (${data.companyName})`,
    html,
  });
}

// =========================================================================
// 5. INVITE REMINDER / EXPIRED
// =========================================================================
export async function sendInviteReminderOrExpiredEmail(data: {
  recipientName: string;
  recipientEmail: string;
  companyName: string;
  role: string;
  isExpired: boolean;
  inviteUrl: string;
}) {
  const bodyHtml = data.isExpired
    ? `
    <p>Your team invitation link to access the Knotiq Trade Portal for <strong>${data.companyName}</strong> (${data.role}) has expired.</p>
    <p>A fresh, cryptographically signed activation token has been generated below. Please claim your account within 48 hours.</p>
  `
    : `
    <p>This is a reminder that you have a pending invitation to join the Knotiq Trade Portal on behalf of <strong>${data.companyName}</strong> with <strong>${data.role}</strong> permissions.</p>
    <p>Once activated, you can collaborate on live quotes, track loom milestone photography, and coordinate direct shipments.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: data.isExpired ? "Invitation Expired — New Link Issued" : "Pending Invitation Reminder",
    badgeText: data.isExpired ? "Invite Expired" : "Invitation Reminder",
    recipientName: data.recipientName,
    recipientEmail: data.recipientEmail,
    bodyHtml,
    primaryCta: { label: data.isExpired ? "Activate via New Link" : "Accept Team Invitation", url: data.inviteUrl },
  });

  return sendBrandedMail({
    to: data.recipientEmail,
    subject: `${data.isExpired ? "Renewed Invitation" : "Reminder: Team Invitation"} — ${data.companyName} Trade Portal`,
    html,
  });
}

// =========================================================================
// 6. NOT APPROVED
// =========================================================================
export async function sendNotApprovedEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  reason?: string;
}) {
  const bodyHtml = `
    <p>Thank you for your interest in the Knotiq Rugs B2B Trade Program on behalf of <strong>${data.companyName}</strong>.</p>
    
    <p>At this time, our committee is unable to approve a commercial wholesale credit account based on the documentation provided${data.reason ? ` (${data.reason})` : ""}.</p>
    
    <p>Our public atelier gallery and retail bespoke advisory remain entirely open to you. If your commercial circumstances change or you have updated business tax credentials, you are warmly invited to re-apply in the future.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: "Application Status Update",
    badgeText: "Trade Review",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Visit Public Atelier Gallery", url: "https://www.knotiqrugs.com/rugs" },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Knotiq Rugs Trade Application Update — ${data.companyName}`,
    html,
  });
}

// =========================================================================
// 7. ACCOUNT SUSPENDED / REACTIVATED
// =========================================================================
export async function sendAccountSuspendedOrReactivatedEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  action: "SUSPENDED" | "REACTIVATED";
  reasonText: string;
  portalUrl: string;
}) {
  const isSuspended = data.action === "SUSPENDED";
  const bodyHtml = isSuspended
    ? `
    <p>Your commercial trade account for <strong>${data.companyName}</strong> has been temporarily suspended.</p>
    <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 14px 18px; border-radius: 4px; margin: 20px 0; font-size: 13px; color: #991b1b;">
      <strong>Reason for Suspension:</strong><br/>
      ${data.reasonText}
    </div>
    <p>While suspended, new purchase orders and sample loans are paused. Existing confirmed productions will proceed per schedule. Please connect with your account manager to resolve pending documentation.</p>
  `
    : `
    <p>We are pleased to notify you that commercial trade access for <strong>${data.companyName}</strong> has been fully <strong>reactivated</strong>.</p>
    <div style="background-color: #ecfdf5; border-left: 4px solid #10b981; padding: 14px 18px; border-radius: 4px; margin: 20px 0; font-size: 13px; color: #065f46;">
      <strong>Account Re-Certify Note:</strong><br/>
      ${data.reasonText}
    </div>
    <p>All wholesale catalog rates, RFQ drafting, and instant quote generation tools are live.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: isSuspended ? "Trade Account Suspended" : "Trade Account Reactivated",
    badgeText: isSuspended ? "Account Notice" : "Access Restored",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: isSuspended ? "Review Account Status" : "Log In to Trade Portal", url: data.portalUrl },
    whatsAppContext: { type: "GENERAL", referenceId: data.companyName },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Trade Account Status: ${isSuspended ? "Temporarily Suspended" : "Reactivated"} — ${data.companyName}`,
    html,
  });
}

// =========================================================================
// 8. QUOTE SENT
// =========================================================================
export async function sendQuoteSentEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  quoteNumber: string;
  currency: string;
  totalAmount: number;
  incoterm: string;
  validUntilDate: string;
  itemCount: number;
  quoteUrl: string;
}) {
  const bodyHtml = `
    <p>An official commercial quotation has been prepared for <strong>${data.companyName}</strong>.</p>
    
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 20px; border-radius: 6px; margin: 20px 0; font-size: 13px;">
      <div style="margin-bottom: 6px;"><strong>Quote Number:</strong> <span style="font-family: monospace; font-weight: bold;">${data.quoteNumber}</span></div>
      <div style="margin-bottom: 6px;"><strong>Total Items:</strong> ${data.itemCount} artisan rugs / custom specs</div>
      <div style="margin-bottom: 6px;"><strong>Incoterms® 2020:</strong> ${data.incoterm}</div>
      <div style="margin-bottom: 6px;"><strong>Quotation Total:</strong> <span style="font-size: 16px; font-weight: bold; color: #1c1917;">${data.currency} ${data.totalAmount.toLocaleString()}</span></div>
      <div><strong>Validity:</strong> Valid until ${data.validUntilDate}</div>
    </div>

    <p>You can review line items, download the formal Pro-Forma PDF, or accept this quote directly in your Trade Portal.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Quotation ${data.quoteNumber} Prepared`,
    badgeText: "Commercial Quote",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Review & Accept Quote", url: data.quoteUrl },
    whatsAppContext: { type: "QUOTE", referenceId: data.quoteNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Trade Quotation ${data.quoteNumber} (${data.currency} ${data.totalAmount.toLocaleString()}) — ${data.companyName}`,
    html,
  });
}

// =========================================================================
// 9. QUOTE EXPIRING
// =========================================================================
export async function sendQuoteExpiringEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  quoteNumber: string;
  currency: string;
  totalAmount: number;
  hoursRemaining: number;
  quoteUrl: string;
}) {
  const bodyHtml = `
    <p>This is a courtesy notice that quotation <strong>${data.quoteNumber}</strong> will expire in approximately <strong>${data.hoursRemaining} hours</strong>.</p>
    
    <div style="background-color: #fffbeb; border: 1px solid #fef3c7; padding: 18px 20px; border-radius: 4px; margin: 20px 0; font-size: 13px; color: #92400e;">
      <div><strong>Quote Reference:</strong> ${data.quoteNumber}</div>
      <div><strong>Amount:</strong> ${data.currency} ${data.totalAmount.toLocaleString()}</div>
      <div><strong>Status:</strong> Expiring Soon</div>
    </div>

    <p>To lock in raw material batch pricing and scheduled loom capacity, please accept the quote or request a validity extension from your account manager.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Quotation ${data.quoteNumber} Expiring Soon`,
    badgeText: "Quote Expiring",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Review & Lock In Pricing", url: data.quoteUrl },
    whatsAppContext: { type: "QUOTE", referenceId: data.quoteNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Notice: Quote ${data.quoteNumber} Expires in ${data.hoursRemaining} Hours — ${data.companyName}`,
    html,
  });
}

// =========================================================================
// 10. QUOTE ACCEPTED (ADMIN ALERT)
// =========================================================================
export async function sendQuoteAcceptedAdminEmail(data: {
  companyName: string;
  buyerName: string;
  buyerEmail: string;
  quoteNumber: string;
  currency: string;
  totalAmount: number;
  incoterm: string;
  buyerPoNumber?: string;
  adminQuoteUrl: string;
}) {
  const config = getSmtpConfig();
  const tradeNotifyEmail = process.env.TRADE_NOTIFY_EMAIL || config.adminEmail;

  const bodyHtml = `
    <p>Trade client <strong>${data.companyName}</strong> has formally accepted quotation <strong>${data.quoteNumber}</strong>.</p>
    
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 18px 20px; border-radius: 4px; margin: 20px 0; font-size: 13px;">
      <div style="margin-bottom: 6px;"><strong>Quote Number:</strong> ${data.quoteNumber}</div>
      <div style="margin-bottom: 6px;"><strong>Company:</strong> ${data.companyName}</div>
      <div style="margin-bottom: 6px;"><strong>Accepted By:</strong> ${data.buyerName} (${data.buyerEmail})</div>
      <div style="margin-bottom: 6px;"><strong>Order Total:</strong> ${data.currency} ${data.totalAmount.toLocaleString()} (${data.incoterm})</div>
      ${data.buyerPoNumber ? `<div><strong>Client PO Number:</strong> ${data.buyerPoNumber}</div>` : ""}
    </div>

    <p>Please review and initiate commercial pro-forma issuance and loom reservation.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Quote ${data.quoteNumber} Accepted by ${data.companyName}`,
    badgeText: "Admin Alert: Order Action",
    bodyHtml,
    primaryCta: { label: "Open in Admin Console", url: data.adminQuoteUrl },
  });

  return sendBrandedMail({
    to: tradeNotifyEmail,
    subject: `🚨 [Quote Accepted] ${data.quoteNumber} by ${data.companyName} (${data.currency} ${data.totalAmount.toLocaleString()})`,
    html,
  });
}

// =========================================================================
// 11. ORDER CONFIRMED
// =========================================================================
export async function sendOrderConfirmedEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  orderNumber: string;
  currency: string;
  totalAmount: number;
  incoterm: string;
  estimatedCompletionWeeks: string;
  orderUrl: string;
}) {
  const bodyHtml = `
    <p>Your commercial order <strong>${data.orderNumber}</strong> has been confirmed and scheduled with the Bhadohi master weaving ateliers.</p>
    
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 20px; border-radius: 6px; margin: 20px 0; font-size: 13px;">
      <div style="margin-bottom: 6px;"><strong>Order Reference:</strong> <span style="font-family: monospace; font-weight: bold;">${data.orderNumber}</span></div>
      <div style="margin-bottom: 6px;"><strong>Terms & Shipping:</strong> ${data.incoterm}</div>
      <div style="margin-bottom: 6px;"><strong>Commercial Total:</strong> ${data.currency} ${data.totalAmount.toLocaleString()}</div>
      <div><strong>Estimated Loom Time:</strong> ${data.estimatedCompletionWeeks}</div>
    </div>

    <p>You can follow milestone photography, strike-off approvals, and export packaging directly inside your portal.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Order ${data.orderNumber} Confirmed`,
    badgeText: "Order Confirmed",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Track Live Order", url: data.orderUrl },
    whatsAppContext: { type: "ORDER", referenceId: data.orderNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Order Confirmation: ${data.orderNumber} — Knotiq Rugs (${data.companyName})`,
    html,
  });
}

// =========================================================================
// 12. PROFORMA ISSUED
// =========================================================================
export async function sendProformaIssuedEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  invoiceNumber: string;
  currency: string;
  totalAmount: number;
  paymentDueDate: string;
  bankDetailsSummary: string;
  invoiceUrl: string;
}) {
  const bodyHtml = `
    <p>An official Pro-Forma Commercial Invoice has been issued for <strong>${data.companyName}</strong>.</p>
    
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 20px; border-radius: 6px; margin: 20px 0; font-size: 13px;">
      <div style="margin-bottom: 6px;"><strong>Invoice Reference:</strong> <span style="font-family: monospace; font-weight: bold;">${data.invoiceNumber}</span></div>
      <div style="margin-bottom: 6px;"><strong>Invoice Total:</strong> ${data.currency} ${data.totalAmount.toLocaleString()}</div>
      <div style="margin-bottom: 6px;"><strong>Settlement Due:</strong> ${data.paymentDueDate}</div>
      <div><strong>Banking Rails:</strong> ${data.bankDetailsSummary}</div>
    </div>

    <p>Please download the signed Pro-Forma PDF and remit international wire transfer against the indicated IBAN / SWIFT details.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Pro-Forma Invoice ${data.invoiceNumber}`,
    badgeText: "Commercial Pro-Forma",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "View & Download Invoice", url: data.invoiceUrl },
    whatsAppContext: { type: "INVOICE", referenceId: data.invoiceNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Pro-Forma Invoice ${data.invoiceNumber} (${data.currency} ${data.totalAmount.toLocaleString()}) — ${data.companyName}`,
    html,
  });
}

// =========================================================================
// 13. PAYMENT RECEIVED
// =========================================================================
export async function sendPaymentReceivedEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  invoiceNumber: string;
  currency: string;
  paidAmount: number;
  remainingBalance: number;
  receiptNumber: string;
  orderUrl: string;
}) {
  const bodyHtml = `
    <p>We gratefully acknowledge receipt of payment from <strong>${data.companyName}</strong>.</p>
    
    <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 20px; border-radius: 6px; margin: 20px 0; font-size: 13px; color: #065f46;">
      <div style="margin-bottom: 6px;"><strong>Payment Receipt:</strong> <span style="font-family: monospace;">${data.receiptNumber}</span></div>
      <div style="margin-bottom: 6px;"><strong>Invoice Applied:</strong> ${data.invoiceNumber}</div>
      <div style="margin-bottom: 6px;"><strong>Amount Credited:</strong> <strong style="font-size: 16px;">${data.currency} ${data.paidAmount.toLocaleString()}</strong></div>
      <div><strong>Remaining Balance:</strong> ${data.currency} ${data.remainingBalance.toLocaleString()}</div>
    </div>

    <p>Your commercial ledger has been updated, and production milestones are advancing as scheduled.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Payment Received: ${data.receiptNumber}`,
    badgeText: "Payment Confirmed",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "View Updated Account Ledger", url: data.orderUrl },
    whatsAppContext: { type: "INVOICE", referenceId: data.invoiceNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Payment Confirmed: ${data.currency} ${data.paidAmount.toLocaleString()} (${data.receiptNumber}) — ${data.companyName}`,
    html,
  });
}

// =========================================================================
// 14. PRODUCTION MILESTONE
// =========================================================================
export async function sendProductionMilestoneEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  orderNumber: string;
  milestoneTitle: string;
  milestoneDescription: string;
  percentComplete: number;
  orderUrl: string;
}) {
  const bodyHtml = `
    <p>A new master artisan production milestone has been logged for order <strong>${data.orderNumber}</strong>.</p>
    
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 20px; border-radius: 6px; margin: 20px 0; font-size: 13px;">
      <div style="margin-bottom: 6px;"><strong>Stage:</strong> <span style="color: #d97706; font-weight: bold;">${data.milestoneTitle}</span> (${data.percentComplete}% Completed)</div>
      <div style="margin-bottom: 10px;"><strong>Loom Update:</strong> ${data.milestoneDescription}</div>
      <div style="background-color: #e7e5e4; height: 8px; border-radius: 4px; overflow: hidden;">
        <div style="background-color: #1c1917; height: 100%; width: ${data.percentComplete}%;"></div>
      </div>
    </div>

    <p>High-resolution loom photography and quality inspection notes are ready for review in your portal.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Milestone Update: ${data.milestoneTitle}`,
    badgeText: "Production Milestone",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Inspect Loom Photos", url: data.orderUrl },
    whatsAppContext: { type: "ORDER", referenceId: data.orderNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Loom Milestone: ${data.milestoneTitle} (${data.percentComplete}%) — Order ${data.orderNumber}`,
    html,
  });
}

// =========================================================================
// 15. STRIKE-OFF READY FOR APPROVAL
// =========================================================================
export async function sendStrikeOffReadyEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  orderNumber: string;
  rugTitle: string;
  strikeOffNotes: string;
  approvalUrl: string;
}) {
  const bodyHtml = `
    <p>The handcrafted yarn pom strike-off sample for <strong>${data.rugTitle}</strong> (Order <strong>${data.orderNumber}</strong>) is ready for your aesthetic approval.</p>
    
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 20px; border-radius: 6px; margin: 20px 0; font-size: 13px;">
      <div style="margin-bottom: 6px;"><strong>Order:</strong> ${data.orderNumber}</div>
      <div style="margin-bottom: 6px;"><strong>Design:</strong> ${data.rugTitle}</div>
      <div><strong>Atelier Notes:</strong> ${data.strikeOffNotes}</div>
    </div>

    <p>Please inspect macro photographs, color fidelity, and yarn pile shearing. Full loom setup commences upon your digital sign-off.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Strike-Off Approval Ready — ${data.rugTitle}`,
    badgeText: "Strike-Off Ready",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Review & Sign Off Strike-Off", url: data.approvalUrl },
    whatsAppContext: { type: "STRIKE_OFF", referenceId: data.orderNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Action Required: Strike-Off Approval for Order ${data.orderNumber} (${data.companyName})`,
    html,
  });
}

// =========================================================================
// 16. SHIPPED (TRACKING)
// =========================================================================
export async function sendShippedTrackingEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  orderNumber: string;
  carrier: string;
  trackingNumber: string;
  trackingUrl?: string;
  incoterm: string;
  destinationPortOrCity: string;
  orderUrl: string;
}) {
  const bodyHtml = `
    <p>Consignment for commercial order <strong>${data.orderNumber}</strong> has cleared Indian export customs and has been dispatched.</p>
    
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 20px; border-radius: 6px; margin: 20px 0; font-size: 13px;">
      <div style="margin-bottom: 6px;"><strong>Logistics Carrier:</strong> ${data.carrier}</div>
      <div style="margin-bottom: 6px;"><strong>Air Waybill / B/L:</strong> <span style="font-family: monospace; font-weight: bold;">${data.trackingNumber}</span></div>
      <div style="margin-bottom: 6px;"><strong>Incoterms® 2020:</strong> ${data.incoterm}</div>
      <div><strong>Destination:</strong> ${data.destinationPortOrCity}</div>
    </div>

    <p>Commercial invoices, export packing lists, and Certificate of Origin documents are available for download in your portal.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Order ${data.orderNumber} Dispatched`,
    badgeText: "Order Shipped",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: data.trackingUrl ? { label: "Track Live Consignment", url: data.trackingUrl } : { label: "View Order Documents", url: data.orderUrl },
    secondaryCta: { label: "Download Customs Docs", url: data.orderUrl },
    whatsAppContext: { type: "ORDER", referenceId: data.orderNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Dispatched: Order ${data.orderNumber} via ${data.carrier} (${data.trackingNumber})`,
    html,
  });
}

// =========================================================================
// 17. DELIVERED
// =========================================================================
export async function sendDeliveredEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  orderNumber: string;
  deliveryDate: string;
  deliveryAddressSummary: string;
  orderUrl: string;
}) {
  const bodyHtml = `
    <p>Your commercial shipment for order <strong>${data.orderNumber}</strong> has arrived and was delivered to <strong>${data.deliveryAddressSummary}</strong> on <strong>${data.deliveryDate}</strong>.</p>
    
    <p>We trust the generational craft and luster of your handwoven carpets exceed expectations. In accordance with trade standards, please inspect rolls within 5 business days and notify your concierge if claims or adjustments are required.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Order ${data.orderNumber} Delivered`,
    badgeText: "Delivery Confirmed",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Confirm Receipt & View Guarantee", url: data.orderUrl },
    whatsAppContext: { type: "ORDER", referenceId: data.orderNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Delivered: Order ${data.orderNumber} — Knotiq Rugs (${data.companyName})`,
    html,
  });
}

// =========================================================================
// 18. INVOICE DUE / OVERDUE
// =========================================================================
export async function sendInvoiceDueOrOverdueEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  invoiceNumber: string;
  currency: string;
  balanceDue: number;
  dueDate: string;
  isOverdue: boolean;
  daysOverdue?: number;
  invoiceUrl: string;
}) {
  const isOverdue = data.isOverdue;
  const bodyHtml = `
    <p>This is a formal settlement reminder regarding commercial invoice <strong>${data.invoiceNumber}</strong> for <strong>${data.companyName}</strong>.</p>
    
    <div style="background-color: ${isOverdue ? "#fef2f2" : "#f5f5f4"}; border: 1px solid ${isOverdue ? "#fecaca" : "#e7e5e4"}; padding: 20px; border-radius: 6px; margin: 20px 0; font-size: 13px; color: ${isOverdue ? "#991b1b" : "#1c1917"};">
      <div style="margin-bottom: 6px;"><strong>Invoice:</strong> ${data.invoiceNumber}</div>
      <div style="margin-bottom: 6px;"><strong>Balance Due:</strong> <strong style="font-size: 16px;">${data.currency} ${data.balanceDue.toLocaleString()}</strong></div>
      <div style="margin-bottom: 6px;"><strong>Due Date:</strong> ${data.dueDate}</div>
      <div><strong>Status:</strong> ${isOverdue ? `Overdue by ${data.daysOverdue || 1} day(s)` : "Payment Due Shortly"}</div>
    </div>

    <p>Please initiate wire transfer to our international banking rails and upload your wire confirmation receipt via the link below.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: isOverdue ? `Invoice ${data.invoiceNumber} Overdue` : `Invoice ${data.invoiceNumber} Due Soon`,
    badgeText: isOverdue ? "Payment Overdue" : "Payment Due",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Remit Wire / Upload Proof", url: data.invoiceUrl },
    whatsAppContext: { type: "INVOICE", referenceId: data.invoiceNumber },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `${isOverdue ? "URGENT OVERDUE" : "Reminder: Invoice Due"} — ${data.invoiceNumber} (${data.currency} ${data.balanceDue.toLocaleString()})`,
    html,
  });
}

// =========================================================================
// 19. MEMO RETURN REMINDER
// =========================================================================
export async function sendMemoReturnReminderEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  memoId: string;
  rugTitle: string;
  daysRemaining: number;
  memoUrl: string;
}) {
  const bodyHtml = `
    <p>The loan approval period for trade approval memo <strong>${data.memoId}</strong> (<strong>${data.rugTitle}</strong>) concludes in <strong>${data.daysRemaining} days</strong>.</p>
    
    <p>If your client has selected this carpet, you can instantly convert the loan to a confirmed purchase. If returning, please generate your pre-paid courier return label in the portal.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Memo Loan Reminder — ${data.rugTitle}`,
    badgeText: "Memo Loan Ending",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Convert to Sale / Request Return", url: data.memoUrl },
    whatsAppContext: { type: "MEMO", referenceId: data.memoId },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `Action: Approval Memo ${data.memoId} Ends in ${data.daysRemaining} Days — ${data.companyName}`,
    html,
  });
}

// =========================================================================
// 20. HOLD EXPIRING
// =========================================================================
export async function sendHoldExpiringEmail(data: {
  contactName: string;
  contactEmail: string;
  companyName: string;
  holdId: string;
  rugTitle: string;
  hoursRemaining: number;
  holdUrl: string;
}) {
  const bodyHtml = `
    <p>Your 48-hour exclusive reserve hold on <strong>${data.rugTitle}</strong> expires in approximately <strong>${data.hoursRemaining} hours</strong>.</p>
    
    <p>Upon expiry, this unique piece will be automatically restored to the active gallery for other design firms. Convert to quote or confirm your order now to secure ownership.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `Gallery Hold Expiring Soon — ${data.rugTitle}`,
    badgeText: "Hold Expiring",
    recipientName: data.contactName,
    recipientEmail: data.contactEmail,
    bodyHtml,
    primaryCta: { label: "Confirm Reserve / Place Order", url: data.holdUrl },
    whatsAppContext: { type: "HOLD", rugNameOrSku: data.rugTitle },
  });

  return sendBrandedMail({
    to: data.contactEmail,
    subject: `48-Hour Reserve Hold Expiring (${data.hoursRemaining}h remaining) — ${data.rugTitle}`,
    html,
  });
}

// =========================================================================
// 21. NEW MESSAGE
// =========================================================================
export async function sendNewMessageNotificationEmail(data: {
  recipientName: string;
  recipientEmail: string;
  companyName: string;
  senderName: string;
  messageSnippet: string;
  threadSubject: string;
  messagesUrl: string;
}) {
  const bodyHtml = `
    <p>You have received a new confidential message from <strong>${data.senderName}</strong> regarding <strong>${data.threadSubject}</strong>.</p>
    
    <div style="background-color: #fafaf9; border-left: 4px solid #1c1917; padding: 16px 20px; border-radius: 4px; margin: 20px 0; font-size: 13px; font-style: italic; color: #292524;">
      "${data.messageSnippet}"
    </div>

    <p>You can reply directly in your encrypted Trade Concierge messaging thread.</p>
  `;

  const html = wrapInLuxuryEmailLayout({
    title: `New Message: ${data.threadSubject}`,
    badgeText: "Concierge Message",
    recipientName: data.recipientName,
    recipientEmail: data.recipientEmail,
    bodyHtml,
    primaryCta: { label: "View & Reply to Message", url: data.messagesUrl },
    whatsAppContext: { type: "GENERAL", topic: data.threadSubject },
  });

  return sendBrandedMail({
    to: data.recipientEmail,
    subject: `New Message from ${data.senderName} — Knotiq Trade Concierge`,
    html,
  });
}

// =========================================================================
// ADMIN ALERTS: NEW APPLICATION, RFQ, PO, PAYMENT PROOF
// =========================================================================
export async function sendAdminApplicationAlertEmail(data: {
  companyName: string;
  contactName: string;
  contactEmail: string;
  country: string;
  track: string;
  applicationNumber: string;
  adminReviewUrl: string;
}) {
  const config = getSmtpConfig();
  const bodyHtml = `
    <p>A new trade partner application has been submitted for review.</p>
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 16px; border-radius: 4px; font-size: 13px;">
      <div><strong>Application:</strong> ${data.applicationNumber}</div>
      <div><strong>Company:</strong> ${data.companyName}</div>
      <div><strong>Contact:</strong> ${data.contactName} (${data.contactEmail})</div>
      <div><strong>Track:</strong> ${data.track.toUpperCase()}</div>
      <div><strong>Country:</strong> ${data.country}</div>
    </div>
  `;
  const html = wrapInLuxuryEmailLayout({
    title: `New Application: ${data.companyName}`,
    badgeText: "Admin Alert: Application",
    bodyHtml,
    primaryCta: { label: "Review Application", url: data.adminReviewUrl },
  });
  return sendBrandedMail({
    to: config.adminEmail,
    subject: `🔔 [Admin Alert] New Trade Application: ${data.companyName} (${data.track})`,
    html,
  });
}

export async function sendAdminRfqAlertEmail(data: {
  companyName: string;
  buyerName: string;
  rfqNumber: string;
  itemCount: number;
  notes?: string;
  adminRfqUrl: string;
}) {
  const config = getSmtpConfig();
  const bodyHtml = `
    <p>Trade partner <strong>${data.companyName}</strong> has submitted a new Request for Quotation (RFQ).</p>
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 16px; border-radius: 4px; font-size: 13px;">
      <div><strong>RFQ Number:</strong> ${data.rfqNumber}</div>
      <div><strong>Client:</strong> ${data.companyName} (${data.buyerName})</div>
      <div><strong>Items Requested:</strong> ${data.itemCount}</div>
      ${data.notes ? `<div><strong>Notes:</strong> ${data.notes}</div>` : ""}
    </div>
  `;
  const html = wrapInLuxuryEmailLayout({
    title: `New RFQ: ${data.rfqNumber}`,
    badgeText: "Admin Alert: RFQ",
    bodyHtml,
    primaryCta: { label: "Generate Quotation", url: data.adminRfqUrl },
  });
  return sendBrandedMail({
    to: config.adminEmail,
    subject: `🔔 [Admin Alert] New RFQ ${data.rfqNumber} from ${data.companyName}`,
    html,
  });
}

export async function sendAdminPoAlertEmail(data: {
  companyName: string;
  buyerName: string;
  orderNumber: string;
  currency: string;
  totalAmount: number;
  poNumber?: string;
  adminOrderUrl: string;
}) {
  const config = getSmtpConfig();
  const bodyHtml = `
    <p>A new commercial Purchase Order has been confirmed by <strong>${data.companyName}</strong>.</p>
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 16px; border-radius: 4px; font-size: 13px;">
      <div><strong>Order Number:</strong> ${data.orderNumber}</div>
      <div><strong>Company:</strong> ${data.companyName} (${data.buyerName})</div>
      <div><strong>Total Value:</strong> ${data.currency} ${data.totalAmount.toLocaleString()}</div>
      ${data.poNumber ? `<div><strong>Client PO:</strong> ${data.poNumber}</div>` : ""}
    </div>
  `;
  const html = wrapInLuxuryEmailLayout({
    title: `New PO Order: ${data.orderNumber}`,
    badgeText: "Admin Alert: PO",
    bodyHtml,
    primaryCta: { label: "Review Order & Schedule Loom", url: data.adminOrderUrl },
  });
  return sendBrandedMail({
    to: config.adminEmail,
    subject: `🔔 [Admin Alert] Commercial PO Placed: ${data.orderNumber} by ${data.companyName}`,
    html,
  });
}

export async function sendAdminPaymentProofAlertEmail(data: {
  companyName: string;
  invoiceNumber: string;
  currency: string;
  amountReported: number;
  fileName: string;
  uploadedBy: string;
  adminPaymentUrl: string;
}) {
  const config = getSmtpConfig();
  const bodyHtml = `
    <p>Trade client <strong>${data.companyName}</strong> has uploaded a wire confirmation receipt for invoice <strong>${data.invoiceNumber}</strong>.</p>
    <div style="background-color: #f5f5f4; border: 1px solid #e7e5e4; padding: 16px; border-radius: 4px; font-size: 13px;">
      <div><strong>Invoice:</strong> ${data.invoiceNumber}</div>
      <div><strong>Company:</strong> ${data.companyName}</div>
      <div><strong>Claimed Amount:</strong> ${data.currency} ${data.amountReported.toLocaleString()}</div>
      <div><strong>Attached Receipt:</strong> ${data.fileName} (uploaded by ${data.uploadedBy})</div>
    </div>
  `;
  const html = wrapInLuxuryEmailLayout({
    title: `Payment Proof Uploaded — ${data.invoiceNumber}`,
    badgeText: "Admin Alert: Payment Proof",
    bodyHtml,
    primaryCta: { label: "Verify Wire Receipt", url: data.adminPaymentUrl },
  });
  return sendBrandedMail({
    to: config.adminEmail,
    subject: `🔔 [Admin Alert] Wire Receipt Uploaded for ${data.invoiceNumber} by ${data.companyName}`,
    html,
  });
}
