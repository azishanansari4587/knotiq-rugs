import { db } from "@/lib/db";
import { sendMail, getEmailLegalFooterHtml } from "@/lib/mail";
import { SITE_URL } from "@/lib/seo";

function formatMoney(amount: number, currency: string = "USD") {
  try {
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
  }
}

/**
 * 1. Milestone Order Confirmed Email (Stage 1 Paid)
 */
export async function sendMilestonePlanConfirmedEmail(orderId: string) {
  try {
    const order = await (db as any).order.findUnique({
      where: { id: orderId },
      include: {
        paymentPlan: { include: { installments: { orderBy: { stage: "asc" } } } },
        items: true,
        user: true,
      },
    });

    if (!order || !order.paymentPlan) return { success: false, error: "Plan not found" };

    const recipient = order.email || order.user?.email;
    if (!recipient) return { success: false, error: "Recipient missing" };

    const greeting = order.user?.firstName ? `Dear ${order.user.firstName},` : "Dear Client,";
    const plan = order.paymentPlan;

    const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Milestone Plan Confirmed — Knotiq Rugs</title></head>
<body style="margin: 0; padding: 0; background-color: #FAF7F2; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1F1B16;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF7F2; padding: 32px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #FFFFFF; border-radius: 8px; border: 1px solid #E2D9CB; overflow: hidden;">
        <tr>
          <td style="padding: 28px 32px; background-color: #1B2A41; text-align: center;">
            <h1 style="margin: 0; font-family: Georgia, serif; font-size: 22px; color: #FFFFFF;">KNOTIQ RUGS</h1>
            <p style="margin: 6px 0 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #A88A4E;">Bespoke Staged Payment Confirmation</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 36px 32px;">
            <div style="background-color: #EBF5EE; border: 1px solid #C2E0C6; border-radius: 6px; padding: 12px 16px; margin-bottom: 24px; text-align: center;">
              <p style="margin: 0; font-size: 14px; font-weight: 600; color: #1E5A36;">Stage 1 Deposit Received • Order #${order.orderNumber}</p>
            </div>
            <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">${greeting}</p>
            <p style="font-size: 14px; line-height: 1.6; color: #5F574D; margin: 0 0 24px 0;">
              Thank you for commissioning your handcrafted rug with our 3-stage milestone plan. Your 50% deposit has been safely received, and loom preparation has begun at our Bhadohi atelier.
            </p>

            <h3 style="font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #1F1B16; margin: 0 0 12px 0;">Your Milestone Schedule</h3>
            <table width="100%" cellpadding="8" cellspacing="0" style="border: 1px solid #E2D9CB; border-radius: 6px; font-size: 13px; margin-bottom: 24px;">
              <tr style="background-color: #F2ECE2; border-bottom: 1px solid #E2D9CB;">
                <th align="left" style="color: #1F1B16;">Stage</th>
                <th align="left" style="color: #1F1B16;">When</th>
                <th align="right" style="color: #1F1B16;">Amount</th>
                <th align="center" style="color: #1F1B16;">Status</th>
              </tr>
              ${plan.installments.map((st: any) => `
                <tr style="border-bottom: 1px solid #E2D9CB;">
                  <td><strong>Stage ${st.stage} (${st.percent}%)</strong></td>
                  <td style="color: #5F574D;">${st.stage === 1 ? "Order Confirmed" : st.stage === 2 ? "Before Dispatch" : "After Delivery"}</td>
                  <td align="right" style="font-family: monospace;">${formatMoney(Number(st.amountDecimal), st.currency)}</td>
                  <td align="center"><span style="color: ${st.status === "PAID" ? "#1E5A36" : "#5F574D"}; font-weight: 600;">${st.status === "PAID" ? "PAID ✓" : "SCHEDULED"}</span></td>
                </tr>
              `).join("")}
            </table>

            <p style="font-size: 13px; color: #5F574D; line-height: 1.5;">
              <strong>What happens next?</strong> As soon as your rug finishes weaving, washing, and artisan inspection, we will email your Stage 2 payment link to release international dispatch.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding: 20px 32px; background-color: #FAF7F2; border-top: 1px solid #E2D9CB; text-align: center; font-size: 11px; color: #5F574D;">
            ${getEmailLegalFooterHtml()}
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

    return await sendMail({
      to: recipient,
      subject: `[Order #${order.orderNumber}] Milestone Plan Confirmed (50% Deposit Received) — Knotiq Rugs`,
      html,
    });
  } catch (err) {
    console.error("[Milestone Email] Failed to send plan confirmed email:", err);
    return { success: false, error: err };
  }
}

