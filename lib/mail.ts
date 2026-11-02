import nodemailer from "nodemailer";
import path from "path";
import fs from "fs";

// Configuration
const COMPANY_NAME = "Knotiq Rugs";
const DEFAULT_COMPANY_EMAIL = "info@knotiqrugs.com";

export function getSmtpConfig() {
  const host = process.env.SMTP_HOST || "smtp.hostinger.com";
  // Default to port 587 (STARTTLS) for reliable cloud and serverless function delivery
  const port = Number(process.env.SMTP_PORT) || 587;
  const isSecure = process.env.SMTP_SECURE === "true" ? true : port === 465;
  const user = process.env.SMTP_USER || DEFAULT_COMPANY_EMAIL;
  const pass = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;

  if (!pass) {
    console.error("[SMTP Error] Neither SMTP_PASSWORD nor SMTP_PASS environment variable is defined. Email dispatch will fail authentication.");
  }

  const adminEmail = process.env.ADMIN_EMAIL || user || DEFAULT_COMPANY_EMAIL;

  return {
    host,
    port,
    secure: isSecure,
    user,
    pass,
    adminEmail,
    from: `"${COMPANY_NAME}" <${user}>`,
  };
}

export function createTransporter(preferredPort?: number) {
  const config = getSmtpConfig();
  const primaryPort = preferredPort || config.port;
  const primarySecure = process.env.SMTP_SECURE === "true" ? true : primaryPort === 465;

  const baseTransporter = nodemailer.createTransport({
    host: config.host,
    port: primaryPort,
    secure: primarySecure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    tls: {
      rejectUnauthorized: false,
    },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });

  return {
    ...baseTransporter,
    verify: () => baseTransporter.verify(),
    sendMail: async (mailOptions: Parameters<typeof baseTransporter.sendMail>[0]) => {
      try {
        return await baseTransporter.sendMail(mailOptions);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        console.warn(`[SMTP Warning] sendMail failed on primary port ${primaryPort} (${errorMsg}). Retrying on alternate port...`);
        const alternatePort = primaryPort === 587 ? 465 : 587;
        const alternateSecure = alternatePort === 465;
        const fallbackTransporter = nodemailer.createTransport({
          host: config.host,
          port: alternatePort,
          secure: alternateSecure,
          auth: {
            user: config.user,
            pass: config.pass,
          },
          tls: {
            rejectUnauthorized: false,
          },
          connectionTimeout: 8000,
          greetingTimeout: 8000,
          socketTimeout: 10000,
        });
        return await fallbackTransporter.sendMail(mailOptions);
      }
    },
  };
}

/**
 * Returns inline attachment for Knotiq Rugs favicon/logo
 */
export function getEmailLogoAttachment() {
  try {
    const iconPath = path.join(process.cwd(), "public", "icon.png");
    if (fs.existsSync(iconPath)) {
      return [
        {
          filename: "knotiq-icon.png",
          path: iconPath,
          cid: "knotiq_logo",
        },
      ];
    }
  } catch (err) {
    console.error("Error loading email logo attachment:", err);
  }
  return [];
}

/**
 * Returns compliant legal email footer with business address, privacy policy and unsubscribe links
 */
export function getEmailLegalFooterHtml(recipientEmail?: string) {
  const unsubUrl = recipientEmail
    ? `https://www.knotiqrugs.com/unsubscribe?email=${encodeURIComponent(recipientEmail)}`
    : `https://www.knotiqrugs.com/unsubscribe`;

  return `
    <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e7e5e4; text-align: center; font-size: 11px; color: #a8a29e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6;">
      <p style="margin: 0 0 4px; font-weight: 600; color: #57534e; text-transform: uppercase; letter-spacing: 0.5px;">
        Knotiq Rugs • Haute Loom Atelier
      </p>
      <p style="margin: 0 0 6px; color: #78716c;">
        Atelier: Station Road, Bhadohi, Uttar Pradesh 221401, India<br/>
        Global Concierge: Dubai, UAE • Phone/WhatsApp: +971 58 254 9695
      </p>
      <p style="margin: 0;">
        <a href="${unsubUrl}" style="color: #78716c; text-decoration: underline; margin-right: 10px;">Unsubscribe</a>
        <a href="https://www.knotiqrugs.com/privacy" style="color: #78716c; text-decoration: underline; margin-right: 10px;">Privacy Policy</a>
        <a href="https://www.knotiqrugs.com/terms" style="color: #78716c; text-decoration: underline;">Terms of Service</a>
      </p>
    </div>
  `;
}

/**
 * Verify SMTP Connection (Hostinger)
 */
export async function verifySmtpConnection() {
  const config = getSmtpConfig();
  if (!config.pass) {
    return {
      success: false,
      message: "SMTP_PASSWORD is missing in .env file. Please add your Hostinger email password.",
    };
  }

  try {
    const transporter = createTransporter();
    await transporter.verify();
    return {
      success: true,
      message: `SMTP connection established successfully to ${config.host} as ${config.user}`,
    };
  } catch (error: unknown) {
    console.error("❌ [SMTP Verify Error]:", error);
    return {
      success: false,
      message: (error as Error)?.message || "Failed to connect to SMTP server",
      error,
    };
  }
}

// =========================================================================
// 1. CONTACT FORM - ADMIN NOTIFICATION (info@knotiqrugs.com receives this)
// =========================================================================
export interface ContactNotificationData {
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string;
  companyName?: string;
  inquiryType: string;
  city?: string;
  state?: string;
  country?: string;
  message: string;
  hearAboutUs?: string;
}

