/**
 * Knotiq Rugs — Master Commercial Quotation Document Renderer
 *
 * Generates editorial, high-end A4 vector-ready HTML suitable for:
 * 1. Live 2-Pane Admin Preview
 * 2. Public Buyer Portal (/q/[token])
 * 3. Serverless PDF/Print Generation (/api/q/[token]/pdf)
 */

import type { PublicQuoteView } from "./types";
import { COMPANY_FACTS } from "../company-facts";

export function renderQuotationDocumentHtml(
  quote: PublicQuoteView,
  options?: {
    forPrint?: boolean;
    includeAcceptButton?: boolean;
    acceptUrl?: string;
    autoPrint?: boolean;
    autoDownload?: boolean;
  }
): string {
  const isPrint = Boolean(options?.forPrint);
  const includeAccept = Boolean(options?.includeAcceptButton);

  const legalEntity = COMPANY_FACTS.identity.legalName; // "Knotiq Rugs"
  const workshopAddress = COMPANY_FACTS.identity.workshopAddress.fullText;
  const supportPhone = COMPANY_FACTS.identity.supportPhone;
  const supportEmail = COMPANY_FACTS.identity.supportEmail;
  const gstin = COMPANY_FACTS.identity.exportRegistrations.gstin;
  const licenseNo = COMPANY_FACTS.identity.exportRegistrations.licenseNo;

  const issueDateFormatted = new Date(quote.issueDate).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const validUntilFormatted = new Date(quote.validUntil).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const formatMoney = (val: number) => {
    return `${quote.currency} ${val.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const buyerAddress = quote.shippingAddress;
  const buyerAddressLines = [
    buyerAddress?.street,
    [buyerAddress?.city, buyerAddress?.state, buyerAddress?.postalCode]
      .filter(Boolean)
      .join(", "),
    buyerAddress?.country || quote.buyerCountry,
  ].filter(Boolean);

  const customItemsWithImages = quote.items.filter(
    (item) => Boolean(item.imageUrl)
  );

  const itemsHtml = quote.items
    .map((item, idx) => {
      const lineNo = idx + 1;
      const customBadge = item.isCustom
        ? `<span style="display:inline-block; font-size:9px; font-weight:700; letter-spacing:0.8px; text-transform:uppercase; background:#B5573A; color:#FFFFFF; padding:2px 6px; border-radius:3px; margin-left:6px;">Custom Loom</span>`
        : "";

      const refBadge = (item.isCustom && item.imageUrl)
        ? `<div style="font-size: 8.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #A88A4E; background: #FAF7F2; border: 1px solid #E2D9CB; padding: 1px 5px; border-radius: 3px; margin-top: 3px; display: inline-block;">📷 Buyer Reference Attached</div>`
        : "";

      const imageHtml = item.imageUrl
        ? `<div style="text-align: center;"><img src="${item.imageUrl}" alt="${item.productName}" crossorigin="anonymous" style="width:64px; height:64px; object-fit:cover; border-radius:4px; border:1px solid #E2D9CB; display:block; margin:0 auto;" />${item.isCustom ? `<span style="font-size:7.5px; font-weight:700; color:#A88A4E; text-transform:uppercase; display:block; margin-top:2px;">Design Ref</span>` : ""}</div>`
        : `<div style="width:64px; height:64px; background:#F2ECE2; border:1px solid #E2D9CB; border-radius:4px; display:flex; align-items:center; justify-content:center; font-size:10px; color:#A88A4E; font-weight:600; margin:0 auto;">RUG</div>`;

      const customSpecs = ((item as any).customSpecs || {}) as any;
      const areaUnit = (item as any).areaUnit || customSpecs.areaUnit || "SQ_FT";
      const areaUnitLabel = areaUnit === "SQ_M" ? "m²" : "sq ft";
      const unitAreaRate = (item as any).unitAreaRate ?? customSpecs.unitAreaRate;
      const areaValue = (item as any).areaValue ?? customSpecs.areaValue;
      const approxWeight = (item as any).approxWeight || customSpecs.approxWeight;
      const pileHeight = (item as any).pileHeight;

      const rateDisplay = unitAreaRate
        ? `${quote.currency} ${Number(unitAreaRate).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / ${areaUnitLabel}`
        : null;

      const specDetails = [
        item.craft ? `Craft: ${item.craft}` : null,
        item.quality ? `Quality: ${item.quality}` : null,
        item.material ? `Material: ${item.material}` : null,
        item.origin ? `Origin: ${item.origin}` : "Origin: Bhadohi, India",
      ]
        .filter(Boolean)
        .join(" • ");

      return `
        <tr style="border-bottom: 1px solid #E2D9CB; page-break-inside: avoid;">
          <td style="padding: 12px 8px; vertical-align: top; font-size: 11px; color: #5F574D; font-weight: 500; text-align: center; width: 28px;">
            ${lineNo}
          </td>
          <td style="padding: 12px 8px; vertical-align: top; width: 72px;">
            ${imageHtml}
          </td>
          <td style="padding: 12px 10px; vertical-align: top;">
            <div style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 15px; font-weight: 600; color: #1F1B16; line-height: 1.3;">
              ${item.productName} ${customBadge}
            </div>
            ${refBadge}
            ${
              specDetails
                ? `<div style="font-size: 10px; color: #5F574D; margin-top: 3px; line-height: 1.4;">${specDetails}</div>`
                : ""
            }
            <div style="font-size: 11px; color: #1F1B16; margin-top: 4px; line-height: 1.45;">
              <strong>Dimensions:</strong> ${item.size} ${item.color ? `&bull; <strong>Colour:</strong> ${item.color}` : ""}
              ${
                rateDisplay
                  ? `<br /><span style="color:#A88A4E; font-weight:600;">Pricing Basis:</span> ${areaValue ? `${areaValue} ${areaUnitLabel} @ ` : ""}<strong>${rateDisplay}</strong>`
                  : ""
              }
              ${
                (pileHeight || approxWeight)
                  ? `<br />${pileHeight ? `<strong>Pile Height:</strong> ${pileHeight}` : ""}${pileHeight && approxWeight ? ` &bull; ` : ""}${approxWeight ? `<strong>Approx. Weight:</strong> ${approxWeight}` : ""}`
                  : ""
              }
            </div>
            ${
              item.description
                ? `<div style="font-size: 10px; color: #5F574D; margin-top: 3px; font-style: italic;">${item.description}</div>`
                : ""
            }
            ${
              item.leadTimeWeeks
                ? `<div style="font-size: 10px; color: #A88A4E; margin-top: 3px; font-weight: 500;">Est. Crafting: ${item.leadTimeWeeks}</div>`
                : ""
            }
          </td>
          <td style="padding: 12px 8px; vertical-align: top; text-align: center; font-size: 12px; color: #1F1B16; font-weight: 600; width: 45px;">
            ${item.quantity}
          </td>
          <td style="padding: 12px 8px; vertical-align: top; text-align: right; font-size: 12px; color: #1F1B16; width: 95px;">
            ${formatMoney(item.unitPrice)}
            ${
              item.lineDiscount > 0
                ? `<div style="font-size: 9px; color: #B5573A;">-${formatMoney(item.lineDiscount)} disc</div>`
                : ""
            }
          </td>
          <td style="padding: 12px 8px; vertical-align: top; text-align: right; font-size: 12px; font-weight: 700; color: #1B2A41; width: 100px;">
            ${formatMoney(item.lineTotal)}
          </td>
        </tr>
      `;
    })
    .join("");

  const bankSnapshot = quote.bankDetailsSnapshot;
  const hasBankDetails = Boolean(
    bankSnapshot?.beneficiaryName && bankSnapshot?.accountNumber
  );

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Quotation ${quote.quoteNumber} — Knotiq Rugs</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 14mm 14mm 14mm;
    }
    *, *::before, *::after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #1F1B16;
      background-color: ${isPrint ? "#FFFFFF" : "#F4EFEA"};
      font-size: 12px;
      line-height: 1.5;
    }
    .action-bar-wrap {
      position: sticky;
      top: 0;
      z-index: 9999;
      background: #1B2A41;
      color: #FFFFFF;
      padding: 12px 24px;
      box-shadow: 0 4px 18px rgba(0,0,0,0.22);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .action-bar-left {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .action-badge {
      background: #A88A4E;
      color: #FFFFFF;
      font-size: 10.5px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 4px;
      letter-spacing: 0.6px;
      text-transform: uppercase;
    }
    .action-quote-num {
      font-size: 13.5px;
      font-weight: 700;
      letter-spacing: 0.5px;
      font-family: monospace;
      color: #FFFFFF;
    }
    .action-buyer {
      font-size: 12px;
      color: #E2D9CB;
    }
    .action-bar-right {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .btn-action {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 15px;
      font-size: 12px;
      font-weight: 600;
      border-radius: 5px;
      cursor: pointer;
      border: none;
      transition: all 0.15s ease;
      text-decoration: none;
      user-select: none;
    }
    .btn-download-primary {
      background: #A88A4E;
      color: #FFFFFF;
      box-shadow: 0 2px 8px rgba(168,138,78,0.35);
    }
    .btn-download-primary:hover {
      background: #93743C;
    }
    .btn-print-secondary {
      background: rgba(255,255,255,0.12);
      color: #FFFFFF;
      border: 1px solid rgba(255,255,255,0.3);
    }
    .btn-print-secondary:hover {
      background: rgba(255,255,255,0.22);
    }
    .action-banner-tip {
      background: #FAF7F2;
      border-bottom: 1px solid #E2D9CB;
      padding: 9px 24px;
      font-size: 11px;
      color: #5F574D;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    .doc-container {
      max-width: 820px;
      margin: ${isPrint ? "0 auto" : "24px auto 48px auto"};
      background: #FFFFFF;
      padding: ${isPrint ? "0" : "36px 42px"};
      border: ${isPrint ? "none" : "1px solid #E2D9CB"};
      border-radius: ${isPrint ? "0" : "8px"};
      box-shadow: ${isPrint ? "none" : "0 4px 20px rgba(0,0,0,0.06)"};
    }
    .brand-heading {
      font-family: 'Cormorant Garamond', Georgia, serif;
      letter-spacing: 0.15em;
    }
    @media print {
      body {
        background: #FFFFFF !important;
      }
      .no-print {
        display: none !important;
      }
      .doc-container {
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
        margin: 0 !important;
        max-width: 100% !important;
      }
      thead {
        display: table-header-group;
      }
      tr {
        page-break-inside: avoid;
      }
    }
  </style>
</head>
<body>
  ${
    !isPrint
      ? `
  <!-- Top Action Toolbar -->
  <div class="action-bar-wrap no-print">
    <div class="action-bar-left">
      <span class="action-badge">KNOTIQ RUGS</span>
      <span class="action-quote-num">${quote.quoteNumber}${quote.version > 1 ? ` (Rev ${quote.version})` : ""}</span>
      <span class="action-buyer">&bull; ${quote.buyerName}${quote.buyerCompany ? ` (${quote.buyerCompany})` : ""}</span>
    </div>
    <div class="action-bar-right">
      <button id="btn-print-pdf" class="btn-action btn-download-primary" onclick="window.print()" title="Open print dialog to save as 100% vector high-resolution PDF">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
        Download / Save as PDF
      </button>
      <button id="btn-direct-download" class="btn-action btn-print-secondary" onclick="downloadPdfFile()" title="Direct client-side file export">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
        Direct File (.pdf)
      </button>
    </div>
  </div>
  <div class="action-banner-tip no-print">
    <div>
      💡 <strong>How to Save as PDF:</strong> Click <strong>"Download / Save as PDF"</strong> — in the window that opens, select <strong>"Save as PDF"</strong> as Destination and click <strong>Save</strong> for crisp 100% vector resolution. Or click <strong>"Direct File (.pdf)"</strong> to export directly.
    </div>
    <div style="font-size: 10px; color: #A88A4E; font-weight: 600; text-transform: uppercase;">
      Bhadohi Atelier Export Document
    </div>
  </div>
  `
      : ""
  }

  <div class="doc-container" id="quotation-document">
    <!-- Header Block -->
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; border-bottom: 2px solid #1B2A41; padding-bottom: 16px;">
      <tr>
        <td style="vertical-align: top; width: 55%;">
          <div class="brand-heading" style="font-size: 26px; font-weight: 700; color: #1B2A41; line-height: 1;">
            KNOTIQ RUGS
          </div>
          <div style="font-size: 9px; text-transform: uppercase; letter-spacing: 0.25em; color: #A88A4E; font-weight: 600; margin-top: 4px;">
            HAUTE ATELIER &bull; BHADOHI LOOMS
          </div>
          <div style="font-size: 11px; color: #5F574D; margin-top: 8px; line-height: 1.45;">
            ${workshopAddress}<br />
            Global Trade / WhatsApp: ${supportPhone}<br />
            Email: ${supportEmail} &bull; Web: www.knotiqrugs.com
          </div>
          <div style="font-size: 10px; color: #78716C; margin-top: 4px;">
            GSTIN: ${gstin} &bull; Reg License: ${licenseNo}
          </div>
        </td>
        <td style="vertical-align: top; text-align: right; width: 45%;">
          <div style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 24px; font-weight: 700; color: #1F1B16; text-transform: uppercase; letter-spacing: 1px;">
            COMMERCIAL QUOTATION
          </div>
          <div style="display: inline-block; background: #FAF7F2; border: 1px solid #E2D9CB; border-radius: 4px; padding: 6px 12px; margin-top: 6px; text-align: right;">
            <div style="font-size: 13px; font-weight: 700; color: #1B2A41; font-family: monospace;">
              ${quote.quoteNumber}
            </div>
            ${
              quote.version > 1
                ? `<div style="font-size: 10px; color: #B5573A; font-weight: 600;">Revision ${quote.version}</div>`
                : ""
            }
          </div>
          <table style="width: auto; margin-left: auto; margin-top: 8px; border-collapse: collapse; font-size: 11px; text-align: right;">
            <tr>
              <td style="color: #5F574D; padding: 2px 6px;">Date Issued:</td>
              <td style="font-weight: 600; color: #1F1B16;">${issueDateFormatted}</td>
            </tr>
            <tr>
              <td style="color: #5F574D; padding: 2px 6px;">Valid Until:</td>
              <td style="font-weight: 600; color: #B5573A;">${validUntilFormatted}</td>
            </tr>
            <tr>
              <td style="color: #5F574D; padding: 2px 6px;">Currency:</td>
              <td style="font-weight: 600; color: #1B2A41;">${quote.currency}</td>
            </tr>
            ${
              quote.reference
                ? `<tr>
                    <td style="color: #5F574D; padding: 2px 6px;">Client Ref:</td>
                    <td style="font-weight: 600; color: #1F1B16;">${quote.reference}</td>
                   </tr>`
                : ""
            }
          </table>
        </td>
      </tr>
    </table>

    <!-- Parties Section -->
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; background: #FAF7F2; border: 1px solid #E2D9CB; border-radius: 6px;">
      <tr>
        <td style="width: 50%; padding: 14px 18px; vertical-align: top; border-right: 1px solid #E2D9CB;">
          <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 700; color: #A88A4E; margin-bottom: 4px;">
            QUOTED TO
          </div>
          <div style="font-size: 14px; font-weight: 700; color: #1F1B16;">
            ${quote.buyerName}
          </div>
          ${
            quote.buyerCompany
              ? `<div style="font-size: 12px; font-weight: 600; color: #1B2A41; margin-top: 2px;">${quote.buyerCompany}</div>`
              : ""
          }
          ${
            quote.projectName
              ? `<div style="font-size: 11px; color: #5F574D; margin-top: 2px;"><strong>Project:</strong> ${quote.projectName}</div>`
              : ""
          }
          <div style="font-size: 11px; color: #5F574D; margin-top: 4px; line-height: 1.4;">
            ${buyerAddressLines.length > 0 ? buyerAddressLines.join("<br />") : `Destination: ${quote.buyerCountry}`}
          </div>
        </td>
        <td style="width: 50%; padding: 14px 18px; vertical-align: top;">
          <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 700; color: #A88A4E; margin-bottom: 4px;">
            COMMERCIAL LOGISTICS SPEC
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
            <tr>
              <td style="color: #5F574D; padding: 2px 0;">Incoterm:</td>
              <td style="font-weight: 700; color: #1B2A41; text-align: right;">${quote.incoterm} (${quote.deliveryPort || "Door Delivery"})</td>
            </tr>
            <tr>
              <td style="color: #5F574D; padding: 2px 0;">Delivery Terms:</td>
              <td style="color: #1F1B16; text-align: right;">Worldwide Transit Included</td>
            </tr>
            <tr>
              <td style="color: #5F574D; padding: 2px 0;">Import Duties / VAT:</td>
              <td style="color: #B5573A; text-align: right; font-weight: 600;">Destination Buyer's Responsibility</td>
            </tr>
            <tr>
              <td style="color: #5F574D; padding: 2px 0;">Payment Terms:</td>
              <td style="font-weight: 600; color: #1F1B16; text-align: right;">${quote.paymentTerms || "50% Advance / 50% Before Dispatch"}</td>
            </tr>
            ${
              quote.items?.some((it: any) => it.approxWeight || (it.customSpecs as any)?.approxWeight)
                ? `<tr>
                    <td style="color: #5F574D; padding: 2px 0;">Est. Weight:</td>
                    <td style="font-weight: 600; color: #1B2A41; text-align: right;">${quote.items
                      .map((it: any) => it.approxWeight || (it.customSpecs as any)?.approxWeight)
                      .filter(Boolean)
                      .join(", ")}</td>
                   </tr>`
                : ""
            }
          </table>
        </td>
      </tr>
    </table>

    ${
      quote.coverNote
        ? `
      <!-- Personal Cover Note -->
      <div style="margin-bottom: 20px; padding: 12px 18px; border-left: 3px solid #A88A4E; background: #FAF7F2; border-radius: 0 4px 4px 0; font-size: 11px; color: #5F574D; font-style: italic; line-height: 1.55;">
        ${quote.coverNote.replace(/\n/g, "<br />")}
      </div>
    `
        : ""
    }

    <!-- Line Items Table -->
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
      <thead>
        <tr style="background: #1B2A41; color: #FFFFFF; font-size: 10px; text-transform: uppercase; letter-spacing: 1px;">
          <th style="padding: 10px 8px; text-align: center; width: 28px;">#</th>
          <th style="padding: 10px 8px; text-align: left;" colspan="2">Rug / Loom Specification</th>
          <th style="padding: 10px 8px; text-align: center; width: 45px;">Qty</th>
          <th style="padding: 10px 8px; text-align: right; width: 95px;">Unit Price</th>
          <th style="padding: 10px 8px; text-align: right; width: 100px;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>

    ${
      customItemsWithImages.length > 0
        ? `
      <!-- Bespoke Design Reference Gallery -->
      <div style="margin-bottom: 22px; padding: 14px 16px; background: #FAF7F2; border: 1px solid #E2D9CB; border-radius: 6px; page-break-inside: avoid;">
        <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #E2D9CB; padding-bottom: 6px; margin-bottom: 10px;">
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #A88A4E;">
            Client Visual Reference & Atelier Loom Calibration
          </div>
          <div style="font-size: 9px; font-weight: 600; color: #5F574D; text-transform: uppercase;">
            Bespoke Commission Archive
          </div>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 12px;">
          ${customItemsWithImages
            .map(
              (ci, cIdx) => `
            <div style="display: flex; gap: 12px; background: #FFFFFF; border: 1px solid #E2D9CB; border-radius: 4px; padding: 10px; flex: 1 1 calc(50% - 12px); min-width: 250px; box-sizing: border-box;">
              <img src="${ci.imageUrl}" alt="${ci.productName}" crossorigin="anonymous" style="width: 88px; height: 88px; object-fit: cover; border-radius: 3px; border: 1px solid #D5CBBB; shrink: 0;" />
              <div style="flex: 1; min-width: 0;">
                <div style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 14px; font-weight: 700; color: #1B2A41; line-height: 1.25;">
                  ${ci.productName}
                </div>
                <div style="font-size: 10.5px; color: #B5573A; font-weight: 600; margin-top: 2px;">
                  ${ci.size} ${ci.color ? `&bull; ${ci.color}` : ""}
                </div>
                <div style="font-size: 9.5px; color: #5F574D; margin-top: 4px; line-height: 1.4;">
                  ${ci.isCustom ? "Client reference artwork/photograph attached. Custom loom mounting, wool dyeing and knotting density will be matched to this design." : "Catalog design specification reference."}
                </div>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `
        : ""
    }

    <!-- Totals and Commercial Summary -->
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; page-break-inside: avoid;">
      <tr>
        <td style="vertical-align: top; width: 55%; padding-right: 20px;">
          <div style="background: #FAF7F2; border: 1px solid #E2D9CB; border-radius: 6px; padding: 12px 16px; margin-bottom: 12px;">
            <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #A88A4E; margin-bottom: 4px;">
              Total In Words
            </div>
            <div style="font-size: 12px; font-weight: 600; color: #1F1B16; font-family: 'Cormorant Garamond', Georgia, serif; line-height: 1.35;">
              ${quote.totalInWords}
            </div>
          </div>

          <div style="font-size: 10px; color: #5F574D; line-height: 1.5;">
            <strong>Important DAP Commercial Clause:</strong><br />
            Goods are quoted on <strong>${quote.incoterm}</strong> terms. Knotiq covers export customs clearance from India and door transport. Any applicable destination import duties, entry tariffs, or local VAT/GST assessed by destination customs authorities remain the responsibility of the consignee.
          </div>
        </td>

        <td style="vertical-align: top; width: 45%;">
          <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
            <tr>
              <td style="padding: 4px 0; color: #5F574D;">Line Items Subtotal:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600;">${formatMoney(quote.subtotalAmount)}</td>
            </tr>
            ${
              quote.discountAmount > 0
                ? `<tr>
                    <td style="padding: 4px 0; color: #B5573A;">Atelier Courtesy Discount:</td>
                    <td style="padding: 4px 0; text-align: right; font-weight: 600; color: #B5573A;">-${formatMoney(quote.discountAmount)}</td>
                   </tr>`
                : ""
            }
            ${
              quote.packingCharge > 0
                ? `<tr>
                    <td style="padding: 4px 0; color: #5F574D;">Reinforced Export Packaging:</td>
                    <td style="padding: 4px 0; text-align: right; font-weight: 600;">${formatMoney(quote.packingCharge)}</td>
                   </tr>`
                : ""
            }
            <tr>
              <td style="padding: 4px 0; color: #5F574D;">Worldwide Door Transit (${quote.incoterm}):</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600;">
                ${quote.shippingAmount > 0 ? formatMoney(quote.shippingAmount) : "Complimentary"}
              </td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #5F574D;">Marine & Transit Insurance:</td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600;">
                ${quote.insuranceAmount > 0 ? formatMoney(quote.insuranceAmount) : "Quoted on Request"}
              </td>
            </tr>
            <tr>
              <td style="padding: 4px 0; color: #5F574D;">
                Statutory Export Taxes (${quote.taxMode === "EXPORT_ZERO_RATED" ? "Zero-Rated LUT 0%" : quote.taxMode}):
              </td>
              <td style="padding: 4px 0; text-align: right; font-weight: 600;">
                ${quote.taxAmount > 0 ? formatMoney(quote.taxAmount) : "0.00"}
              </td>
            </tr>
            <tr style="border-top: 2px solid #1B2A41; border-bottom: 2px solid #1B2A41;">
              <td style="padding: 8px 0; font-size: 13px; font-weight: 700; color: #1B2A41;">Grand Total:</td>
              <td style="padding: 8px 0; text-align: right; font-size: 15px; font-weight: 700; color: #1B2A41;">
                ${formatMoney(quote.totalAmount)}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <!-- Payment Terms & Wire Instructions -->
    <div style="background: #FAF7F2; border: 1px solid #E2D9CB; border-radius: 6px; padding: 14px 18px; margin-bottom: 20px; page-break-inside: avoid;">
      <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #A88A4E; margin-bottom: 6px;">
        PAYMENT TERMS & SETTLEMENT DETAILS
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 11px; flex-wrap: wrap; gap: 12px;">
        <div style="flex: 1; min-width: 200px;">
          <strong>Settlement Schedule:</strong> ${quote.paymentTerms || "50% Advance Deposit to initiate loom production, 50% prior to dispatch from atelier."}
        </div>
        ${
          hasBankDetails
            ? `
          <div style="flex: 1; min-width: 240px; font-size: 10px; color: #5F574D; border-left: 1px solid #E2D9CB; padding-left: 14px;">
            <strong>Bank / Wire Transfer:</strong><br />
            Beneficiary: <strong>${bankSnapshot?.beneficiaryName}</strong><br />
            Bank: ${bankSnapshot?.bankName} &bull; Swift: ${bankSnapshot?.swiftBic}<br />
            A/C No: <strong>${bankSnapshot?.accountNumber}</strong> ${bankSnapshot?.iban ? `&bull; IBAN: ${bankSnapshot.iban}` : ""}
          </div>
        `
            : `
          <div style="flex: 1; min-width: 200px; font-size: 10px; color: #5F574D;">
            <strong>Payment Method:</strong> Bank wire transfer or secure online link issued upon quotation acceptance.
          </div>
        `
        }
      </div>
    </div>

    <!-- Commercial Terms & Craft Guarantee -->
    <div style="font-size: 9.5px; color: #78716C; line-height: 1.45; margin-bottom: 28px; page-break-inside: avoid;">
      <strong>Craftsmanship & Commercial Notes:</strong>
      1. <strong>Handmade Tolerance:</strong> Handcrafted rugs are knotted on traditional looms using hand-spun natural wool and pure mulberry silk. Subtle dimensional (+/- 3%) and tonal variations are natural hallmarks of authentic artisan craft.
      2. <strong>Returns:</strong> Eligible standard collection rugs may be returned within 14 days of delivery in original condition. Custom bespoke rugs woven to client specifications are strictly made-to-order and non-returnable.
      3. <strong>Validity:</strong> Prices and material availability are guaranteed until ${validUntilFormatted}.
    </div>

    <!-- Acceptance & Signature Block -->
    <table style="width: 100%; border-collapse: collapse; page-break-inside: avoid; border-top: 1px solid #E2D9CB; padding-top: 16px;">
      <tr>
        <td style="width: 50%; vertical-align: top; padding-right: 20px;">
          <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 1.2px; font-weight: 700; color: #1F1B16; margin-bottom: 6px;">
            FOR KNOTIQ RUGS
          </div>
          <div style="font-size: 11px; color: #5F574D; line-height: 1.4;">
            Master Artisan & Trade Atelier Desk<br />
            Bhadohi, Uttar Pradesh, India
          </div>
          <div style="margin-top: 32px; border-top: 1px solid #78716C; width: 180px; padding-top: 4px; font-size: 10px; color: #78716C;">
            Authorized Signatory
          </div>
        </td>
        <td style="width: 50%; vertical-align: top; text-align: right;">
          <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 1.2px; font-weight: 700; color: #1F1B16; margin-bottom: 6px;">
            ACCEPTANCE BY CLIENT
          </div>
          <div style="font-size: 11px; color: #5F574D; line-height: 1.4;">
            ${quote.buyerName} ${quote.buyerCompany ? `(${quote.buyerCompany})` : ""}
          </div>
          <div style="margin-top: 32px; border-top: 1px solid #78716C; width: 200px; margin-left: auto; padding-top: 4px; font-size: 10px; color: #78716C; text-align: right;">
            Signature / Date / PO Number
          </div>
        </td>
      </tr>
    </table>

    <!-- Footer Notice -->
    <div style="margin-top: 24px; padding-top: 12px; border-top: 1px solid #FAF7F2; text-align: center; font-size: 9px; color: #A8A29E; text-transform: uppercase; letter-spacing: 1px;">
      Knotiq Rugs &bull; This quotation is not a tax invoice &bull; Page 1 of 1
    </div>
  </div>

  <script>
    function downloadPdfFile() {
      var btn = document.getElementById('btn-direct-download') || document.getElementById('btn-download-pdf');
      var originalHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.style.opacity = '0.75';
        btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 0.9s linear infinite; display: inline-block; vertical-align: middle; margin-right: 6px;"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle><path d="M12 2a10 10 0 0 1 10 10"></path></svg> Generating PDF...';
      }

      var hasFinished = false;
      var timeoutId = setTimeout(function() {
        if (!hasFinished) {
          hasFinished = true;
          if (btn) {
            btn.disabled = false;
            btn.style.opacity = '1';
            btn.innerHTML = originalHtml;
          }
          window.print();
        }
      }, 3500);

      try {
        if (window.html2pdf) {
          var element = document.getElementById('quotation-document');
          var safeName = '${quote.quoteNumber || "Knotiq-Quotation"}'.replace(/[^a-zA-Z0-9_-]/g, '_');
          var opt = {
            margin: [6, 6, 6, 6],
            filename: 'Knotiq-Quotation-' + safeName + '.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, logging: false },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
          };

          window.html2pdf().set(opt).from(element).save().then(function() {
            clearTimeout(timeoutId);
            hasFinished = true;
            if (btn) {
              btn.disabled = false;
              btn.style.opacity = '1';
              btn.innerHTML = originalHtml;
            }
          }).catch(function(err) {
            clearTimeout(timeoutId);
            if (!hasFinished) {
              hasFinished = true;
              if (btn) {
                btn.disabled = false;
                btn.style.opacity = '1';
                btn.innerHTML = originalHtml;
              }
              window.print();
            }
          });
        } else {
          clearTimeout(timeoutId);
          hasFinished = true;
          if (btn) {
            btn.disabled = false;
            btn.style.opacity = '1';
            btn.innerHTML = originalHtml;
          }
          window.print();
        }
      } catch (e) {
        clearTimeout(timeoutId);
        if (!hasFinished) {
          hasFinished = true;
          if (btn) {
            btn.disabled = false;
            btn.style.opacity = '1';
            btn.innerHTML = originalHtml;
          }
          window.print();
        }
      }
    }

    document.addEventListener('DOMContentLoaded', function() {
      var pBtn = document.getElementById('btn-print-pdf');
      if (pBtn) {
        pBtn.addEventListener('click', function(e) {
          e.preventDefault();
          window.print();
        });
      }
      var dBtn = document.getElementById('btn-direct-download');
      if (dBtn) {
        dBtn.addEventListener('click', function(e) {
          e.preventDefault();
          downloadPdfFile();
        });
      }
      var legacyBtn = document.getElementById('btn-download-pdf');
      if (legacyBtn) {
        legacyBtn.addEventListener('click', function(e) {
          e.preventDefault();
          window.print();
        });
      }

      try {
        var params = new URLSearchParams(window.location.search);
        var autoDownload = params.get('download') === 'true' || params.get('download') === '1' || ${options?.autoDownload ? "true" : "false"};
        var autoPrint = params.get('print') === 'true' || params.get('print') === '1' || params.get('auto') === 'true' || params.get('auto') === '1' || ${options?.autoPrint ? "true" : "false"};

        if (autoDownload || autoPrint) {
          setTimeout(function() {
            window.print();
          }, 600);
        }
      } catch (e) {
        console.warn('Auto trigger error:', e);
      }
    });
  </script>
</body>
</html>
  `;
}
