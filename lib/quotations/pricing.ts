/**
 * Knotiq Rugs — Authoritative Quotation Pricing & Arithmetic Engine
 *
 * All money math is strictly computed in deterministic integer minor units
 * (cents/paise/fils) to eliminate floating-point drift.
 */

import type {
  QuoteItemInput,
  QuoteCalculationBreakdown,
  TaxMode,
  DiscountType,
} from "./types.ts";

/**
 * Normalizes any number to integer minor units (2 decimal places = cents/paise).
 */
export function toMinorUnits(amount: number): number {
  if (!amount || isNaN(amount) || !isFinite(amount)) return 0;
  return Math.round(Number(amount) * 100);
}

/**
 * Converts integer minor units back to floating number rounded to 2 decimal places.
 */
export function fromMinorUnits(minorUnits: number): number {
  return Number((minorUnits / 100).toFixed(2));
}

/**
 * Pure calculation engine for a quotation.
 */
export function calculateQuoteTotals(input: {
  currency: string;
  items: QuoteItemInput[];
  discountType?: DiscountType | null;
  discountValue?: number | null;
  packingCharge?: number | null;
  shippingAmount?: number | null;
  insuranceAmount?: number | null;
  taxMode?: TaxMode | null;
  taxRate?: number | null;
  fxRateToINR?: number | null;
}): QuoteCalculationBreakdown {
  const currency = (input.currency || "USD").toUpperCase();
  const fxRateToINR = Number(input.fxRateToINR) > 0 ? Number(input.fxRateToINR) : 1.0;

  // 1. Process items and line totals
  let subtotalMinor = 0;
  const calculatedItems = (input.items || []).map((item, index) => {
    const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const unitPriceMinor = Math.max(0, toMinorUnits(Number(item.unitPrice) || 0));
    const lineDiscountMinor = Math.max(
      0,
      toMinorUnits(Number(item.lineDiscount) || 0)
    );

    const grossLineMinor = qty * unitPriceMinor;
    // Cap line discount at gross line amount
    const effectiveLineDiscountMinor = Math.min(grossLineMinor, lineDiscountMinor);
    const lineTotalMinor = grossLineMinor - effectiveLineDiscountMinor;

    subtotalMinor += lineTotalMinor;

    return {
      ...item,
      quantity: qty,
      unitPrice: fromMinorUnits(unitPriceMinor),
      lineDiscount: fromMinorUnits(effectiveLineDiscountMinor),
      lineTotal: fromMinorUnits(lineTotalMinor),
      sortOrder: item.sortOrder ?? index,
    };
  });

  const subtotal = fromMinorUnits(subtotalMinor);

  // 2. Global Quote Discount
  let discountAmountMinor = 0;
  const rawDiscountVal = Number(input.discountValue) || 0;
  const discountType = input.discountType || null;

  if (discountType === "PERCENT" && rawDiscountVal > 0) {
    const cappedPercent = Math.min(100, Math.max(0, rawDiscountVal));
    discountAmountMinor = Math.round((subtotalMinor * cappedPercent) / 100);
  } else if (discountType === "FIXED" && rawDiscountVal > 0) {
    const fixedMinor = toMinorUnits(rawDiscountVal);
    discountAmountMinor = Math.min(subtotalMinor, fixedMinor);
  }

  const discountAmount = fromMinorUnits(discountAmountMinor);
  const discountedSubtotalMinor = Math.max(0, subtotalMinor - discountAmountMinor);

  // 3. Ancillary charges
  const packingChargeMinor = Math.max(
    0,
    toMinorUnits(Number(input.packingCharge) || 0)
  );
  const packingCharge = fromMinorUnits(packingChargeMinor);

  const shippingAmountMinor = Math.max(
    0,
    toMinorUnits(Number(input.shippingAmount) || 0)
  );
  const shippingAmount = fromMinorUnits(shippingAmountMinor);

  const insuranceAmountMinor = Math.max(
    0,
    toMinorUnits(Number(input.insuranceAmount) || 0)
  );
  const insuranceAmount = fromMinorUnits(insuranceAmountMinor);

  // 4. Tax Calculation
  const taxMode: TaxMode = input.taxMode || "EXPORT_ZERO_RATED";
  let taxRate = 0;
  let taxAmountMinor = 0;

  if (taxMode === "EXPORT_ZERO_RATED" || taxMode === "NONE") {
    taxRate = 0;
    taxAmountMinor = 0;
  } else {
    taxRate = Math.max(0, Number(input.taxRate) || 0);
    // Taxable base: discounted subtotal + packing
    const taxableBaseMinor = discountedSubtotalMinor + packingChargeMinor;
    taxAmountMinor = Math.round((taxableBaseMinor * taxRate) / 100);
  }

  const taxAmount = fromMinorUnits(taxAmountMinor);

  // 5. Grand Total
  const grandTotalMinor =
    discountedSubtotalMinor +
    packingChargeMinor +
    shippingAmountMinor +
    insuranceAmountMinor +
    taxAmountMinor;

  const grandTotal = fromMinorUnits(grandTotalMinor);

  // 6. Base INR Equivalent
  // If currency is already INR, base is identical; otherwise convert via locked fxRateToINR
  let grandTotalBaseINR = grandTotal;
  if (currency !== "INR") {
    // locked fxRateToINR: 1 INR = fxRateToINR units of target currency
    // Therefore: TargetCurrencyAmount / fxRateToINR = INR amount
    grandTotalBaseINR = fromMinorUnits(
      Math.round(grandTotalMinor / fxRateToINR)
    );
  }

  // 7. Total in Words
  const totalInWords = numberToWords(grandTotal, currency);

  return {
    currency,
    subtotal,
    discountType,
    discountValue: rawDiscountVal > 0 ? rawDiscountVal : null,
    discountAmount,
    packingCharge,
    shippingAmount,
    insuranceAmount,
    taxMode,
    taxRate,
    taxAmount,
    grandTotal,
    grandTotalBaseINR,
    totalInWords,
    fxRateToINR,
    items: calculatedItems,
  };
}