export async function sendAdminNotification(inquiryData: ContactNotificationData) {
  const config = getSmtpConfig();
  const transporter = createTransporter();
  const fullName = `${inquiryData.firstName} ${inquiryData.lastName || ""}`.trim();
  const location = [inquiryData.city, inquiryData.state, inquiryData.country].filter(Boolean).join(", ") || "Not provided";

  const mailOptions = {
    from: config.from,
    to: config.adminEmail,
    replyTo: inquiryData.email,
    subject: `📩 [New Inquiry] ${inquiryData.inquiryType} from ${fullName}`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>New Inquiry</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f7f7f6; color: #1c1917;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td align="center" style="padding: 40px 15px;">
                <table role="presentation" style="max-width: 620px; width: 100%; background: #ffffff; border-radius: 8px; border: 1px solid #e7e5e4; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
                  <!-- Header with Logo -->
                  <tr>
                    <td style="background-color: #1c1917; padding: 24px 36px; text-align: left;">
                      <table role="presentation" style="width: 100%;">
                        <tr>
                          <td style="vertical-align: middle; width: 50px;">
                            <img src="cid:knotiq_logo" alt="Knotiq Rugs Logo" width="44" height="44" style="width: 44px; height: 44px; object-fit: contain; border-radius: 6px; display: block;" />
                          </td>
                          <td style="vertical-align: middle; padding-left: 14px;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase;">
                              ${COMPANY_NAME}
                            </h1>
                            <p style="margin: 4px 0 0; color: #a8a29e; font-size: 12px;">
                              Website Contact Inquiry Notification
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Status Bar -->
                  <tr>
                    <td style="background-color: #f5f5f4; padding: 12px 36px; border-bottom: 1px solid #e7e5e4; font-size: 13px; color: #57534e;">
                      <strong>Inquiry Category:</strong> <span style="background: #e7e5e4; padding: 3px 8px; border-radius: 4px; color: #1c1917; font-weight: 600;">${inquiryData.inquiryType}</span>
                    </td>
                  </tr>

                  <!-- Body -->
                  <tr>
                    <td style="padding: 32px 36px;">
                      <h2 style="margin: 0 0 20px; font-size: 18px; color: #1c1917; font-weight: 600;">
                        Customer Details
                      </h2>

                      <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 24px;">
                        <tr style="border-bottom: 1px solid #f0eeec;">
                          <td style="padding: 10px 0; color: #78716c; width: 35%;"><strong>Name:</strong></td>
                          <td style="padding: 10px 0; color: #1c1917; font-weight: 500;">${fullName}</td>
                        </tr>
                        <tr style="border-bottom: 1px solid #f0eeec;">
                          <td style="padding: 10px 0; color: #78716c;"><strong>Email:</strong></td>
                          <td style="padding: 10px 0;">
                            <a href="mailto:${inquiryData.email}" style="color: #0284c7; text-decoration: none; font-weight: 500;">${inquiryData.email}</a>
                          </td>
                        </tr>
                        <tr style="border-bottom: 1px solid #f0eeec;">
                          <td style="padding: 10px 0; color: #78716c;"><strong>Phone:</strong></td>
                          <td style="padding: 10px 0; color: #1c1917;">
                            ${inquiryData.phone ? `<a href="tel:${inquiryData.phone}" style="color: #1c1917; text-decoration: none;">${inquiryData.phone}</a>` : "Not provided"}
                          </td>
                        </tr>
                        ${inquiryData.companyName ? `
                        <tr style="border-bottom: 1px solid #f0eeec;">
                          <td style="padding: 10px 0; color: #78716c;"><strong>Company:</strong></td>
                          <td style="padding: 10px 0; color: #1c1917;">${inquiryData.companyName}</td>
                        </tr>
                        ` : ""}
                        <tr style="border-bottom: 1px solid #f0eeec;">
                          <td style="padding: 10px 0; color: #78716c;"><strong>Location:</strong></td>
                          <td style="padding: 10px 0; color: #1c1917;">${location}</td>
                        </tr>
                        ${inquiryData.hearAboutUs ? `
                        <tr style="border-bottom: 1px solid #f0eeec;">
                          <td style="padding: 10px 0; color: #78716c;"><strong>Source:</strong></td>
                          <td style="padding: 10px 0; color: #1c1917;">${inquiryData.hearAboutUs}</td>
                        </tr>
                        ` : ""}
                      </table>

                      <h3 style="margin: 0 0 10px; font-size: 15px; color: #1c1917; font-weight: 600;">
                        Customer Message
                      </h3>
                      <div style="background-color: #fafaf9; border-left: 4px solid #1c1917; padding: 18px 20px; border-radius: 4px; font-size: 14px; line-height: 1.6; color: #292524; white-space: pre-wrap; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">${inquiryData.message}</div>

                      <!-- CTA -->
                      <div style="margin-top: 32px; text-align: center;">
                        <a href="mailto:${inquiryData.email}?subject=Re:%20Knotiq%20Rugs%20Inquiry%20-%20${encodeURIComponent(inquiryData.inquiryType)}" style="display: inline-block; background-color: #1c1917; color: #ffffff; text-decoration: none; padding: 12px 28px; font-size: 14px; font-weight: 600; border-radius: 4px; letter-spacing: 0.5px;">
                          ✉️ Reply to ${inquiryData.firstName}
                        </a>
                      </div>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background-color: #fafaf9; padding: 20px 36px; border-top: 1px solid #e7e5e4; text-align: center; font-size: 12px; color: #a8a29e;">
                      This email was sent to ${config.adminEmail} via Knotiq Rugs Hostinger SMTP Service.
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Admin notification sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    console.error("❌ Failed to send admin notification:", error);
    return { success: false, error: error as Error };
  }
}

// =========================================================================
// 2. CONTACT FORM - CUSTOMER AUTO-REPLY
// =========================================================================
export interface AutoReplyParams {
  userEmail: string;
  userName: string;
}

export async function sendAutoReplyEmail({ userEmail, userName }: AutoReplyParams) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const mailOptions = {
    from: config.from,
    to: userEmail,
    subject: `Thank you for reaching out to ${COMPANY_NAME}`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Thank You - ${COMPANY_NAME}</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Georgia', serif; background-color: #fafaf9; color: #1c1917;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td align="center" style="padding: 40px 15px;">
                <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 4px 16px rgba(0,0,0,0.06); border: 1px solid #e7e5e4;">
                  
                  <!-- Header with Favicon / Logo -->
                  <tr>
                    <td style="padding: 36px 40px 24px; text-align: center; border-bottom: 1px solid #e7e5e4;">
                      <div style="margin-bottom: 12px;">
                        <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="52" height="52" style="width: 52px; height: 52px; object-fit: contain; border-radius: 8px; display: inline-block; vertical-align: middle;" />
                      </div>
                      <h1 style="margin: 0; font-size: 24px; font-weight: 500; color: #1c1917; letter-spacing: 2px; text-transform: uppercase;">
                        ${COMPANY_NAME}
                      </h1>
                      <p style="margin: 6px 0 0; font-size: 11px; color: #78716c; letter-spacing: 1.5px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                        Luxury Handcrafted Rugs & Carpets
                      </p>
                    </td>
                  </tr>
                  
                  <!-- Body -->
                  <tr>
                    <td style="padding: 40px;">
                      <h2 style="margin: 0 0 20px; font-size: 22px; font-weight: 400; color: #1c1917;">
                        Thank You for Reaching Out
                      </h2>
                      
                      <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.7; color: #57534e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                        Dear ${userName},
                      </p>
                      
                      <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.7; color: #57534e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                        Thank you for contacting <strong>${COMPANY_NAME}</strong>. We have safely received your inquiry and appreciate your interest in our bespoke rugs and handcrafted collections.
                      </p>
                      
                      <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.7; color: #57534e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                        Our design and customer care specialists are reviewing your request and will get back to you within <strong>24 hours</strong> with tailored details and guidance.
                      </p>

                      <div style="background-color: #fafaf9; border: 1px dashed #d6d3d1; padding: 22px; margin: 28px 0; text-align: center;">
                        <p style="margin: 0 0 12px; font-size: 14px; color: #78716c; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                          Explore our timeless handcrafted catalog while you wait:
                        </p>
                        <a href="https://knotiqrugs.com/shop" style="display: inline-block; padding: 12px 28px; background-color: #1c1917; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                          Explore Collections
                        </a>
                      </div>
                    </td>
                  </tr>
                  
                  <!-- Footer -->
                  <tr>
                    <td style="padding: 26px 40px; background-color: #fafaf9; border-top: 1px solid #e7e5e4;">
                      <table role="presentation" style="width: 100%;">
                        <tr>
                          <td style="vertical-align: middle;">
                            <p style="margin: 0 0 4px; font-size: 13px; font-weight: 600; color: #1c1917; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                              ${COMPANY_NAME}
                            </p>
                            <p style="margin: 0; font-size: 12px; color: #78716c; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                              Email: <a href="mailto:${config.user}" style="color: #1c1917; text-decoration: none;">${config.user}</a>
                            </p>
                          </td>
                          <td style="text-align: right; vertical-align: middle;">
                            <img src="cid:knotiq_logo" alt="Knotiq Icon" width="30" height="30" style="width: 30px; height: 30px; object-fit: contain; opacity: 0.85;" />
                          </td>
                        </tr>
                      </table>
                      ${getEmailLegalFooterHtml(userEmail)}
                    </td>
                  </tr>
                  
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Auto-reply email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    console.error("❌ Failed to send auto-reply email:", error);
    return { success: false, error: error as Error };
  }
}

// =========================================================================
// 3. CUSTOM RUG INQUIRY (/customize-inquiry)
// =========================================================================
export interface CustomInquiryEmailData {
  inquiryId?: string;
  name: string;
  email: string;
  phone: string;
  clientType: string;
  dimensionType: "standard" | "custom";
  sizeDetails: string;
  colors: string;
  patternVision: string;
  timeline: string;
  inspirationImages?: string[];
}

