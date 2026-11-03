import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth-session";
import { COMPANY_FACTS } from "@/lib/company-facts";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: orderId } = await params;

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        payments: {
          orderBy: { createdAt: "desc" },
        },
        refunds: {
          orderBy: { createdAt: "desc" },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    if (!order) {
      return new NextResponse("Order not found", { status: 404 });
    }

    // Access control: User owns the order or Admin session
    const session = await getCurrentSession();
    const isAdmin = session?.role === "ADMIN";
    const isOwner = session?.userId && session.userId === order.userId;

    // For guest buyers, allow if they have an active session or cryptographically verified access token
    if (!isAdmin && !isOwner) {
      const emailQuery = req.nextUrl.searchParams.get("email");
      const tokenQuery = req.nextUrl.searchParams.get("token");

      const secret = process.env.SESSION_SECRET || "knotiq_invoice_secret_salt";
      const orderEmail = (order.email || order.user?.email || "").toLowerCase();
      const expectedToken = crypto
        .createHmac("sha256", secret)
        .update(`${order.id}:${orderEmail}`)
        .digest("hex")
        .slice(0, 32);

      const isValidToken = Boolean(tokenQuery && tokenQuery === expectedToken);
      const isValidEmailMatch = Boolean(emailQuery && emailQuery.trim().toLowerCase() === orderEmail);

      if (!isValidToken && !isValidEmailMatch) {
        return new NextResponse("Unauthorized access to invoice. Please log in or provide verified order token.", {
          status: 403,
        });
      }
    }

    // Fetch tax profile & settings for legal entity details
    const settings = await db.settings.findUnique({ where: { id: "settings" } });
    const taxProfile = await (db as any).taxProfile?.findUnique({ where: { id: "default_profile" } });

    const legalEntity =
      taxProfile?.legalEntityName ||
      (settings as any)?.legalEntityName ||
      COMPANY_FACTS.identity.legalName; // "Knotiq Rugs"
    const gstin =
      taxProfile?.gstin ||
      (settings as any)?.gstin ||
      COMPANY_FACTS.identity.exportRegistrations.gstin; // "09BSRPA4868E1ZE"
    const licenseNo =
      (settings as any)?.licenseNo ||
      COMPANY_FACTS.identity.exportRegistrations.licenseNo; // "58115"
    const lutNumber = taxProfile?.lutNumber || (settings as any)?.lutNumber || null;
    const iec = taxProfile?.iec || (settings as any)?.iec || null;
    const invoicePrefix = taxProfile?.invoicePrefix || (settings as any)?.invoicePrefix || "KR-";

    const isCreditNote =
      req.nextUrl.searchParams.get("type") === "credit-note" ||
      order.paymentStatus === "REFUNDED";

    const docTitle = isCreditNote ? "OFFICIAL CREDIT NOTE" : "TAX INVOICE / PROFORMA";
    const invoiceNumber = isCreditNote
      ? `CN-${order.orderNumber}`
      : `${invoicePrefix}${order.orderNumber}`;
    const invoiceDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const isDomestic = (order.incoterm || "").toUpperCase() === "DOMESTIC";
    const isExport = !isDomestic;
    const currency = order.currency || "INR";

    const isZeroDecimal = ["JPY", "KRW"].includes(currency.toUpperCase());
    const fmt = (amt: any) => {
      const num = Number(amt) || 0;
      try {
        return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
          style: "currency",
          currency: currency.toUpperCase(),
          maximumFractionDigits: isZeroDecimal ? 0 : 2,
          minimumFractionDigits: isZeroDecimal ? 0 : 2,
        }).format(num);
      } catch {
        return `${currency} ${num.toFixed(2)}`;
      }
    };

    // Parse addresses
    let shippingAddr: any = {};
    let billingAddr: any = {};
    try {
      if (order.shippingAddressJson && typeof order.shippingAddressJson === "object") {
        shippingAddr = order.shippingAddressJson;
      }
      if (order.billingAddressJson && typeof order.billingAddressJson === "object") {
        billingAddr = order.billingAddressJson;
      } else {
        billingAddr = shippingAddr;
      }
    } catch {
      // Fallback
    }

    const subtotalFormatted = fmt(order.subtotal);
    const discountFormatted = Number(order.discountTotal) > 0 ? fmt(order.discountTotal) : null;
    const shippingFormatted = Number(order.shippingTotal) === 0 ? "Complimentary (0.00)" : fmt(order.shippingTotal);
    const taxTotalFormatted = fmt(order.taxTotal);
    const totalFormatted = fmt(order.totalAmount);

    const isPaid = order.isPaid || order.paymentStatus === "PAID";
    const isProforma = !isPaid && order.paymentStatus === "PENDING";
    const invoiceTypeTitle = isProforma
      ? "PROFORMA COMMERCIAL INVOICE"
      : isExport
        ? "EXPORT COMMERCIAL TAX INVOICE"
        : "TAX INVOICE";

    const itemsRows = order.items
      .map((item, idx) => {
        const itemTotal = Number(item.price) * item.quantity;
        return `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; text-align: center; font-size: 11px;">${idx + 1}</td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; font-size: 12px;">
            <strong>${item.name}</strong>
            ${item.size || item.color ? `<br/><span style="color: #666; font-size: 11px;">${[item.size, item.color].filter(Boolean).join(" • ")}</span>` : ""}
            ${item.sku ? `<br/><span style="color: #888; font-size: 10px; font-family: monospace;">SKU: ${item.sku}</span>` : ""}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; text-align: center; font-size: 11px; font-family: monospace;">
            57011000
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; text-align: center; font-size: 12px; font-weight: 600;">
            ${item.quantity}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; text-align: right; font-size: 12px;">
            ${fmt(item.price)}
          </td>
          <td style="padding: 10px; border-bottom: 1px solid #e5e5e5; text-align: right; font-size: 12px; font-weight: bold;">
            ${fmt(itemTotal)}
          </td>
        </tr>
      `;
      })
      .join("");

    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <title>${invoiceTypeTitle} — ${invoiceNumber}</title>
          <style>
            @page {
              size: A4;
              margin: 15mm 15mm 15mm 15mm;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
              color: #1a1a1a;
              background-color: #ffffff;
              margin: 0;
              padding: 24px;
              line-height: 1.4;
              -webkit-print-color-adjust: exact;
            }
            .invoice-box {
              max-width: 800px;
              margin: 0 auto;
              background: #fff;
            }
            .header-table, .meta-table, .items-table, .summary-table {
              width: 100%;
              border-collapse: collapse;
            }
            .items-table th {
              background-color: #1c1917;
              color: #ffffff;
              padding: 9px 10px;
              font-size: 11px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .watermark {
              display: inline-block;
              border: 2px solid ${isPaid ? "#059669" : "#d97706"};
              color: ${isPaid ? "#059669" : "#d97706"};
              font-size: 12px;
              font-weight: 800;
              padding: 4px 12px;
              border-radius: 4px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            @media print {
              .no-print { display: none !important; }
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="invoice-box">
            <!-- Print / Download Action Bar -->
            <div class="no-print" style="margin-bottom: 24px; padding: 12px 16px; background-color: #f5f5f4; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; border: 1px solid #e7e5e4;">
              <div>
                <span style="font-size: 13px; font-weight: 600; color: #1c1917;">${invoiceTypeTitle}</span>
                <span style="font-size: 12px; color: #78716c; margin-left: 8px;">Order #${order.orderNumber}</span>
              </div>
              <div>
                <button onclick="window.print()" style="background-color: #1c1917; color: #ffffff; border: none; padding: 8px 16px; border-radius: 4px; font-size: 12px; font-weight: 600; cursor: pointer;">
                  🖨️ Print / Save as PDF
                </button>
              </div>
            </div>

            <!-- Header -->
            <table class="header-table" style="margin-bottom: 20px; border-bottom: 2px solid #1c1917; padding-bottom: 16px;">
              <tr>
                <td style="vertical-align: top; width: 60%;">
                  <h1 style="margin: 0; font-family: 'Georgia', serif; font-size: 24px; text-transform: uppercase; letter-spacing: 1.5px; color: #1c1917;">
                    ${legalEntity}
                  </h1>
                  <p style="margin: 4px 0 0; font-size: 12px; color: #57534e;">
                    Direct Atelier Handcrafted Rugs<br/>
                    ${COMPANY_FACTS.identity.workshopAddress.fullText}<br/>
                    Concierge Desk: ${COMPANY_FACTS.identity.supportPhone} • ${COMPANY_FACTS.identity.supportEmail}
                  </p>
                  <p style="margin: 6px 0 0; font-size: 11px; color: #78716c;">
                    <strong>GSTIN:</strong> ${gstin} | <strong>Export License:</strong> ${licenseNo} ${iec ? `| <strong>IEC:</strong> ${iec}` : ""} ${lutNumber ? `| <strong>LUT:</strong> ${lutNumber}` : ""}
                  </p>
                </td>
                <td style="vertical-align: top; text-align: right; width: 40%;">
                  <div class="watermark">${isPaid ? "PAID & CERTIFIED" : order.paymentStatus}</div>
                  <h2 style="margin: 10px 0 2px; font-size: 18px; color: #1c1917; text-transform: uppercase;">
                    ${invoiceTypeTitle}
                  </h2>
                  <p style="margin: 0; font-size: 12px; font-family: monospace; font-weight: bold;">
                    Invoice #: ${invoiceNumber}
                  </p>
                  <p style="margin: 2px 0 0; font-size: 11px; color: #57534e;">
                    Date: ${invoiceDate}
                  </p>
                </td>
              </tr>
            </table>

            <!-- Meta / Address Details -->
            <table class="meta-table" style="margin-bottom: 24px;">
              <tr>
                <td style="vertical-align: top; width: 50%; padding-right: 15px;">
                  <div style="background-color: #fafaf9; border: 1px solid #e7e5e4; border-radius: 4px; padding: 12px; font-size: 11px; line-height: 1.5;">
                    <p style="margin: 0 0 4px; font-weight: bold; text-transform: uppercase; color: #1c1917;">
                      Billed To:
                    </p>
                    <p style="margin: 0; font-weight: 600; color: #1c1917;">${billingAddr.name || order.user?.firstName || "Valued Patron"}</p>
                    <p style="margin: 0;">${billingAddr.street || ""}</p>
                    <p style="margin: 0;">${[billingAddr.city, billingAddr.state, billingAddr.zipCode].filter(Boolean).join(", ")}</p>
                    <p style="margin: 0;">${billingAddr.country || "India"}</p>
                    <p style="margin: 4px 0 0; color: #78716c;">Email: ${order.email || order.user?.email || "—"}</p>
                    ${billingAddr.phone ? `<p style="margin: 0; color: #78716c;">Phone: ${billingAddr.phone}</p>` : ""}
                  </div>
                </td>
                <td style="vertical-align: top; width: 50%; padding-left: 15px;">
                  <div style="background-color: #fafaf9; border: 1px solid #e7e5e4; border-radius: 4px; padding: 12px; font-size: 11px; line-height: 1.5;">
                    <p style="margin: 0 0 4px; font-weight: bold; text-transform: uppercase; color: #1c1917;">
                      Delivery Destination & Incoterms:
                    </p>
                    <p style="margin: 0; font-weight: 600; color: #1c1917;">${shippingAddr.name || "Customer"}</p>
                    <p style="margin: 0;">${shippingAddr.street || ""}</p>
                    <p style="margin: 0;">${[shippingAddr.city, shippingAddr.state, shippingAddr.zipCode].filter(Boolean).join(", ")}</p>
                    <p style="margin: 0; font-weight: 600;">${shippingAddr.country || "India"}</p>
                    <div style="margin-top: 6px; padding-top: 6px; border-top: 1px dashed #d6d3d1; font-weight: bold; color: #1c1917;">
                      Incoterm: ${order.incoterm || (isExport ? "DAP" : "DOMESTIC")}
                      <span style="font-weight: normal; color: #78716c; font-size: 10px;">
                        (${isExport ? "Delivered at Place - Excludes destination import duties" : "Domestic Supply"})
                      </span>
                    </div>
                  </div>
                </td>
              </tr>
            </table>

            <!-- Itemized Products Table -->
            <table class="items-table" style="margin-bottom: 20px;">
              <thead>
                <tr>
                  <th style="width: 5%;">#</th>
                  <th style="width: 45%; text-align: left;">Artisan Rug Description</th>
                  <th style="width: 15%; text-align: center;">HSN Code</th>
                  <th style="width: 8%; text-align: center;">Qty</th>
                  <th style="width: 13%; text-align: right;">Unit Price</th>
                  <th style="width: 14%; text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsRows}
              </tbody>
            </table>

            <!-- Summary Table -->
            <table class="summary-table" style="margin-bottom: 24px;">
              <tr>
                <td style="vertical-align: top; width: 55%; padding-right: 20px; font-size: 11px; color: #57534e;">
                  <div style="border: 1px solid #e7e5e4; border-radius: 4px; padding: 12px; background-color: #fafaf9;">
                    <p style="margin: 0 0 4px; font-weight: bold; text-transform: uppercase; color: #1c1917;">
                      Statutory Tax & Export Declaration:
                    </p>
                    ${
                      isExport
                        ? `<p style="margin: 0; font-size: 10px; line-height: 1.5;">
                            Supply meant for export ${lutNumber ? `under Letter of Undertaking (${lutNumber}) ` : ""}without payment of Integrated Tax (IGST) under Section 16 of the Integrated Goods and Services Tax Act, 2017.
                           </p>`
                        : `<p style="margin: 0; font-size: 10px; line-height: 1.5;">
                            Tax invoice issued under Section 31 of the CGST Act, 2017. All carpets certified handmade by Bhadohi master artisans.
                           </p>`
                    }
                    <div style="margin-top: 8px; padding-top: 6px; border-top: 1px solid #e7e5e4; font-size: 10px;">
                      <strong>Payment Method:</strong> ${(order.paymentProvider || "Online").toUpperCase()}
                      ${order.paymentId ? `<br/><strong>Txn Ref:</strong> <span style="font-family: monospace;">${order.paymentId}</span>` : ""}
                    </div>
                  </div>
                </td>
                <td style="vertical-align: top; width: 45%;">
                  <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                    <tr>
                      <td style="padding: 4px 0; color: #57534e;">Subtotal:</td>
                      <td style="padding: 4px 0; text-align: right; font-weight: 500;">${subtotalFormatted}</td>
                    </tr>
                    ${
                      discountFormatted
                        ? `<tr>
                            <td style="padding: 4px 0; color: #047857;">Coupon Discount (${order.couponCode || "PROMO"}):</td>
                            <td style="padding: 4px 0; text-align: right; color: #047857; font-weight: 500;">-${discountFormatted}</td>
                           </tr>`
                        : ""
                    }
                    <tr>
                      <td style="padding: 4px 0; color: #57534e;">Insured Freight (${order.incoterm || "DAP"}):</td>
                      <td style="padding: 4px 0; text-align: right; font-weight: 500;">${shippingFormatted}</td>
                    </tr>
                    <tr>
                      <td style="padding: 4px 0; color: #57534e;">Statutory Tax (${isExport ? "Zero-Rated LUT" : "GST"}):</td>
                      <td style="padding: 4px 0; text-align: right; font-weight: 500;">${taxTotalFormatted}</td>
                    </tr>
                    <tr style="border-top: 2px solid #1c1917; border-bottom: 2px solid #1c1917;">
                      <td style="padding: 8px 0; font-size: 14px; font-weight: bold; color: #1c1917;">Total Due:</td>
                      <td style="padding: 8px 0; text-align: right; font-size: 15px; font-weight: bold; color: #1c1917;">${totalFormatted}</td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>

            <!-- Signatures & Authentic Loom Guarantee -->
            <div style="margin-top: 36px; padding-top: 16px; border-top: 1px solid #e7e5e4; display: flex; justify-content: space-between; font-size: 11px; color: #78716c;">
              <div>
                <p style="margin: 0; font-weight: 600; color: #1c1917;">Individual Certificate of Authenticity</p>
                <p style="margin: 2px 0 0;">Handcrafted in Bhadohi, India on traditional pit looms.</p>
              </div>
              <div style="text-align: right;">
                <p style="margin: 0; font-weight: 600; color: #1c1917;">For ${legalEntity}</p>
                <p style="margin: 28px 0 0; border-top: 1px solid #a8a29e; display: inline-block; padding-top: 4px;">Authorized Signatory</p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    return new NextResponse(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
      },
    });
  } catch (err: any) {
    console.error("Error generating invoice:", err);
    return new NextResponse("Failed to generate invoice", { status: 500 });
  }
}
