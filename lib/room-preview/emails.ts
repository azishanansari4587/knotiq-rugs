import { sendMail, getEmailLogoAttachment, getEmailLegalFooterHtml } from "@/lib/mail";
import { buildRoomPreviewWhatsAppUrl, getOfficialWhatsAppDigits } from "./constants";
import { SITE_URL } from "@/lib/seo";

interface PreviewEmailData {
  publicId: string;
  customerEmail: string;
  customerName?: string | null;
  productName: string;
  selectedSize?: string | null;
  accessToken: string;
  productSlug?: string | null;
}

/**
 * 1. Payment Confirmed -> Send Photo on WhatsApp
 */
export async function sendRoomPreviewPaymentConfirmedEmail(data: PreviewEmailData) {
  try {
    const whatsappUrl = buildRoomPreviewWhatsAppUrl({
      publicId: data.publicId,
      productName: data.productName,
      selectedSize: data.selectedSize,
    });
    const officialDigits = getOfficialWhatsAppDigits();
    const formattedPhone = "+971 544829117";
    const statusUrl = `${SITE_URL}/room-preview/${data.publicId}?token=${data.accessToken}`;

    const greeting = data.customerName?.trim() ? `Dear ${data.customerName.trim()},` : "Dear Client,";

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Payment Confirmed — Send Your Room Photo</title>
</head>
<body style="margin: 0; padding: 0; background-color: #faf8f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1c1917;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #faf8f5; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; border: 1px solid #e7e5e4; overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="padding: 28px 32px; background-color: #1B2A41; text-align: center;">
              <h1 style="margin: 0; font-family: Georgia, serif; font-size: 22px; color: #ffffff; letter-spacing: 0.5px;">KNOTIQ RUGS</h1>
              <p style="margin: 6px 0 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #A88A4E;">Room Visualisation Service</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 36px 32px;">
              <div style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 12px 16px; margin-bottom: 24px; text-align: center;">
                <p style="margin: 0; font-size: 14px; font-weight: 600; color: #065f46;">Payment Confirmed ($2.00) • Request ID: ${data.publicId}</p>
              </div>

              <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">${greeting}</p>
              <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px 0;">
                Thank you for requesting a room visualisation preview for <strong>${data.productName}</strong>${data.selectedSize ? ` (Size: ${data.selectedSize})` : ""}.
              </p>

              <!-- Step Banner -->
              <div style="background-color: #F2ECE2; border-radius: 8px; padding: 20px; margin: 24px 0; border: 1px solid #E2D9CB;">
                <h3 style="margin: 0 0 8px 0; font-size: 16px; color: #1F1B16;">Next Step: Send Your Room Photo on WhatsApp</h3>
                <p style="margin: 0 0 16px 0; font-size: 13px; color: #5F574D; line-height: 1.5;">
                  Click the button below to open a pre-filled WhatsApp chat with our interior team. Simply attach a clear photo of your room.
                </p>
                
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center">
                      <a href="${whatsappUrl}" target="_blank" style="display: inline-block; background-color: #25D366; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                        📲 Send Room Photo on WhatsApp
                      </a>
                    </td>
                  </tr>
                </table>

                <div style="margin-top: 16px; padding-top: 14px; border-top: 1px dashed #C4B9A7; font-size: 12px; color: #5F574D;">
                  <strong>Manual Option:</strong> Save <strong>${formattedPhone}</strong> to your WhatsApp contacts and message with your Request ID: <strong>${data.publicId}</strong>.
                </div>
              </div>

              <!-- SLA Note -->
              <p style="font-size: 13px; color: #5F574D; line-height: 1.5; margin: 16px 0 0 0;">
                ⏱ <strong>Turnaround Time:</strong> Our interior team begins preparing your room preview immediately once your photo is received on WhatsApp (delivered within 1 hour during studio hours: 9:00 AM – 12:00 AM GST).
              </p>

              <p style="font-size: 13px; color: #5F574D; line-height: 1.5; margin: 16px 0 0 0;">
                You can also check your live request status anytime:
                <br>
                <a href="${statusUrl}" style="color: #1B2A41; text-decoration: underline;">View Live Room Preview Status &rarr;</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 32px; background-color: #faf8f5; border-top: 1px solid #e7e5e4; text-align: center; font-size: 12px; color: #a8a29e;">
              ${getEmailLegalFooterHtml()}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    return await sendMail({
      to: data.customerEmail,
      subject: `[${data.publicId}] Send Your Room Photo on WhatsApp — Knotiq Rugs`,
      html,
    });
  } catch (err) {
    console.error("[RoomPreview Email] Failed to send payment confirmation email:", err);
    return { success: false, error: err };
  }
}

/**
 * 2. Preview Delivered Email
 */
