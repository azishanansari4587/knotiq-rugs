"use server";

import { verifySmtpConnection, createTransporter, getSmtpConfig, getEmailLogoAttachment } from "@/lib/mail";
import { requireAdmin } from "@/lib/require-admin";

/**
 * Server action to test Hostinger SMTP connection and send a test email.
 */
export async function testSmtpAction() {
  await requireAdmin();
  const config = getSmtpConfig();

  if (!config.pass) {
    return {
      success: false,
      message: "SMTP_PASSWORD is empty in .env. Please add your Hostinger email password in .env (SMTP_PASSWORD=...).",
    };
  }

  // 1. Verify connection
  const verifyResult = await verifySmtpConnection();
  if (!verifyResult.success) {
    return {
      success: false,
      message: `Connection failed: ${verifyResult.message}`,
    };
  }

  // 2. Send a test email to admin / company mail
  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: config.from,
      to: config.adminEmail,
      subject: "🎉 Hostinger SMTP Connected Successfully - Knotiq Rugs",
      attachments: getEmailLogoAttachment(),
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 550px; margin: 0 auto; padding: 30px; background: #ffffff; border: 1px solid #e7e5e4; border-radius: 8px;">
          <div style="text-align: center; margin-bottom: 18px;">
            <img src="cid:knotiq_logo" alt="Knotiq Rugs" width="56" height="56" style="width: 56px; height: 56px; object-fit: contain; border-radius: 8px;" />
          </div>
          <h2 style="color: #16a34a; margin-top: 0; text-align: center;">✅ Hostinger SMTP Setup Successful!</h2>
          <p style="font-size: 15px; color: #1c1917; line-height: 1.6;">
            Bhai aapka Hostinger company email (<strong>${config.user}</strong>) successfully connect ho chuka hai!
          </p>
          <div style="background: #f5f5f4; padding: 14px 18px; border-radius: 6px; margin: 18px 0; font-size: 14px;">
            <p style="margin: 4px 0;"><strong>SMTP Server:</strong> ${config.host}</p>
            <p style="margin: 4px 0;"><strong>Port:</strong> ${config.port} (SSL Secure)</p>
            <p style="margin: 4px 0;"><strong>Sender:</strong> ${config.from}</p>
            <p style="margin: 4px 0;"><strong>Admin Receiver:</strong> ${config.adminEmail}</p>
          </div>
          <p style="font-size: 14px; color: #57534e;">
            Ab website par jitne bhi forms hain (Contact Form, Custom Rug Inquiry, Custom Size Request, Wholesale B2B Quote, Newsletter, aur OTP Verification) unki sabhi notifications aapke isi mail (<strong>${config.adminEmail}</strong>) par aayengi!
          </p>
        </div>
      `,
    });

    return {
      success: true,
      message: `Test email successfully sent to ${config.adminEmail}! (Message ID: ${info.messageId})`,
    };
  } catch (error: any) {
    console.error("Test email failed:", error);
    return {
      success: false,
      message: error?.message || "Failed to send test email.",
    };
  }
}