/**
 * Converts a numeric amount to formal words in commercial invoicing convention.
 * e.g. 3450.50 USD -> "Three Thousand Four Hundred Fifty US Dollars and Fifty Cents Only"
 */
export function numberToWords(amount: number, currency = "USD"): string {
  const cur = currency.toUpperCase();
  const major = Math.floor(Math.abs(amount));
  const minor = Math.round((Math.abs(amount) - major) * 100);

  const units = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = [
    "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety",
  ];

  function convertGroup(n: number): string {
    let str = "";
    if (n >= 100) {
      str += units[Math.floor(n / 100)] + " Hundred ";
      n %= 100;
    }
    if (n >= 20) {
      str += tens[Math.floor(n / 10)] + (n % 10 !== 0 ? "-" + units[n % 10] : "") + " ";
    } else if (n > 0) {
      str += units[n] + " ";
    }
    return str.trim();
  }

  function convertWhole(n: number): string {
    if (n === 0) return "Zero";
    let words = "";
    if (Math.floor(n / 10000000) > 0) {
      words += convertWhole(Math.floor(n / 10000000)) + " Crore ";
      n %= 10000000;
    }
    if (Math.floor(n / 1000000) > 0) {
      words += convertGroup(Math.floor(n / 1000000)) + " Million ";
      n %= 1000000;
    }
    if (Math.floor(n / 1000) > 0) {
      words += convertGroup(Math.floor(n / 1000)) + " Thousand ";
      n %= 1000;
    }
    if (n > 0) {
      words += convertGroup(n);
    }
    return words.trim();
  }

  const currencyNames: Record<
    string,
    { major: string; minor: string; majorPlural: string; minorPlural: string }
  > = {
    INR: { major: "Indian Rupee", majorPlural: "Indian Rupees", minor: "Paise", minorPlural: "Paise" },
    USD: { major: "US Dollar", majorPlural: "US Dollars", minor: "Cent", minorPlural: "Cents" },
    EUR: { major: "Euro", majorPlural: "Euros", minor: "Cent", minorPlural: "Cents" },
    GBP: { major: "British Pound", majorPlural: "British Pounds", minor: "Penny", minorPlural: "Pence" },
    AED: { major: "UAE Dirham", majorPlural: "UAE Dirhams", minor: "Fil", minorPlural: "Fils" },
    CAD: { major: "Canadian Dollar", majorPlural: "Canadian Dollars", minor: "Cent", minorPlural: "Cents" },
    AUD: { major: "Australian Dollar", majorPlural: "Australian Dollars", minor: "Cent", minorPlural: "Cents" },
  };

  const cInfo = currencyNames[cur] || {
    major: cur,
    majorPlural: cur,
    minor: "Cent",
    minorPlural: "Cents",
  };

  const majorWord = major === 1 ? cInfo.major : cInfo.majorPlural;
  const majorPart = `${convertWhole(major)} ${majorWord}`;

  if (minor > 0) {
    const minorWord = minor === 1 ? cInfo.minor : cInfo.minorPlural;
    return `${majorPart} and ${convertWhole(minor)} ${minorWord} Only`;
  }

  return `${majorPart} Only`;
}