export async function sendRoomPreviewDeliveredEmail(data: PreviewEmailData) {
  try {
    const productUrl = data.productSlug
      ? `${SITE_URL}/product/${data.productSlug}`
      : `${SITE_URL}/rugs`;
    const greeting = data.customerName?.trim() ? `Dear ${data.customerName.trim()},` : "Dear Client,";

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Your Room Preview Has Arrived</title>
</head>
<body style="margin: 0; padding: 0; background-color: #faf8f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1c1917;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #faf8f5; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; border: 1px solid #e7e5e4; overflow: hidden;">
          <tr>
            <td style="padding: 28px 32px; background-color: #1B2A41; text-align: center;">
              <h1 style="margin: 0; font-family: Georgia, serif; font-size: 22px; color: #ffffff;">KNOTIQ RUGS</h1>
              <p style="margin: 6px 0 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #A88A4E;">Room Preview Service</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 36px 32px;">
              <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px 16px; margin-bottom: 24px; text-align: center;">
                <p style="margin: 0; font-size: 14px; font-weight: 600; color: #15803d;">Your Room Preview Was Sent on WhatsApp!</p>
              </div>

              <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">${greeting}</p>
              <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px 0;">
                Our interior team has finished visualizing <strong>${data.productName}</strong> in your room. We have delivered the preview photograph directly to your WhatsApp chat!
              </p>

              <div style="background-color: #F2ECE2; border: 1px solid #E2D9CB; border-radius: 8px; padding: 14px; margin: 20px 0; font-size: 12px; color: #5F574D;">
                <em>Note: Illustrative visualisation. Actual colour, pile and scale may vary slightly depending on room lighting.</em>
              </div>

              <table width="100%" cellpadding="0" cellspacing="0" style="margin: 28px 0;">
                <tr>
                  <td align="center">
                    <a href="${productUrl}" target="_blank" style="display: inline-block; background-color: #1B2A41; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                      🛒 View Rug &amp; Add to Cart
                    </a>
                  </td>
                </tr>
              </table>

              <p style="font-size: 13px; color: #57534e; line-height: 1.5; margin: 16px 0 0 0;">
                Need any adjustments, custom color tweaks, or want to visualize another rug? Reply directly in our WhatsApp chat and our designers will assist you right away.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 24px 32px; background-color: #faf8f5; border-top: 1px solid #e7e5e4; text-align: center; font-size: 12px; color: #a8a29e;">
              ${getEmailLegalFooterHtml()}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    return await sendMail({
      to: data.customerEmail,
      subject: `[${data.publicId}] Your Room Preview Was Sent on WhatsApp! — Knotiq Rugs`,
      html,
    });
  } catch (err) {
    console.error("[RoomPreview Email] Failed to send preview delivered email:", err);
    return { success: false, error: err };
  }
}

/**
 * 3. 24-Hour Reminder Email if Photo Not Yet Received
 */
export async function sendRoomPreviewReminderEmail(data: PreviewEmailData) {
  try {
    const whatsappUrl = buildRoomPreviewWhatsAppUrl({
      publicId: data.publicId,
      productName: data.productName,
      selectedSize: data.selectedSize,
    });
    const greeting = data.customerName?.trim() ? `Dear ${data.customerName.trim()},` : "Dear Client,";

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Reminder: Send Your Room Photo for ${data.productName}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #faf8f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1c1917;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #faf8f5; padding: 32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; border: 1px solid #e7e5e4; overflow: hidden;">
          <tr>
            <td style="padding: 24px 32px; background-color: #1B2A41; text-align: center;">
              <h1 style="margin: 0; font-family: Georgia, serif; font-size: 20px; color: #ffffff;">KNOTIQ RUGS</h1>
              <p style="margin: 4px 0 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #A88A4E;">Room Preview Reminder</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 32px;">
              <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">${greeting}</p>
              <p style="font-size: 14px; line-height: 1.6; color: #1F1B16; margin: 0 0 20px 0;">
                This is a friendly reminder regarding your Room Preview order for <strong>${data.productName}</strong> (Request ID: <strong>${data.publicId}</strong>).
              </p>
              <p style="font-size: 14px; line-height: 1.6; color: #5F574D; margin: 0 0 24px 0;">
                Our interior team is ready to prepare your room preview as soon as you send your room photo on WhatsApp.
              </p>

              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <a href="${whatsappUrl}" target="_blank" style="display: inline-block; background-color: #25D366; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                      📲 Send Room Photo on WhatsApp Now
                    </a>
                  </td>
                </tr>
              </table>

              <p style="font-size: 12px; color: #78716c; line-height: 1.5; margin: 24px 0 0 0;">
                If you have already sent your photo under a different number, our team will match it shortly.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 32px; background-color: #faf8f5; border-top: 1px solid #e7e5e4; text-align: center; font-size: 12px; color: #a8a29e;">
              ${getEmailLegalFooterHtml()}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    return await sendMail({
      to: data.customerEmail,
      subject: `[${data.publicId}] Friendly Reminder: Send Your Room Photo — Knotiq Rugs`,
      html,
    });
  } catch (err) {
    console.error("[RoomPreview Email] Failed to send reminder email:", err);
    return { success: false, error: err };
  }
}