export async function sendCustomInquiryAdminEmail(data: CustomInquiryEmailData) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const imagesHtml = data.inspirationImages && data.inspirationImages.length > 0
    ? `
      <div style="margin-top: 16px;">
        <strong>Inspiration Images:</strong>
        <div style="margin-top: 8px;">
          ${data.inspirationImages.map((img, i) => `
            <a href="${img}" target="_blank" style="display: inline-block; margin-right: 8px; margin-bottom: 8px;">
              <img src="${img}" alt="Inspiration ${i + 1}" style="width: 90px; height: 90px; object-fit: cover; border-radius: 4px; border: 1px solid #e7e5e4;" />
            </a>
          `).join("")}
        </div>
      </div>
    `
    : "";

  const mailOptions = {
    from: config.from,
    to: config.adminEmail,
    replyTo: data.email,
    subject: `🧵 [Bespoke Inquiry] Custom Rug Request from ${data.name}`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background-color: #f7f7f6; padding: 30px 15px; color: #1c1917;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; border: 1px solid #e7e5e4; overflow: hidden; padding: 30px;">
            <div style="text-align: center; margin-bottom: 20px;">
              <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="48" height="48" style="width: 48px; height: 48px; object-fit: contain; border-radius: 8px;" />
              <h2 style="margin: 8px 0 0; font-size: 20px; color: #1c1917;">
                New Custom Rug Inquiry
              </h2>
            </div>
            <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
              <tr><td style="padding: 8px 0; color: #78716c;"><strong>Client Name:</strong></td><td style="padding: 8px 0;">${data.name}</td></tr>
              <tr><td style="padding: 8px 0; color: #78716c;"><strong>Email:</strong></td><td style="padding: 8px 0;"><a href="mailto:${data.email}">${data.email}</a></td></tr>
              <tr><td style="padding: 8px 0; color: #78716c;"><strong>Phone:</strong></td><td style="padding: 8px 0;">${data.phone}</td></tr>
              <tr><td style="padding: 8px 0; color: #78716c;"><strong>Client Type:</strong></td><td style="padding: 8px 0;">${data.clientType}</td></tr>
              <tr><td style="padding: 8px 0; color: #78716c;"><strong>Size:</strong></td><td style="padding: 8px 0;"><strong>${data.sizeDetails}</strong> (${data.dimensionType})</td></tr>
              <tr><td style="padding: 8px 0; color: #78716c;"><strong>Color Palette:</strong></td><td style="padding: 8px 0;">${data.colors}</td></tr>
              <tr><td style="padding: 8px 0; color: #78716c;"><strong>Timeline:</strong></td><td style="padding: 8px 0;">${data.timeline}</td></tr>
            </table>

            <div style="margin-top: 20px; padding: 14px; background: #fafaf9; border-left: 3px solid #1c1917; font-size: 14px;">
              <strong>Design & Pattern Vision:</strong><br/>
              <p style="margin: 6px 0 0; white-space: pre-wrap;">${data.patternVision}</p>
            </div>

            ${imagesHtml}

            <div style="margin-top: 28px; text-align: center;">
              <a href="mailto:${data.email}?subject=Knotiq%20Rugs%20-%20Custom%20Rug%20Design%20Consultation" style="background: #1c1917; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-size: 14px; font-weight: 600;">
                Reply to Client
              </a>
            </div>
          </div>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Custom inquiry admin email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    console.error("❌ Failed to send custom inquiry admin email:", error);
    return { success: false, error: error as Error };
  }
}

export async function sendCustomInquiryCustomerEmail({ name, email, sizeDetails }: { name: string; email: string; sizeDetails: string }) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const mailOptions = {
    from: config.from,
    to: email,
    subject: `We've Received Your Custom Rug Request - ${COMPANY_NAME}`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; background-color: #fafaf9; padding: 30px 15px; color: #1c1917;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border: 1px solid #e7e5e4; padding: 36px;">
            <div style="text-align: center; margin-bottom: 12px;">
              <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="50" height="50" style="width: 50px; height: 50px; object-fit: contain; border-radius: 8px;" />
            </div>
            <h1 style="margin: 0; font-size: 24px; font-weight: normal; text-align: center; letter-spacing: 2px;">${COMPANY_NAME}</h1>
            <p style="text-align: center; font-size: 11px; color: #78716c; letter-spacing: 1px; text-transform: uppercase; margin-top: 6px;">Bespoke Atelier</p>
            <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 24px 0;" />
            
            <h2 style="font-size: 20px; font-weight: normal;">Dear ${name},</h2>
            <p style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 15px; line-height: 1.6; color: #57534e;">
              Thank you for sharing your vision with us. We have safely received your custom rug inquiry (<strong>${sizeDetails}</strong>).
            </p>
            <p style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 15px; line-height: 1.6; color: #57534e;">
              Our bespoke design artisans will review your dimensions, colors, and design vision. A senior design consultant will contact you within 24 hours to present material recommendations, timeline estimates, and a preliminary quote.
            </p>
            <p style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 14px; color: #78716c; margin-top: 30px;">
              Warm regards,<br/>
              <strong>The Knotiq Rugs Atelier Team</strong><br/>
              ${config.user}
            </p>
            ${getEmailLegalFooterHtml(email)}
          </div>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    console.error("❌ Failed to send custom inquiry customer email:", error);
    return { success: false, error: error as Error };
  }
}

// =========================================================================
// 4. CUSTOM SIZE PRODUCT REQUEST (CustomSizeModal)
// =========================================================================
export async function sendCustomSizeRequestEmail(data: {
  productId: string;
  name: string;
  email: string;
  phone?: string;
  width: string;
  length: string;
  unit: string;
  message?: string;
}) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const mailOptions = {
    from: config.from,
    to: config.adminEmail,
    replyTo: data.email,
    subject: `📐 [Custom Size Request] Product ID: ${data.productId} from ${data.name}`,
    attachments: getEmailLogoAttachment(),
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 24px; background: #fafaf9; color: #1c1917;">
        <div style="max-width: 550px; margin: 0 auto; background: white; padding: 26px; border: 1px solid #e7e5e4; border-radius: 6px;">
          <div style="text-align: center; margin-bottom: 16px;">
            <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="44" height="44" style="width: 44px; height: 44px; object-fit: contain; border-radius: 6px;" />
          </div>
          <h2 style="margin-top: 0; text-align: center;">New Custom Size Request</h2>
          <p><strong>Product ID:</strong> ${data.productId}</p>
          <p><strong>Customer:</strong> ${data.name} (${data.email})</p>
          <p><strong>Phone:</strong> ${data.phone || "Not provided"}</p>
          <p><strong>Requested Dimensions:</strong> ${data.width} × ${data.length} ${data.unit}</p>
          ${data.message ? `<p><strong>Customer Notes:</strong><br/>${data.message}</p>` : ""}
          <div style="margin-top: 24px; text-align: center;">
            <a href="mailto:${data.email}?subject=Knotiq%20Rugs%20-%20Custom%20Size%20Quote" style="display: inline-block; background: #1c1917; color: white; padding: 11px 22px; text-decoration: none; border-radius: 4px; font-size: 13px;">
              Reply with Quote
            </a>
          </div>
        </div>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    console.error("❌ Failed to send custom size request email:", error);
    return { success: false, error: error as Error };
  }
}