/**
 * 2. Stage 2 Due Email (Rug Ready for Dispatch)
 */
export async function sendMilestoneStage2DueEmail(orderId: string, token: string) {
  try {
    const order = await (db as any).order.findUnique({
      where: { id: orderId },
      include: {
        paymentPlan: { include: { installments: true } },
        items: true,
        user: true,
      },
    });

    if (!order || !order.paymentPlan) return { success: false, error: "Plan not found" };

    const recipient = order.email || order.user?.email;
    if (!recipient) return { success: false, error: "Recipient missing" };

    const stage2 = order.paymentPlan.installments.find((i: any) => i.stage === 2);
    if (!stage2) return { success: false, error: "Stage 2 missing" };

    const paymentUrl = `${SITE_URL}/checkout/milestone/${token}`;
    const greeting = order.user?.firstName ? `Dear ${order.user.firstName},` : "Dear Client,";

    const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Stage 2 Payment Due — Knotiq Rugs</title></head>
<body style="margin: 0; padding: 0; background-color: #FAF7F2; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1F1B16;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF7F2; padding: 32px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #FFFFFF; border-radius: 8px; border: 1px solid #E2D9CB; overflow: hidden;">
        <tr>
          <td style="padding: 28px 32px; background-color: #1B2A41; text-align: center;">
            <h1 style="margin: 0; font-family: Georgia, serif; font-size: 22px; color: #FFFFFF;">KNOTIQ RUGS</h1>
            <p style="margin: 6px 0 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #A88A4E;">Your Rug is Ready for Dispatch</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 36px 32px;">
            <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">${greeting}</p>
            <p style="font-size: 14px; line-height: 1.6; color: #5F574D; margin: 0 0 20px 0;">
              Exciting news! Artisan crafting, washing, and quality inspection for your order <strong>#${order.orderNumber}</strong> are now complete. Your rug is packaged and ready at our Bhadohi atelier.
            </p>
            <p style="font-size: 14px; line-height: 1.6; color: #5F574D; margin: 0 0 24px 0;">
              Please complete your <strong>Stage 2 (40%) milestone payment of ${formatMoney(Number(stage2.amountDecimal), stage2.currency)}</strong> to release your shipment and generate your courier tracking number.
            </p>

            <table width="100%" cellpadding="0" cellspacing="0" style="margin: 28px 0;">
              <tr>
                <td align="center">
                  <a href="${paymentUrl}" target="_blank" style="display: inline-block; background-color: #1B2A41; color: #FFFFFF; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: 600; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">
                    Pay Stage 2 (${formatMoney(Number(stage2.amountDecimal), stage2.currency)}) &rarr;
                  </a>
                </td>
              </tr>
            </table>

            <p style="font-size: 12px; color: #5F574D; line-height: 1.5; margin: 20px 0 0 0;">
              This secure payment link is valid for 14 days. If the button does not work, copy and paste this URL into your browser:
              <br><span style="font-family: monospace; word-break: break-all; color: #1B2A41;">${paymentUrl}</span>
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding: 20px 32px; background-color: #FAF7F2; border-top: 1px solid #E2D9CB; text-align: center; font-size: 11px; color: #5F574D;">
            ${getEmailLegalFooterHtml()}
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

    return await sendMail({
      to: recipient,
      subject: `[Order #${order.orderNumber}] Your Rug is Ready for Dispatch — Stage 2 Payment Required`,
      html,
    });
  } catch (err) {
    console.error("[Milestone Email] Failed to send Stage 2 due email:", err);
    return { success: false, error: err };
  }
}

