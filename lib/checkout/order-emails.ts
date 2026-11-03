import { db } from "@/lib/db";
import { sendMail, getEmailLogoAttachment, getEmailLegalFooterHtml } from "@/lib/mail";

/**
 * Format currency amount for emails
 */
function formatEmailMoney(amount: any, currency: string = "INR") {
  const num = typeof amount === "number" ? amount : Number(amount?.toString ? amount.toString() : amount) || 0;
  const isZeroDecimal = ["JPY", "KRW"].includes(currency.toUpperCase());
  try {
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
      maximumFractionDigits: isZeroDecimal ? 0 : 2,
      minimumFractionDigits: isZeroDecimal ? 0 : 2,
    }).format(num);
  } catch {
    return `${currency.toUpperCase()} ${num.toFixed(2)}`;
  }
}

/**
 * Helper to fetch order with items and user
 */
async function getOrderForEmail(orderId: string): Promise<any> {
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: {
            select: {
              name: true,
              images: { select: { url: true }, take: 1 },
            },
          },
        },
      },
      user: {
        select: {
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
  return order as any;
}

/**
 * 1. Send Order Confirmation Email
 */
export async function sendOrderConfirmationEmail(orderId: string) {
  try {
    const order = await getOrderForEmail(orderId);
    if (!order) return { success: false, error: "Order not found" };

    const recipientEmail = order.email || order.user?.email;
    if (!recipientEmail) return { success: false, error: "Recipient email missing" };

    const customerName = order.user?.firstName
      ? `${order.user.firstName} ${order.user.lastName || ""}`.trim()
      : "Valued Patron";

    const currency = order.currency || "INR";
    const totalFormatted = formatEmailMoney(order.totalAmount, currency);
    const subtotalFormatted = formatEmailMoney(order.subtotal, currency);
    const shippingFormatted = Number(order.shippingTotal) === 0 ? "Complimentary" : formatEmailMoney(order.shippingTotal, currency);

    let shippingAddressStr = order.shippingAddress;
    try {
      if (order.shippingAddressJson && typeof order.shippingAddressJson === "object") {
        const addr: any = order.shippingAddressJson;
        shippingAddressStr = `${addr.name || ""}<br/>${addr.street || ""}<br/>${addr.city || ""}, ${addr.state || ""} ${addr.zipCode || ""}<br/>${addr.country || ""}`;
      }
    } catch {
      // Fallback to plain string
    }

    const itemsHtml = order.items
      .map(
        (item: any) => `
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #f5f5f4;">
            <p style="margin: 0; font-weight: 600; color: #1c1917; font-size: 14px;">${item.name}</p>
            ${item.size || item.color ? `<p style="margin: 4px 0 0; color: #78716c; font-size: 12px;">${[item.size, item.color].filter(Boolean).join(" • ")}</p>` : ""}
            <p style="margin: 2px 0 0; color: #a8a29e; font-size: 11px;">Qty: ${item.quantity}</p>
          </td>
          <td style="padding: 12px 0; border-bottom: 1px solid #f5f5f4; text-align: right; font-weight: 600; color: #1c1917; font-size: 14px; vertical-align: top;">
            ${formatEmailMoney(Number(item.price) * item.quantity, currency)}
          </td>
        </tr>
      `
      )
      .join("");

    const subject = `Order Confirmation #${order.orderNumber} — Knotiq Rugs Atelier`;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #fafaf9; color: #1c1917; margin: 0; padding: 32px 16px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e7e5e4; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.03);">
            <!-- Header -->
            <div style="background-color: #1c1917; padding: 28px 36px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-family: 'Georgia', serif; font-size: 22px; font-weight: normal; letter-spacing: 1.5px; text-transform: uppercase;">
                Knotiq Rugs
              </h1>
              <p style="margin: 6px 0 0; color: #a8a29e; font-size: 11px; letter-spacing: 1px; text-transform: uppercase;">
                Haute Loom Atelier • Bhadohi
              </p>
            </div>

            <!-- Content -->
            <div style="padding: 36px 36px 28px;">
              <h2 style="font-family: 'Georgia', serif; font-size: 20px; font-weight: normal; margin: 0 0 16px; color: #1c1917;">
                Thank you for your order, ${customerName}.
              </h2>
              <p style="font-size: 14px; line-height: 1.6; color: #57534e; margin: 0 0 24px;">
                Your order <strong>#${order.orderNumber}</strong> has been logged at our Bhadohi atelier. Our master craftsmen will begin careful inspection, rolling, and crating of your rug.
              </p>

              <!-- Order Summary Card -->
              <div style="background-color: #fafaf9; border: 1px solid #e7e5e4; border-radius: 6px; padding: 20px; margin-bottom: 24px;">
                <p style="margin: 0 0 12px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: #78716c;">
                  Order Details
                </p>
                <table style="width: 100%; border-collapse: collapse;">
                  ${itemsHtml}
                </table>

                <div style="margin-top: 16px; padding-top: 12px; border-top: 1px solid #e7e5e4; font-size: 13px;">
                  <div style="display: flex; justify-content: space-between; margin-bottom: 6px; color: #57534e;">
                    <span>Subtotal:</span>
                    <span>${subtotalFormatted}</span>
                  </div>
                  <div style="display: flex; justify-content: space-between; margin-bottom: 6px; color: #57534e;">
                    <span>Insured Transit Shipping:</span>
                    <span>${shippingFormatted}</span>
                  </div>
                  <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 15px; color: #1c1917; padding-top: 6px; border-top: 1px dashed #d6d3d1;">
                    <span>Total:</span>
                    <span>${totalFormatted}</span>
                  </div>
                </div>
              </div>

              <!-- Shipping Info -->
              <div style="margin-bottom: 24px; font-size: 13px; color: #57534e; line-height: 1.6;">
                <p style="margin: 0 0 4px; font-weight: 600; color: #1c1917; text-transform: uppercase; font-size: 11px; letter-spacing: 0.5px;">
                  Delivery Destination (${order.incoterm || "DAP"} Terms)
                </p>
                <p style="margin: 0;">${shippingAddressStr}</p>
              </div>

              <!-- Action button -->
              <div style="text-align: center; margin: 32px 0 16px;">
                <a href="https://www.knotiqrugs.com/orders/${order.id}" style="display: inline-block; background-color: #1c1917; color: #ffffff; text-decoration: none; padding: 14px 28px; border-radius: 4px; font-size: 13px; font-weight: 600; letter-spacing: 0.5px;">
                  Track Order & View Invoice
                </a>
              </div>
            </div>

            <!-- Footer -->
            ${getEmailLegalFooterHtml(recipientEmail)}
          </div>
        </body>
      </html>
    `;

    await sendMail({
      to: recipientEmail,
      subject,
      html,
    });

    // Audit Event
    await (db as any).orderEvent.create({
      data: {
        orderId: order.id,
        type: "EMAIL_SENT",
        actor: "SYSTEM",
        data: { emailType: "ORDER_CONFIRMATION", to: recipientEmail },
      },
    });

    return { success: true };
  } catch (err: any) {
    console.error("Error sending order confirmation email:", err);
    return { success: false, error: err.message };
  }
}

/**
 * 2. Send Payment Received Email
 */
export async function sendPaymentReceivedEmail(orderId: string) {
  try {
    const order = await getOrderForEmail(orderId);
    if (!order) return { success: false, error: "Order not found" };

    const recipientEmail = order.email || order.user?.email;
    if (!recipientEmail) return { success: false, error: "Recipient email missing" };

    const customerName = order.user?.firstName
      ? `${order.user.firstName} ${order.user.lastName || ""}`.trim()
      : "Valued Patron";

    const currency = order.currency || "INR";
    const totalFormatted = formatEmailMoney(order.totalAmount, currency);
    const subject = `Payment Confirmed: Order #${order.orderNumber} — Knotiq Rugs`;

    const html = `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #fafaf9; color: #1c1917; margin: 0; padding: 32px 16px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e7e5e4; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #1c1917; padding: 24px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-family: 'Georgia', serif; font-size: 20px; font-weight: normal; letter-spacing: 1px; text-transform: uppercase;">
                Knotiq Rugs Atelier
              </h1>
            </div>
            <div style="padding: 32px;">
              <div style="display: inline-block; background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 4px; padding: 6px 12px; margin-bottom: 16px;">
                <span style="color: #065f46; font-size: 12px; font-weight: 600;">✓ Payment Verified</span>
              </div>
              <h2 style="font-family: 'Georgia', serif; font-size: 18px; margin: 0 0 14px;">
                Dear ${customerName},
              </h2>
              <p style="font-size: 14px; line-height: 1.6; color: #57534e;">
                We have successfully confirmed receipt of <strong>${totalFormatted}</strong> for Order <strong>#${order.orderNumber}</strong> via <strong>${(order.paymentProvider || "Payment Gateway").toUpperCase()}</strong>.
              </p>
              <p style="font-size: 14px; line-height: 1.6; color: #57534e;">
                Your rug has now moved to fulfillment. We will prepare crating and dispatch your museum authenticity certificate along with courier tracking shortly.
              </p>

              <div style="margin: 28px 0; text-align: center;">
                <a href="https://www.knotiqrugs.com/api/orders/${order.id}/invoice" style="display: inline-block; background-color: #1c1917; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 4px; font-size: 13px; font-weight: 600;">
                  Download Official Tax Invoice
                </a>
              </div>
            </div>
            ${getEmailLegalFooterHtml(recipientEmail)}
          </div>
        </body>
      </html>
    `;

    await sendMail({ to: recipientEmail, subject, html });

    await (db as any).orderEvent.create({
      data: {
        orderId: order.id,
        type: "EMAIL_SENT",
        actor: "SYSTEM",
        data: { emailType: "PAYMENT_RECEIVED", to: recipientEmail },
      },
    });

    return { success: true };
  } catch (err: any) {
    console.error("Error sending payment received email:", err);
    return { success: false, error: err.message };
  }
}

/**
 * 3. Send Bank Wire Transfer Instructions Email
 */
export async function sendWireInstructionsEmail(orderId: string) {
  try {
    const order = await getOrderForEmail(orderId);
    if (!order) return { success: false, error: "Order not found" };

    const recipientEmail = order.email || order.user?.email;
    if (!recipientEmail) return { success: false, error: "Recipient email missing" };

    const customerName = order.user?.firstName
      ? `${order.user.firstName} ${order.user.lastName || ""}`.trim()
      : "Valued Patron";

    const currency = order.currency || "INR";
    const totalFormatted = formatEmailMoney(order.totalAmount, currency);
    const subject = `Proforma Wire Transfer Details: Order #${order.orderNumber} — Knotiq Rugs`;

    const html = `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #fafaf9; color: #1c1917; margin: 0; padding: 32px 16px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e7e5e4; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #1c1917; padding: 24px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-family: 'Georgia', serif; font-size: 20px; font-weight: normal; letter-spacing: 1px; text-transform: uppercase;">
                Knotiq Rugs Atelier
              </h1>
            </div>
            <div style="padding: 32px;">
              <h2 style="font-family: 'Georgia', serif; font-size: 18px; margin: 0 0 14px;">
                Dear ${customerName},
              </h2>
              <p style="font-size: 14px; line-height: 1.6; color: #57534e;">
                Your inventory for Order <strong>#${order.orderNumber}</strong> has been reserved. Please transfer <strong>${totalFormatted}</strong> to the Knotiq Rugs institutional account below to initiate dispatch.
              </p>

              <!-- Wire Details Card -->
              <div style="background-color: #fafaf9; border: 1px solid #e7e5e4; border-radius: 6px; padding: 20px; margin: 20px 0; font-size: 13px; line-height: 1.8;">
                <p style="margin: 0 0 10px; font-weight: 600; text-transform: uppercase; font-size: 11px; letter-spacing: 0.5px; color: #78716c;">
                  Beneficiary Account Details
                </p>
                <div><strong>Beneficiary:</strong> Knotiq Rugs</div>
                <div><strong>Bank Name:</strong> HDFC Bank Limited</div>
                <div><strong>Branch:</strong> Bhadohi Main Branch, Carpet City, UP, India</div>
                <div><strong>Account Number:</strong> 50200088924102</div>
                <div><strong>IFSC Code (India):</strong> HDFC0001942</div>
                <div><strong>SWIFT / BIC (International):</strong> HDFCINBB</div>
                <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e7e5e4; color: #b45309; font-weight: 600;">
                  Transfer Reference / Narration: Order #${order.orderNumber}
                </div>
              </div>

              <p style="font-size: 12px; color: #78716c; line-height: 1.6;">
                Once initiated, our concierge desk monitors RTGS, NEFT, and international SWIFT settlements daily. You may also reply to this email with your transfer acknowledgement slip.
              </p>
            </div>
            ${getEmailLegalFooterHtml(recipientEmail)}
          </div>
        </body>
      </html>
    `;

    await sendMail({ to: recipientEmail, subject, html });

    await (db as any).orderEvent.create({
      data: {
        orderId: order.id,
        type: "EMAIL_SENT",
        actor: "SYSTEM",
        data: { emailType: "WIRE_INSTRUCTIONS", to: recipientEmail },
      },
    });

    return { success: true };
  } catch (err: any) {
    console.error("Error sending wire instructions email:", err);
    return { success: false, error: err.message };
  }
}

/**
 * 4. Send Order Shipped Email
 */
export async function sendOrderShippedEmail(
  orderId: string,
  trackingInfo: { carrier: string; trackingNumber: string; trackingUrl?: string; etaDays?: number }
) {
  try {
    const order = await getOrderForEmail(orderId);
    if (!order) return { success: false, error: "Order not found" };

    const recipientEmail = order.email || order.user?.email;
    if (!recipientEmail) return { success: false, error: "Recipient email missing" };

    const customerName = order.user?.firstName
      ? `${order.user.firstName} ${order.user.lastName || ""}`.trim()
      : "Valued Patron";

    const subject = `Your Rug Has Dispatched! Order #${order.orderNumber} (${trackingInfo.carrier})`;

    const html = `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #fafaf9; color: #1c1917; margin: 0; padding: 32px 16px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e7e5e4; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #1c1917; padding: 24px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-family: 'Georgia', serif; font-size: 20px; font-weight: normal; letter-spacing: 1px; text-transform: uppercase;">
                Knotiq Rugs Atelier
              </h1>
            </div>
            <div style="padding: 32px;">
              <h2 style="font-family: 'Georgia', serif; font-size: 18px; margin: 0 0 14px;">
                Dear ${customerName},
              </h2>
              <p style="font-size: 14px; line-height: 1.6; color: #57534e;">
                Your order <strong>#${order.orderNumber}</strong> has completed quality certification and has been handed over to <strong>${trackingInfo.carrier}</strong>.
              </p>

              <!-- Tracking Info Box -->
              <div style="background-color: #fafaf9; border: 1px solid #e7e5e4; border-radius: 6px; padding: 20px; margin: 20px 0; font-size: 13px;">
                <div style="margin-bottom: 6px;"><strong>Courier Partner:</strong> ${trackingInfo.carrier}</div>
                <div style="margin-bottom: 6px;"><strong>Waybill / AWB Number:</strong> <span style="font-family: monospace; font-weight: bold;">${trackingInfo.trackingNumber}</span></div>
                ${trackingInfo.etaDays ? `<div><strong>Estimated Transit:</strong> ${trackingInfo.etaDays} business days</div>` : ""}
                <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #e7e5e4; font-size: 12px; color: #047857;">
                  📦 Secure atelier packaging with end-to-end carrier transit milestone tracking.
                </div>
              </div>

              ${
                trackingInfo.trackingUrl
                  ? `
                <div style="text-align: center; margin: 28px 0;">
                  <a href="${trackingInfo.trackingUrl}" style="display: inline-block; background-color: #1c1917; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 4px; font-size: 13px; font-weight: 600;">
                    Track Shipment Live
                  </a>
                </div>
              `
                  : ""
              }
            </div>
            ${getEmailLegalFooterHtml(recipientEmail)}
          </div>
        </body>
      </html>
    `;

    await sendMail({ to: recipientEmail, subject, html });

    await (db as any).orderEvent.create({
      data: {
        orderId: order.id,
        type: "EMAIL_SENT",
        actor: "SYSTEM",
        data: { emailType: "ORDER_SHIPPED", tracking: trackingInfo, to: recipientEmail },
      },
    });

    return { success: true };
  } catch (err: any) {
    console.error("Error sending order shipped email:", err);
    return { success: false, error: err.message };
  }
}

/**
 * 5. Send Refund Issued Email
 */
export async function sendRefundIssuedEmail(
  orderId: string,
  refundDetails: { amount: number; currency: string; reason?: string }
) {
  try {
    const order = await getOrderForEmail(orderId);
    if (!order) return { success: false, error: "Order not found" };

    const recipientEmail = order.email || order.user?.email;
    if (!recipientEmail) return { success: false, error: "Recipient email missing" };

    const customerName = order.user?.firstName
      ? `${order.user.firstName} ${order.user.lastName || ""}`.trim()
      : "Valued Patron";

    const refundFormatted = formatEmailMoney(refundDetails.amount, refundDetails.currency);
    const subject = `Refund Processed: Order #${order.orderNumber} — Knotiq Rugs`;

    const html = `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #fafaf9; color: #1c1917; margin: 0; padding: 32px 16px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e7e5e4; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #1c1917; padding: 24px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-family: 'Georgia', serif; font-size: 20px; font-weight: normal; letter-spacing: 1px; text-transform: uppercase;">
                Knotiq Rugs Atelier
              </h1>
            </div>
            <div style="padding: 32px;">
              <h2 style="font-family: 'Georgia', serif; font-size: 18px; margin: 0 0 14px;">
                Dear ${customerName},
              </h2>
              <p style="font-size: 14px; line-height: 1.6; color: #57534e;">
                A refund of <strong>${refundFormatted}</strong> has been issued for Order <strong>#${order.orderNumber}</strong>.
              </p>
              ${refundDetails.reason ? `<p style="font-size: 13px; color: #78716c;"><strong>Reason:</strong> ${refundDetails.reason}</p>` : ""}
              <p style="font-size: 13px; color: #78716c; line-height: 1.6;">
                The funds have been returned to your original payment method. Depending on your financial institution or card issuer, credit reflecting on your statement typically takes 3 to 7 business days.
              </p>
            </div>
            ${getEmailLegalFooterHtml(recipientEmail)}
          </div>
        </body>
      </html>
    `;

    await sendMail({ to: recipientEmail, subject, html });

    await (db as any).orderEvent.create({
      data: {
        orderId: order.id,
        type: "EMAIL_SENT",
        actor: "SYSTEM",
        data: { emailType: "REFUND_ISSUED", refund: refundDetails, to: recipientEmail },
      },
    });

    return { success: true };
  } catch (err: any) {
    console.error("Error sending refund email:", err);
    return { success: false, error: err.message };
  }
}

/**
 * 6. Send Order Cancelled Email
 */
export async function sendOrderCancelledEmail(orderId: string, reason?: string) {
  try {
    const order = await getOrderForEmail(orderId);
    if (!order) return { success: false, error: "Order not found" };

    const recipientEmail = order.email || order.user?.email;
    if (!recipientEmail) return { success: false, error: "Recipient email missing" };

    const customerName = order.user?.firstName
      ? `${order.user.firstName} ${order.user.lastName || ""}`.trim()
      : "Valued Patron";

    const subject = `Order Cancelled: #${order.orderNumber} — Knotiq Rugs`;

    const html = `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #fafaf9; color: #1c1917; margin: 0; padding: 32px 16px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e7e5e4; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #1c1917; padding: 24px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-family: 'Georgia', serif; font-size: 20px; font-weight: normal; letter-spacing: 1px; text-transform: uppercase;">
                Knotiq Rugs Atelier
              </h1>
            </div>
            <div style="padding: 32px;">
              <h2 style="font-family: 'Georgia', serif; font-size: 18px; margin: 0 0 14px;">
                Dear ${customerName},
              </h2>
              <p style="font-size: 14px; line-height: 1.6; color: #57534e;">
                This notification confirms that Order <strong>#${order.orderNumber}</strong> has been cancelled.
              </p>
              ${reason ? `<p style="font-size: 13px; color: #78716c;"><strong>Reason:</strong> ${reason}</p>` : ""}
              <p style="font-size: 13px; color: #78716c; line-height: 1.6;">
                Any inventory reserved for this order has been returned to our atelier catalog. If payment had already settled, your full refund will be processed promptly.
              </p>
            </div>
            ${getEmailLegalFooterHtml(recipientEmail)}
          </div>
        </body>
      </html>
    `;

    await sendMail({ to: recipientEmail, subject, html });

    await (db as any).orderEvent.create({
      data: {
        orderId: order.id,
        type: "EMAIL_SENT",
        actor: "SYSTEM",
        data: { emailType: "ORDER_CANCELLED", reason, to: recipientEmail },
      },
    });

    return { success: true };
  } catch (err: any) {
    console.error("Error sending order cancelled email:", err);
    return { success: false, error: err.message };
  }
}

/**
 * 6. Send Payment Failed / Retry Email
 */
export async function sendPaymentFailedEmail(orderId: string, errorMessage?: string) {
  try {
    const order = await getOrderForEmail(orderId);
    if (!order) return { success: false, error: "Order not found" };

    const recipientEmail = order.email || order.user?.email;
    if (!recipientEmail) return { success: false, error: "Recipient email missing" };

    const customerName = order.user?.firstName
      ? `${order.user.firstName} ${order.user.lastName || ""}`.trim()
      : "Valued Patron";

    const currency = order.currency || "INR";
    const totalFormatted = formatEmailMoney(order.totalAmount, currency);
    const subject = `Payment Incomplete: Order #${order.orderNumber} — Knotiq Rugs`;

    const html = `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #fafaf9; color: #1c1917; margin: 0; padding: 32px 16px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e7e5e4; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #1c1917; padding: 24px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-family: 'Georgia', serif; font-size: 20px; font-weight: normal; letter-spacing: 1px; text-transform: uppercase;">
                Knotiq Rugs Atelier
              </h1>
            </div>
            <div style="padding: 32px;">
              <h2 style="font-family: 'Georgia', serif; font-size: 18px; margin: 0 0 14px;">
                Dear ${customerName},
              </h2>
              <p style="font-size: 14px; line-height: 1.6; color: #57534e;">
                We were unable to complete the payment authorization for Order <strong>#${order.orderNumber}</strong> (${totalFormatted}).
              </p>
              ${errorMessage ? `<p style="font-size: 13px; color: #b91c1c; background: #fef2f2; padding: 10px 14px; border-radius: 6px; border: 1px solid #fee2e2;"><strong>Gateway Notice:</strong> ${errorMessage}</p>` : ""}
              <p style="font-size: 13px; color: #78716c; line-height: 1.6;">
                No funds were debited from your account. Your rug selection remains reserved for the next 24 hours while you complete your payment.
              </p>
              <div style="margin: 28px 0; text-align: center;">
                <a href="https://www.knotiqrugs.com/checkout?retryOrder=${order.id}" style="display: inline-block; background-color: #1c1917; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-size: 13px; font-weight: 600;">
                  Retry Payment Online
                </a>
              </div>
            </div>
            ${getEmailLegalFooterHtml(recipientEmail)}
          </div>
        </body>
      </html>
    `;

    await sendMail({ to: recipientEmail, subject, html });

    await (db as any).orderEvent.create({
      data: {
        orderId: order.id,
        type: "EMAIL_SENT",
        actor: "SYSTEM",
        data: { emailType: "PAYMENT_FAILED", errorMessage, to: recipientEmail },
      },
    });

    return { success: true };
  } catch (err: any) {
    console.error("Error sending payment failed email:", err);
    return { success: false, error: err.message };
  }
}

/**
 * 7. Send Wire Transfer Reminder Email
 */
export async function sendWireReminderEmail(orderId: string) {
  try {
    const order = await getOrderForEmail(orderId);
    if (!order) return { success: false, error: "Order not found" };

    const recipientEmail = order.email || order.user?.email;
    if (!recipientEmail) return { success: false, error: "Recipient email missing" };

    const customerName = order.user?.firstName
      ? `${order.user.firstName} ${order.user.lastName || ""}`.trim()
      : "Valued Patron";

    const currency = order.currency || "INR";
    const totalFormatted = formatEmailMoney(order.totalAmount, currency);
    const subject = `Reminder: Bank Wire Settlement for Order #${order.orderNumber} — Knotiq Rugs`;

    const html = `
      <!DOCTYPE html>
      <html>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #fafaf9; color: #1c1917; margin: 0; padding: 32px 16px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e7e5e4; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #1c1917; padding: 24px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-family: 'Georgia', serif; font-size: 20px; font-weight: normal; letter-spacing: 1px; text-transform: uppercase;">
                Knotiq Rugs Atelier
              </h1>
            </div>
            <div style="padding: 32px;">
              <h2 style="font-family: 'Georgia', serif; font-size: 18px; margin: 0 0 14px;">
                Dear ${customerName},
              </h2>
              <p style="font-size: 14px; line-height: 1.6; color: #57534e;">
                This is a gentle reminder regarding Order <strong>#${order.orderNumber}</strong> for <strong>${totalFormatted}</strong>.
              </p>
              <p style="font-size: 13px; color: #78716c; line-height: 1.6;">
                Your inventory hold is scheduled for 5 business days. Please remit funds to <strong>Knotiq Rugs</strong> using Order <strong>#${order.orderNumber}</strong> as reference.
              </p>
              <div style="margin: 24px 0; text-align: center;">
                <a href="https://www.knotiqrugs.com/api/orders/${order.id}/invoice" style="display: inline-block; background-color: #1c1917; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-size: 13px; font-weight: 600;">
                  Download Proforma Wire Invoice
                </a>
              </div>
            </div>
            ${getEmailLegalFooterHtml(recipientEmail)}
          </div>
        </body>
      </html>
    `;

    await sendMail({ to: recipientEmail, subject, html });

    await (db as any).orderEvent.create({
      data: {
        orderId: order.id,
        type: "EMAIL_SENT",
        actor: "SYSTEM",
        data: { emailType: "WIRE_REMINDER", to: recipientEmail },
      },
    });

    return { success: true };
  } catch (err: any) {
    console.error("Error sending wire reminder email:", err);
    return { success: false, error: err.message };
  }
}