// =========================================================================
// 5. WHOLESALE / B2B INQUIRY (actions/wholesale-inquiry.ts)
// =========================================================================
export async function sendWholesaleInquiryNotification(data: {
  inquiryId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  items: Array<{
    productName: string;
    quantity: number;
    size?: string;
    color?: string;
    basePrice: number;
  }>;
  notes?: string;
}) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const itemsRows = data.items.map(item => `
    <tr style="border-bottom: 1px solid #e7e5e4;">
      <td style="padding: 8px 4px;"><strong>${item.productName}</strong><br/><small style="color: #78716c;">${item.size || ""} ${item.color ? `• ${item.color}` : ""}</small></td>
      <td style="padding: 8px 4px; text-align: center;">${item.quantity}</td>
      <td style="padding: 8px 4px; text-align: right;">$${item.basePrice}</td>
    </tr>
  `).join("");

  const mailOptions = {
    from: config.from,
    to: config.adminEmail,
    replyTo: data.userEmail,
    subject: `🏢 [Wholesale B2B Quote Request] from ${data.userName}`,
    attachments: getEmailLogoAttachment(),
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 30px 15px; background: #fafaf9;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border: 1px solid #e7e5e4; padding: 28px; border-radius: 8px;">
          <div style="text-align: center; margin-bottom: 16px;">
            <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="48" height="48" style="width: 48px; height: 48px; object-fit: contain; border-radius: 6px;" />
          </div>
          <h2 style="margin-top: 0; color: #1c1917; text-align: center;">New Wholesale Quote Request</h2>
          <p><strong>Client:</strong> ${data.userName}</p>
          <p><strong>Email:</strong> <a href="mailto:${data.userEmail}">${data.userEmail}</a></p>
          <p><strong>Phone:</strong> ${data.userPhone || "Not provided"}</p>
          
          <h3 style="margin-top: 24px; font-size: 15px;">Requested Items:</h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 16px;">
            <thead>
              <tr style="background: #f5f5f4; text-align: left;">
                <th style="padding: 8px 4px;">Item</th>
                <th style="padding: 8px 4px; text-align: center;">Qty</th>
                <th style="padding: 8px 4px; text-align: right;">Unit Price</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          ${data.notes ? `<p><strong>Client Notes:</strong><br/>${data.notes}</p>` : ""}

          <div style="margin-top: 24px; text-align: center;">
            <a href="mailto:${data.userEmail}?subject=Knotiq%20Rugs%20-%20Wholesale%20Quote" style="background: #1c1917; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-size: 14px;">
              Send Wholesale Quote
            </a>
          </div>
        </div>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    console.error("❌ Failed to send wholesale notification:", error);
    return { success: false, error: error as Error };
  }
}

// =========================================================================
// 6. NEWSLETTER WELCOME EMAIL
// =========================================================================
export async function sendNewsletterWelcomeEmail(email: string) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const mailOptions = {
    from: config.from,
    to: email,
    subject: `Welcome to the ${COMPANY_NAME} Family — Enjoy 10% OFF`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; background-color: #fafaf9; margin: 0; padding: 30px 15px; color: #1c1917;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border: 1px solid #e7e5e4; padding: 40px; text-align: center;">
            <div style="margin-bottom: 12px;">
              <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="54" height="54" style="width: 54px; height: 54px; object-fit: contain; border-radius: 8px;" />
            </div>
            <h1 style="font-size: 26px; font-weight: normal; letter-spacing: 2px; text-transform: uppercase;">${COMPANY_NAME}</h1>
            <p style="font-size: 12px; color: #78716c; letter-spacing: 1px;">HAUTE CRAFTSMANSHIP & TEXTILES</p>
            <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 24px 0;" />
            <h2 style="font-size: 22px; font-weight: normal; margin-bottom: 12px;">Welcome to Our Circle</h2>
            <p style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 15px; color: #57534e; line-height: 1.6;">
              Thank you for subscribing. As a token of appreciation, please enjoy 10% off your first handcrafted masterpiece.
            </p>
            
            <div style="background: #f5f5f4; border: 1px dashed #d6d3d1; padding: 18px 24px; margin: 26px auto; display: inline-block;">
              <span style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 12px; letter-spacing: 2px; color: #78716c; text-transform: uppercase;">PROMO CODE</span><br/>
              <strong style="font-size: 26px; letter-spacing: 4px; font-family: monospace; color: #1c1917;">WELCOME10</strong>
            </div>

            <p style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 14px; color: #78716c;">
              Apply this code during checkout.
            </p>

            <div style="margin-top: 24px;">
              <a href="https://knotiqrugs.com/shop" style="display: inline-block; background: #1c1917; color: white; padding: 14px 32px; text-decoration: none; font-size: 13px; letter-spacing: 1px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, sans-serif;">
                Shop New Arrivals
              </a>
            </div>
            ${getEmailLegalFooterHtml(email)}
          </div>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error: unknown) {
    console.error("❌ Failed to send newsletter welcome email:", error);
    return { success: false, error: error as Error };
  }
}