/**
 * 3. Stage 3 Due Email (Delivered & Final Balance)
 */
export async function sendMilestoneStage3DueEmail(orderId: string, token: string) {
  try {
    const order = await (db as any).order.findUnique({
      where: { id: orderId },
      include: {
        paymentPlan: { include: { installments: true } },
        items: true,
        user: true,
      },
    });

    if (!order || !order.paymentPlan) return { success: false, error: "Plan not found" };

    const recipient = order.email || order.user?.email;
    if (!recipient) return { success: false, error: "Recipient missing" };

    const stage3 = order.paymentPlan.installments.find((i: any) => i.stage === 3);
    if (!stage3) return { success: false, error: "Stage 3 missing" };

    const paymentUrl = `${SITE_URL}/checkout/milestone/${token}`;
    const greeting = order.user?.firstName ? `Dear ${order.user.firstName},` : "Dear Client,";

    const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Final Milestone — Knotiq Rugs</title></head>
<body style="margin: 0; padding: 0; background-color: #FAF7F2; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1F1B16;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF7F2; padding: 32px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: #FFFFFF; border-radius: 8px; border: 1px solid #E2D9CB; overflow: hidden;">
        <tr>
          <td style="padding: 28px 32px; background-color: #1B2A41; text-align: center;">
            <h1 style="margin: 0; font-family: Georgia, serif; font-size: 22px; color: #FFFFFF;">KNOTIQ RUGS</h1>
            <p style="margin: 6px 0 0 0; font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #A88A4E;">Your Handcrafted Rug Has Arrived</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 36px 32px;">
            <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px 0;">${greeting}</p>
            <p style="font-size: 14px; line-height: 1.6; color: #5F574D; margin: 0 0 20px 0;">
              Our courier records indicate that order <strong>#${order.orderNumber}</strong> has been successfully delivered to your space. We hope you are delighted with the texture, weight, and artisan finish of your rug.
            </p>
            <p style="font-size: 14px; line-height: 1.6; color: #5F574D; margin: 0 0 24px 0;">
              Once you have unrolled and inspected your rug, please complete the remaining <strong>Stage 3 (10%) balance of ${formatMoney(Number(stage3.amountDecimal), stage3.currency)}</strong>.
            </p>

            <table width="100%" cellpadding="0" cellspacing="0" style="margin: 28px 0;">
              <tr>
                <td align="center">
                  <a href="${paymentUrl}" target="_blank" style="display: inline-block; background-color: #1B2A41; color: #FFFFFF; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: 600; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px;">
                    Confirm Satisfaction &amp; Settle Final 10% &rarr;
                  </a>
                </td>
              </tr>
            </table>

            <p style="font-size: 12px; color: #5F574D; line-height: 1.5; margin: 20px 0 0 0;">
              <em>Notice an issue with your rug?</em> If you require any support, adjustment, or need to initiate our 14-day return process, please reply directly to this email or contact <a href="mailto:info@knotiqrugs.com" style="color: #1B2A41;">info@knotiqrugs.com</a>. Your final milestone will be placed on hold while our concierge assists you.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding: 20px 32px; background-color: #FAF7F2; border-top: 1px solid #E2D9CB; text-align: center; font-size: 11px; color: #5F574D;">
            ${getEmailLegalFooterHtml()}
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

    return await sendMail({
      to: recipient,
      subject: `[Order #${order.orderNumber}] Your Rug Has Arrived — Confirm Satisfaction & Settle Final Milestone`,
      html,
    });
  } catch (err) {
    console.error("[Milestone Email] Failed to send Stage 3 due email:", err);
    return { success: false, error: err };
  }
}