// =========================================================================
// 7. VERIFICATION EMAIL (OTP)
// =========================================================================
export async function sendVerificationEmail(email: string, token: string) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const mailOptions = {
    from: config.from,
    to: email,
    subject: `Verify your Account - ${COMPANY_NAME}`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify Account</title>
        </head>
        <body style="margin: 0; padding: 0; font-family: 'Georgia', serif; background-color: #fafaf9;">
          <table role="presentation" style="width: 100%; border-collapse: collapse;">
            <tr>
              <td align="center" style="padding: 40px 15px;">
                <table role="presentation" style="width: 100%; max-width: 600px; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.06); border: 1px solid #e7e5e4;">
                  
                  <tr>
                    <td style="padding: 36px 40px 24px; text-align: center; border-bottom: 1px solid #e7e5e4;">
                      <div style="margin-bottom: 12px;">
                        <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="52" height="52" style="width: 52px; height: 52px; object-fit: contain; border-radius: 8px;" />
                      </div>
                      <h1 style="margin: 0; font-size: 24px; font-weight: 400; color: #1c1917; letter-spacing: 1.5px; text-transform: uppercase;">
                        ${COMPANY_NAME}
                      </h1>
                    </td>
                  </tr>
                  
                  <tr>
                    <td style="padding: 36px 40px; text-align: center;">
                      <h2 style="margin: 0 0 16px; font-size: 20px; font-weight: 400; color: #1c1917;">
                        Verify Your Email Address
                      </h2>
                      
                      <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #57534e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                        Thank you for registering with ${COMPANY_NAME}. Use the one-time verification code below to authenticate your account.
                      </p>
                      
                      <div style="margin: 24px 0; padding: 18px 28px; background-color: #f5f5f4; border: 1px dashed #d6d3d1; display: inline-block;">
                        <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #1c1917; font-family: monospace;">
                          ${token}
                        </span>
                      </div>
                      
                      <p style="margin: 20px 0 0; font-size: 13px; line-height: 1.6; color: #78716c; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                        This code will expire in <strong>15 minutes</strong>. If you did not request this, please ignore this email.
                      </p>
                    </td>
                  </tr>
                  
                  <tr>
                    <td style="padding: 24px 40px; background-color: #fafaf9; border-top: 1px solid #e7e5e4; text-align: center;">
                      <p style="margin: 0; font-size: 12px; color: #a8a29e; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
                        © ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.
                      </p>
                    </td>
                  </tr>
                  
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Verification email sent to ${email}:`, info.messageId);
    return { success: true, data: info };
  } catch (error: unknown) {
    console.error("❌ Failed to send verification email:", error);
    return { success: false, error: error as Error };
  }
}

// =========================================================================
// 8. PASSWORD RESET EMAIL
// =========================================================================
export async function sendPasswordResetEmail(email: string, token: string) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const mailOptions = {
    from: config.from,
    to: email,
    subject: `Reset Your Password - ${COMPANY_NAME}`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin: 0; padding: 0; font-family: 'Georgia', serif; background-color: #fafaf9;">
           <div style="padding: 40px 20px; text-align: center; background: white; max-width: 580px; margin: 30px auto; border: 1px solid #e7e5e4; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
              <div style="margin-bottom: 12px;">
                <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="50" height="50" style="width: 50px; height: 50px; object-fit: contain; border-radius: 8px;" />
              </div>
              <h1 style="color: #1c1917; font-size: 24px; font-weight: normal; letter-spacing: 1px; text-transform: uppercase;">${COMPANY_NAME}</h1>
              <hr style="border: none; border-top: 1px solid #e7e5e4; margin: 20px 0;" />
              <h2 style="font-size: 20px; font-weight: normal; color: #1c1917;">Password Reset Request</h2>
              <p style="color: #57534e; font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 14px;">Use the code below to reset your password.</p>
              
              <div style="margin: 24px 0; padding: 18px 24px; background-color: #f5f5f4; display: inline-block; letter-spacing: 8px; font-weight: bold; font-size: 32px; font-family: monospace; border: 1px dashed #d6d3d1;">
                ${token}
              </div>
              
              <p style="font-size: 12px; color: #a8a29e; font-family: -apple-system, BlinkMacSystemFont, sans-serif;">Expires in 15 minutes. If you did not make this request, you can safely ignore this email.</p>
           </div>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, data: info };
  } catch (error: unknown) {
    console.error("❌ Failed to send password reset email:", error);
    return { success: false, error: error as Error };
  }
}

// =========================================================================
// 9. CHATBOT CATALOG LEAD EMAIL (captureLead)
// =========================================================================
export async function sendCatalogLeadEmail(customerName: string, customerEmail: string) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  // Send Catalog to customer
  const customerMailOptions = {
    from: config.from,
    to: customerEmail,
    subject: `Welcome to ${COMPANY_NAME} - Exclusive Handcrafted Catalog`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; color: #292524; background-color: #fafaf9; margin: 0; padding: 30px 15px;">
          <div style="max-width: 600px; margin: 0 auto; background: white; padding: 36px; border: 1px solid #e7e5e4;">
            <div style="text-align: center; margin-bottom: 20px;">
              <div style="margin-bottom: 10px;">
                <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="52" height="52" style="width: 52px; height: 52px; object-fit: contain; border-radius: 8px;" />
              </div>
              <h1 style="color: #1c1917; font-size: 26px; margin: 0; letter-spacing: 1.5px; text-transform: uppercase;">${COMPANY_NAME}</h1>
              <p style="color: #78716c; font-size: 12px; letter-spacing: 1px; text-transform: uppercase; margin: 4px 0 0;">Luxury Handcrafted Rugs</p>
            </div>
            <h2>Dear ${customerName},</h2>
            <p style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 15px; line-height: 1.6; color: #57534e;">
              Thank you for connecting with our bespoke design team! We are thrilled to share our curated catalogue of fine handcrafted rugs and carpets with you.
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="https://knotiqrugs.com/catalogues" style="display: inline-block; background: #1c1917; color: white; padding: 12px 30px; text-decoration: none; font-size: 13px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, sans-serif;">
                Explore Catalog
              </a>
            </div>
            <p style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 13px; color: #78716c; border-top: 1px solid #e7e5e4; padding-top: 16px;">
              Questions or bespoke sizing requests? Simply reply directly to this email (<a href="mailto:${config.user}">${config.user}</a>).
            </p>
            ${getEmailLegalFooterHtml(customerEmail)}
          </div>
        </body>
      </html>
    `,
  };

  // Also send notification to admin about the new lead
  const adminMailOptions = {
    from: config.from,
    to: config.adminEmail,
    subject: `🤖 [Chatbot Lead] New Catalog Request from ${customerName}`,
    attachments: getEmailLogoAttachment(),
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 20px;">
        <div style="margin-bottom: 12px;">
          <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="40" height="40" style="width: 40px; height: 40px; object-fit: contain; border-radius: 6px;" />
        </div>
        <h3>New Lead Captured via AI Chatbot</h3>
        <p><strong>Name:</strong> ${customerName}</p>
        <p><strong>Email:</strong> <a href="mailto:${customerEmail}">${customerEmail}</a></p>
        <p>The catalog has been automatically sent to the customer.</p>
      </div>
    `,
  };

  try {
    const [infoCustomer, infoAdmin] = await Promise.all([
      transporter.sendMail(customerMailOptions),
      transporter.sendMail(adminMailOptions),
    ]);
    return { success: true, infoCustomer, infoAdmin };
  } catch (error: unknown) {
    console.error("❌ Failed to send catalog lead email:", error);
    return { success: false, error: error as Error };
  }
}

// =========================================================================
// 10. B2B TRADE PROGRAM EMAILS
// =========================================================================

export interface TradeApplicationEmailData {
  applicationId: string;
  applicationNumber?: string;
  trackingUrl?: string;
  track: string;
  companyName: string;
  businessType: string;
  country: string;
  city: string;
  contactName: string;
  contactRole: string;
  contactEmail: string;
  contactPhone: string;
  estimatedVolume: string;
  categoriesOfInterest: string[];
  notes?: string | null;
}

/**
 * Sends both applicant receipt confirmation and internal admin alert when a trade application is submitted
 */
export async function sendTradeApplicationSubmittedEmails(data: TradeApplicationEmailData) {
  const config = getSmtpConfig();
  const transporter = createTransporter();
  const tradeNotifyEmail = process.env.TRADE_NOTIFY_EMAIL || config.adminEmail || "concierge@knotiqrugs.com";

  // 1. Applicant Confirmation Email
  const applicantMailOptions = {
    from: config.from,
    to: data.contactEmail,
    subject: `Application Received: Knotiq Rugs B2B Trade Program (${data.companyName})`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; color: #1c1917; background-color: #fafaf9; margin: 0; padding: 32px 16px;">
          <div style="max-width: 620px; margin: 0 auto; background: #ffffff; padding: 40px; border: 1px solid #e7e5e4; border-radius: 4px;">
            <div style="text-align: center; margin-bottom: 28px;">
              <div style="margin-bottom: 12px;">
                <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="56" height="56" style="width: 56px; height: 56px; object-fit: contain;" />
              </div>
              <h1 style="color: #1c1917; font-size: 24px; margin: 0; letter-spacing: 2px; text-transform: uppercase;">${COMPANY_NAME}</h1>
              <p style="color: #78716c; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; margin: 4px 0 0;">Haute Loom Atelier • B2B Trade Program</p>
            </div>

            <h2 style="font-size: 18px; color: #1c1917; margin-bottom: 16px; font-weight: normal;">
              Dear ${data.contactName},
            </h2>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              Thank you for applying to the Knotiq Rugs B2B Trade Program on behalf of <strong>${data.companyName}</strong> (${data.track.toUpperCase()} Track).
            </p>

            <div style="background: #f5f5f4; border: 1px solid #e7e5e4; padding: 20px; margin: 24px 0; border-radius: 4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; line-height: 1.6;">
              <div style="margin-bottom: 6px;"><strong>Application Reference:</strong> <span style="font-family: monospace; font-weight: bold;">${data.applicationNumber || "#" + data.applicationId.substring(0, 8).toUpperCase()}</span></div>
              <div style="margin-bottom: 6px;"><strong>Company:</strong> ${data.companyName}</div>
              <div style="margin-bottom: 6px;"><strong>Track:</strong> ${data.track.toUpperCase()}</div>
              <div style="margin-bottom: 6px;"><strong>Location:</strong> ${data.city}, ${data.country}</div>
              <div><strong>Status:</strong> In Committee Review</div>
            </div>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              Our trade credential committee is reviewing your business profile and tax documentation. We will revert with account credentials and trade access within <strong>24 to 48 business hours</strong>.
            </p>

            ${
              data.trackingUrl
                ? `
            <div style="text-align: center; margin: 28px 0;">
              <a href="${data.trackingUrl}" style="display: inline-block; background: #1c1917; color: #ffffff; padding: 12px 28px; text-decoration: none; font-size: 12px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, sans-serif; border-radius: 3px;">
                Track Application Status
              </a>
              <p style="font-size: 11px; color: #78716c; margin-top: 8px;">(No login required &bull; Keep this secure link for your reference)</p>
            </div>
            `
                : ""
            }

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; line-height: 1.65; color: #57534e;">
              Should you require urgent project assistance or bespoke architectural sizing in the interim, feel free to reply directly to this email or connect with our Dubai concierge lounge on WhatsApp at <strong>+971 58 254 9695</strong>.
            </p>

            ${getEmailLegalFooterHtml(data.contactEmail)}
          </div>
        </body>
      </html>
    `,
  };

  // 2. Internal Admin Notification Email
  const adminMailOptions = {
    from: config.from,
    to: tradeNotifyEmail,
    subject: `🏛️ [New Trade Application] ${data.companyName} (${data.country}) - ${data.track.toUpperCase()}`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1c1917; padding: 24px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e7e5e4; padding: 28px; border-radius: 6px;">
            <div style="border-bottom: 2px solid #1c1917; padding-bottom: 12px; margin-bottom: 20px;">
              <h2 style="margin: 0; font-size: 20px; color: #1c1917;">New B2B Trade Program Application</h2>
              <p style="margin: 4px 0 0; color: #78716c; font-size: 13px;">Review and manage via the Knotiq Admin Panel</p>
            </div>

            <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px;">
              <tr style="border-bottom: 1px solid #f5f5f4;"><td style="padding: 8px 0; color: #78716c; width: 140px;">Application ID:</td><td style="font-family: monospace; font-weight: bold;">${data.applicationId}</td></tr>
              <tr style="border-bottom: 1px solid #f5f5f4;"><td style="padding: 8px 0; color: #78716c;">Track:</td><td><strong>${data.track.toUpperCase()}</strong></td></tr>
              <tr style="border-bottom: 1px solid #f5f5f4;"><td style="padding: 8px 0; color: #78716c;">Company:</td><td>${data.companyName}</td></tr>
              <tr style="border-bottom: 1px solid #f5f5f4;"><td style="padding: 8px 0; color: #78716c;">Business Type:</td><td>${data.businessType}</td></tr>
              <tr style="border-bottom: 1px solid #f5f5f4;"><td style="padding: 8px 0; color: #78716c;">Location:</td><td>${data.city}, ${data.country}</td></tr>
              <tr style="border-bottom: 1px solid #f5f5f4;"><td style="padding: 8px 0; color: #78716c;">Primary Contact:</td><td>${data.contactName} (${data.contactRole})</td></tr>
              <tr style="border-bottom: 1px solid #f5f5f4;"><td style="padding: 8px 0; color: #78716c;">Email:</td><td><a href="mailto:${data.contactEmail}">${data.contactEmail}</a></td></tr>
              <tr style="border-bottom: 1px solid #f5f5f4;"><td style="padding: 8px 0; color: #78716c;">Phone:</td><td>${data.contactPhone}</td></tr>
              <tr style="border-bottom: 1px solid #f5f5f4;"><td style="padding: 8px 0; color: #78716c;">Projected Volume:</td><td>${data.estimatedVolume}</td></tr>
              <tr style="border-bottom: 1px solid #f5f5f4;"><td style="padding: 8px 0; color: #78716c;">Categories:</td><td>${data.categoriesOfInterest.join(", ")}</td></tr>
              ${data.notes ? `<tr><td style="padding: 8px 0; color: #78716c; vertical-align: top;">Notes:</td><td style="padding: 8px 0; background: #fafaf9; border-radius: 4px;">${data.notes}</td></tr>` : ""}
            </table>

            <div style="text-align: center; margin-top: 24px;">
              <a href="https://www.knotiqrugs.com/admin/trade" style="display: inline-block; background: #1c1917; color: #ffffff; padding: 12px 24px; text-decoration: none; font-size: 13px; font-weight: 600; border-radius: 4px;">
                Review in Admin Dashboard
              </a>
            </div>
          </div>
        </body>
      </html>
    `,
  };

  try {
    const [infoApplicant, infoAdmin] = await Promise.all([
      transporter.sendMail(applicantMailOptions),
      transporter.sendMail(adminMailOptions),
    ]);
    return { success: true, infoApplicant, infoAdmin };
  } catch (error: unknown) {
    console.error("❌ Failed to send trade application emails:", error);
    return { success: false, error: error as Error };
  }
}

/**
 * Sends approval notification with direct portal access link
 */
export async function sendTradeApplicationApprovedEmail(params: {
  applicantEmail: string;
  applicantName: string;
  companyName: string;
  track: string;
  discountPercent?: number;
}) {
  const config = getSmtpConfig();
  const transporter = createTransporter();
  const portalUrl = "https://www.knotiqrugs.com/trade/portal/dashboard";

  const mailOptions = {
    from: config.from,
    to: params.applicantEmail,
    subject: `Approved: Your Knotiq Rugs Trade Partnership (${params.companyName})`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; color: #1c1917; background-color: #fafaf9; margin: 0; padding: 32px 16px;">
          <div style="max-width: 620px; margin: 0 auto; background: #ffffff; padding: 40px; border: 1px solid #e7e5e4; border-radius: 4px;">
            <div style="text-align: center; margin-bottom: 28px;">
              <div style="margin-bottom: 12px;">
                <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="56" height="56" style="width: 56px; height: 56px; object-fit: contain;" />
              </div>
              <h1 style="color: #1c1917; font-size: 24px; margin: 0; letter-spacing: 2px; text-transform: uppercase;">${COMPANY_NAME}</h1>
              <p style="color: #78716c; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; margin: 4px 0 0;">Haute Loom Atelier • Trade Partner</p>
            </div>

            <h2 style="font-size: 18px; color: #1c1917; margin-bottom: 16px; font-weight: normal;">
              Welcome, ${params.applicantName},
            </h2>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              We are pleased to inform you that the trade application for <strong>${params.companyName}</strong> has been approved for the <strong>${params.track.toUpperCase()}</strong> program.
            </p>

            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 20px; margin: 24px 0; border-radius: 4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; line-height: 1.6; color: #166534;">
              <div style="font-weight: 600; font-size: 14px; margin-bottom: 8px;">✓ Trade Privileges Activated</div>
              <div>• Access to negotiated trade pricing across all weaving crafts</div>
              <div>• Digital Request for Quotation (RFQ) submission</div>
              <div>• Material swatch sample requests (pure wool, silk, bamboo viscose)</div>
              <div>• Verified trade catalogs and technical specifications</div>
            </div>

            <div style="text-align: center; margin: 32px 0 20px;">
              <a href="${portalUrl}" style="display: inline-block; background: #1c1917; color: #ffffff; padding: 14px 32px; text-decoration: none; font-size: 12px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, sans-serif; border-radius: 3px;">
                Access Trade Portal
              </a>
            </div>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; color: #78716c; text-align: center;">
              Access your account with your registered business email: <strong>${params.applicantEmail}</strong>
            </p>

            ${getEmailLegalFooterHtml(params.applicantEmail)}
          </div>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, info };
  } catch (error: unknown) {
    console.error("❌ Failed to send trade approval email:", error);
    return { success: false, error: error as Error };
  }
}

/**
 * Sends notification when trade committee requests supplementary information from applicant
 */
export async function sendTradeInfoRequestedEmail(params: {
  applicantEmail: string;
  applicantName: string;
  companyName: string;
  applicationNumber: string;
  trackingUrl: string;
  committeeMessage: string;
}) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const mailOptions = {
    from: config.from,
    to: params.applicantEmail,
    subject: `Action Required: Supplementary Details Requested (${params.applicationNumber})`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; color: #1c1917; background-color: #fafaf9; margin: 0; padding: 32px 16px;">
          <div style="max-width: 620px; margin: 0 auto; background: #ffffff; padding: 40px; border: 1px solid #e7e5e4; border-radius: 4px;">
            <div style="text-align: center; margin-bottom: 28px;">
              <div style="margin-bottom: 12px;">
                <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="56" height="56" style="width: 56px; height: 56px; object-fit: contain;" />
              </div>
              <h1 style="color: #1c1917; font-size: 24px; margin: 0; letter-spacing: 2px; text-transform: uppercase;">${COMPANY_NAME}</h1>
              <p style="color: #78716c; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; margin: 4px 0 0;">Haute Loom Atelier • Trade Credentials Committee</p>
            </div>

            <h2 style="font-size: 18px; color: #1c1917; margin-bottom: 16px; font-weight: normal;">
              Dear ${params.applicantName},
            </h2>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              Our trade credential committee has reviewed the application on behalf of <strong>${params.companyName}</strong> (${params.applicationNumber}). To finalize verification and unlock trade pricing, we kindly ask you to provide clarification or supplementary documentation:
            </p>

            <div style="background: #fffbeb; border: 1px solid #fde68a; padding: 18px; margin: 20px 0; border-radius: 4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; line-height: 1.6; color: #92400e;">
              <strong>Committee Request:</strong>
              <div style="margin-top: 6px; white-space: pre-wrap;">${params.committeeMessage}</div>
            </div>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; line-height: 1.65; color: #44403c;">
              You can respond directly and upload supplementary documents securely via your tokenized application status page (no login required):
            </p>

            <div style="text-align: center; margin: 28px 0;">
              <a href="${params.trackingUrl}" style="display: inline-block; background: #92400e; color: #ffffff; padding: 12px 28px; text-decoration: none; font-size: 12px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, sans-serif; border-radius: 3px;">
                Submit Information & Documents
              </a>
            </div>

            ${getEmailLegalFooterHtml(params.applicantEmail)}
          </div>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, info };
  } catch (error: unknown) {
    console.error("❌ Failed to send trade info request email:", error);
    return { success: false, error: error as Error };
  }
}

/**
 * Sends single-use secure onboarding invitation email to approved trade partner
 */
export async function sendTradePartnerInviteEmail(params: {
  applicantEmail: string;
  applicantName: string;
  companyName: string;
  track: string;
  tierName?: string;
  discountPercent: number;
  currency: string;
  paymentTerms?: string | null;
  moq?: string | null;
  assignedManager?: string | null;
  inviteUrl: string;
  expiresHours?: number;
  welcomeNote?: string | null;
}) {
  const config = getSmtpConfig();
  const transporter = createTransporter();
  const validityHours = params.expiresHours || 72;

  const mailOptions = {
    from: config.from,
    to: params.applicantEmail,
    subject: `🏛️ Exclusive Invitation: Knotiq Rugs Haute Loom Trade Portal (${params.companyName})`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; color: #1c1917; background-color: #fafaf9; margin: 0; padding: 32px 16px;">
          <div style="max-width: 620px; margin: 0 auto; background: #ffffff; padding: 40px; border: 1px solid #e7e5e4; border-radius: 4px;">
            <div style="text-align: center; margin-bottom: 28px;">
              <div style="margin-bottom: 12px;">
                <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="56" height="56" style="width: 56px; height: 56px; object-fit: contain;" />
              </div>
              <h1 style="color: #1c1917; font-size: 24px; margin: 0; letter-spacing: 2px; text-transform: uppercase;">${COMPANY_NAME}</h1>
              <p style="color: #78716c; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; margin: 4px 0 0;">Haute Loom Atelier • Partner Onboarding</p>
            </div>

            <h2 style="font-size: 18px; color: #1c1917; margin-bottom: 16px; font-weight: normal;">
              Welcome, ${params.applicantName},
            </h2>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              We are delighted to confirm that the trade credentials for <strong>${params.companyName}</strong> have been approved for the <strong>${params.track.toUpperCase()}</strong> program.
            </p>

            ${
              params.welcomeNote
                ? `<div style="background: #fafaf9; border-left: 3px solid #1c1917; padding: 12px 16px; margin: 18px 0; font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 13px; font-style: italic; color: #57534e;">
                    &ldquo;${params.welcomeNote}&rdquo;
                   </div>`
                : ""
            }

            <div style="background: #f5f5f4; border: 1px solid #e7e5e4; padding: 20px; margin: 20px 0; border-radius: 4px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13px; line-height: 1.65;">
              <div style="font-weight: 600; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #1c1917; margin-bottom: 8px;">Approved Commercial Terms</div>
              <div>• <strong>Partner Track:</strong> ${params.track.toUpperCase()}${params.tierName ? ` (${params.tierName})` : ""}</div>
              <div>• <strong>Trade Privilege Discount:</strong> ${params.discountPercent.toFixed(1)}% below wholesale catalog</div>
              <div>• <strong>Settlement Currency:</strong> ${params.currency}</div>
              ${params.paymentTerms ? `<div>• <strong>Payment Terms:</strong> ${params.paymentTerms}</div>` : ""}
              ${params.moq ? `<div>• <strong>Minimum Order (MOQ):</strong> ${params.moq}</div>` : ""}
              ${params.assignedManager ? `<div>• <strong>Dedicated Concierge:</strong> ${params.assignedManager}</div>` : ""}
            </div>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              To activate your trade account, set your secure password, and accept the master trade agreement, please use the private invitation link below:
            </p>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${params.inviteUrl}" style="display: inline-block; background: #1c1917; color: #ffffff; padding: 14px 32px; text-decoration: none; font-size: 12px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, sans-serif; border-radius: 3px;">
                Accept Invitation & Set Password
              </a>
              <p style="font-size: 11px; color: #78716c; margin-top: 8px;">
                (Link is single-use and expires in ${validityHours} hours)
              </p>
            </div>

            ${getEmailLegalFooterHtml(params.applicantEmail)}
          </div>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, info };
  } catch (error: unknown) {
    console.error("❌ Failed to send trade partner invite email:", error);
    return { success: false, error: error as Error };
  }
}

/**
 * Sends notification when trade account access is suspended
 */
export async function sendTradeAccountSuspendedEmail(params: {
  applicantEmail: string;
  applicantName: string;
  companyName: string;
  reason?: string | null;
}) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const mailOptions = {
    from: config.from,
    to: params.applicantEmail,
    subject: `Notice: Knotiq Rugs Trade Account Suspended (${params.companyName})`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; color: #1c1917; background-color: #fafaf9; margin: 0; padding: 32px 16px;">
          <div style="max-width: 620px; margin: 0 auto; background: #ffffff; padding: 40px; border: 1px solid #e7e5e4; border-radius: 4px;">
            <div style="text-align: center; margin-bottom: 28px;">
              <div style="margin-bottom: 12px;">
                <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="56" height="56" style="width: 56px; height: 56px; object-fit: contain;" />
              </div>
              <h1 style="color: #1c1917; font-size: 24px; margin: 0; letter-spacing: 2px; text-transform: uppercase;">${COMPANY_NAME}</h1>
            </div>

            <h2 style="font-size: 18px; color: #1c1917; margin-bottom: 16px; font-weight: normal;">
              Dear ${params.applicantName},
            </h2>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              Please be advised that trade portal access and commercial trade rates for <strong>${params.companyName}</strong> have been temporarily suspended.
              ${params.reason ? `<br/><br/><strong>Reason:</strong> ${params.reason}` : ""}
            </p>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              Please contact your dedicated trade account manager or reply directly to this notice to resolve any outstanding account questions and restore portal access.
            </p>

            ${getEmailLegalFooterHtml(params.applicantEmail)}
          </div>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, info };
  } catch (error: unknown) {
    console.error("❌ Failed to send trade suspension email:", error);
    return { success: false, error: error as Error };
  }
}

/**
 * Sends notification when a suspended trade account is reactivated
 */
export async function sendTradeAccountReactivatedEmail(params: {
  applicantEmail: string;
  applicantName: string;
  companyName: string;
}) {
  const config = getSmtpConfig();
  const transporter = createTransporter();
  const portalUrl = "https://www.knotiqrugs.com/trade/portal/dashboard";

  const mailOptions = {
    from: config.from,
    to: params.applicantEmail,
    subject: `Reactivated: Knotiq Rugs Trade Privileges Restored (${params.companyName})`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; color: #1c1917; background-color: #fafaf9; margin: 0; padding: 32px 16px;">
          <div style="max-width: 620px; margin: 0 auto; background: #ffffff; padding: 40px; border: 1px solid #e7e5e4; border-radius: 4px;">
            <div style="text-align: center; margin-bottom: 28px;">
              <div style="margin-bottom: 12px;">
                <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="56" height="56" style="width: 56px; height: 56px; object-fit: contain;" />
              </div>
              <h1 style="color: #1c1917; font-size: 24px; margin: 0; letter-spacing: 2px; text-transform: uppercase;">${COMPANY_NAME}</h1>
            </div>

            <h2 style="font-size: 18px; color: #1c1917; margin-bottom: 16px; font-weight: normal;">
              Dear ${params.applicantName},
            </h2>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              We are pleased to inform you that your trade privileges for <strong>${params.companyName}</strong> have been restored. Your portal access and negotiated trade pricing are once again active.
            </p>

            <div style="text-align: center; margin: 32px 0 20px;">
              <a href="${portalUrl}" style="display: inline-block; background: #1c1917; color: #ffffff; padding: 14px 32px; text-decoration: none; font-size: 12px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; font-family: -apple-system, BlinkMacSystemFont, sans-serif; border-radius: 3px;">
                Open Trade Portal
              </a>
            </div>

            ${getEmailLegalFooterHtml(params.applicantEmail)}
          </div>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, info };
  } catch (error: unknown) {
    console.error("❌ Failed to send trade reactivation email:", error);
    return { success: false, error: error as Error };
  }
}

/**
 * Sends notification when a trade account is revoked
 */
export async function sendTradeAccountRevokedEmail(params: {
  applicantEmail: string;
  applicantName: string;
  companyName: string;
  reason?: string | null;
}) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const mailOptions = {
    from: config.from,
    to: params.applicantEmail,
    subject: `Notice: Knotiq Rugs Trade Partnership Revoked (${params.companyName})`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; color: #1c1917; background-color: #fafaf9; margin: 0; padding: 32px 16px;">
          <div style="max-width: 620px; margin: 0 auto; background: #ffffff; padding: 40px; border: 1px solid #e7e5e4; border-radius: 4px;">
            <div style="text-align: center; margin-bottom: 28px;">
              <div style="margin-bottom: 12px;">
                <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="56" height="56" style="width: 56px; height: 56px; object-fit: contain;" />
              </div>
              <h1 style="color: #1c1917; font-size: 24px; margin: 0; letter-spacing: 2px; text-transform: uppercase;">${COMPANY_NAME}</h1>
            </div>

            <h2 style="font-size: 18px; color: #1c1917; margin-bottom: 16px; font-weight: normal;">
              Dear ${params.applicantName},
            </h2>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              Please be advised that the B2B trade account for <strong>${params.companyName}</strong> has been revoked.
              ${params.reason ? `<br/><br/><strong>Notice:</strong> ${params.reason}` : ""}
            </p>

            ${getEmailLegalFooterHtml(params.applicantEmail)}
          </div>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, info };
  } catch (error: unknown) {
    console.error("❌ Failed to send trade revocation email:", error);
    return { success: false, error: error as Error };
  }
}

/**
 * Sends polite application rejection/update email
 */
export async function sendTradeApplicationRejectedEmail(params: {
  applicantEmail: string;
  applicantName: string;
  companyName: string;
  reason?: string | null;
}) {
  const config = getSmtpConfig();
  const transporter = createTransporter();

  const mailOptions = {
    from: config.from,
    to: params.applicantEmail,
    subject: `Knotiq Rugs Trade Application Update (${params.companyName})`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; color: #1c1917; background-color: #fafaf9; margin: 0; padding: 32px 16px;">
          <div style="max-width: 620px; margin: 0 auto; background: #ffffff; padding: 40px; border: 1px solid #e7e5e4; border-radius: 4px;">
            <div style="text-align: center; margin-bottom: 28px;">
              <div style="margin-bottom: 12px;">
                <img src="cid:knotiq_logo" alt="${COMPANY_NAME}" width="56" height="56" style="width: 56px; height: 56px; object-fit: contain;" />
              </div>
              <h1 style="color: #1c1917; font-size: 24px; margin: 0; letter-spacing: 2px; text-transform: uppercase;">${COMPANY_NAME}</h1>
            </div>

            <h2 style="font-size: 18px; color: #1c1917; margin-bottom: 16px; font-weight: normal;">
              Dear ${params.applicantName},
            </h2>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              Thank you for your interest in partnering with Knotiq Rugs on behalf of <strong>${params.companyName}</strong>.
            </p>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              Following a review of your application, our trade committee was unable to verify the credentials required for our active B2B wholesale program at this time.
              ${params.reason ? `<br/><br/><em>Note from trade committee: ${params.reason}</em>` : ""}
            </p>

            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              If your circumstances have changed or you have updated business/tax documentation to provide, please reply directly to this email and our team will gladly re-evaluate your file.
            </p>

            ${getEmailLegalFooterHtml(params.applicantEmail)}
          </div>
        </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, info };
  } catch (error: unknown) {
    console.error("❌ Failed to send trade rejection email:", error);
    return { success: false, error: error as Error };
  }
}

/**
 * Sends RFQ receipt emails to trade account & internal team
 */
export async function sendRFQSubmittedEmails(params: {
  rfqNumber: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  itemCount: number;
  totalEstimatedAmount?: number | null;
  currency: string;
}) {
  const config = getSmtpConfig();
  const transporter = createTransporter();
  const tradeNotifyEmail = process.env.TRADE_NOTIFY_EMAIL || config.adminEmail || "concierge@knotiqrugs.com";

  const applicantMailOptions = {
    from: config.from,
    to: params.contactEmail,
    subject: `Quote Request Received: #${params.rfqNumber} - Knotiq Rugs`,
    attachments: getEmailLogoAttachment(),
    html: `
      <!DOCTYPE html>
      <html>
        <body style="font-family: 'Georgia', serif; color: #1c1917; background-color: #fafaf9; margin: 0; padding: 32px 16px;">
          <div style="max-width: 620px; margin: 0 auto; background: #ffffff; padding: 40px; border: 1px solid #e7e5e4; border-radius: 4px;">
            <h2>Dear ${params.contactName},</h2>
            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              Your Request for Quotation (RFQ) <strong>#${params.rfqNumber}</strong> containing <strong>${params.itemCount} item(s)</strong> has been received by our Bhadohi atelier and Dubai concierge.
            </p>
            <p style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.65; color: #44403c;">
              Our estimation team will prepare your formal pro-forma quote with confirmed loom availability and freight estimates within 24 business hours.
            </p>
            ${getEmailLegalFooterHtml(params.contactEmail)}
          </div>
        </body>
      </html>
    `,
  };

  const adminMailOptions = {
    from: config.from,
    to: tradeNotifyEmail,
    subject: `📋 [New RFQ Submitted] #${params.rfqNumber} from ${params.companyName} (${params.itemCount} items)`,
    attachments: getEmailLogoAttachment(),
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px;">
        <h3>New RFQ Submitted: #${params.rfqNumber}</h3>
        <p><strong>Company:</strong> ${params.companyName}</p>
        <p><strong>Contact:</strong> ${params.contactName} (${params.contactEmail})</p>
        <p><strong>Items:</strong> ${params.itemCount}</p>
        <p><a href="https://www.knotiqrugs.com/admin/trade">View in Admin Panel</a></p>
      </div>
    `,
  };

  try {
    await Promise.all([
      transporter.sendMail(applicantMailOptions),
      transporter.sendMail(adminMailOptions),
    ]);
    return { success: true };
  } catch (error: unknown) {
    console.error("❌ Failed to send RFQ emails:", error);
    return { success: false, error: error as Error };
  }
}

export async function sendMail(options: {
  to: string;
  subject: string;
  html: string;
}) {
  // In automated test environments or with spec/QA domains, return immediately to prevent remote SMTP network delays
  if (
    process.env.NODE_ENV === "test" ||
    process.env.PLAYWRIGHT_TEST === "true" ||
    options.to.includes("@knotiq-spec.com") ||
    options.to.includes("@spec-studio.com") ||
    options.to.includes("@knotiq-qa.com") ||
    options.to.includes("@knotiq-test.com")
  ) {
    return { messageId: `mock-test-${Date.now()}` };
  }

  const config = getSmtpConfig();
  const transporter = createTransporter();
  return transporter.sendMail({
    from: config.from,
    to: options.to,
    subject: options.subject,
    html: options.html,
  });
}


