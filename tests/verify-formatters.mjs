import assert from "node:assert/strict";
import {
  formatCurrency,
  formatNumber,
  formatDate,
  formatDimension,
  formatArea,
  formatKnotDensity,
  ARABIC_CURRENCY_SYMBOLS,
  ENGLISH_CURRENCY_SYMBOLS,
} from "../lib/i18n/formatters.ts";
import { formatPrice } from "../lib/utils.ts";
import { useCurrencyStore } from "../store/currency-store.ts";

console.log("--- Testing Internationalized Formatting & Currency ---");

// 1. Currency Formatting - English
const enUsd = formatCurrency(12500, { currency: "USD", locale: "en" });
console.log(`[formatCurrency EN USD]: ${enUsd}`);
assert.equal(enUsd, "$12,500");

const enAed = formatCurrency(12500, { currency: "AED", locale: "en" });
console.log(`[formatCurrency EN AED]: ${enAed}`);
assert.equal(enAed, "AED 12,500");

const enEur = formatCurrency(12500, { currency: "EUR", locale: "en" });
console.log(`[formatCurrency EN EUR]: ${enEur}`);
assert.equal(enEur, "€12,500");

// 2. Currency Formatting - Arabic
const arAed = formatCurrency(12500, { currency: "AED", locale: "ar" });
console.log(`[formatCurrency AR AED]: ${arAed}`);
assert.ok(arAed.includes("12,500"));
assert.ok(arAed.includes("د.إ"));

const arUsd = formatCurrency(12500, { currency: "USD", locale: "ar" });
console.log(`[formatCurrency AR USD]: ${arUsd}`);
assert.ok(arUsd.includes("12,500"));
assert.ok(arUsd.includes("$"));

// 3. Decimal handling
const withCents = formatCurrency(12500.5, { currency: "USD", locale: "en", showDecimals: true });
console.log(`[formatCurrency Decimals]: ${withCents}`);
assert.equal(withCents, "$12,500.50");

// 4. Eastern Arabic Numerals (when explicitly enabled)
const arEastern = formatCurrency(12500, {
  currency: "AED",
  locale: "ar",
  useArabicNumerals: true,
});
console.log(`[formatCurrency Eastern Numerals]: ${arEastern}`);
assert.ok(arEastern.includes("١٢"));
assert.ok(arEastern.includes("د.إ"));

// 5. Number Formatting
const formattedNum = formatNumber(45678, { locale: "en" });
console.log(`[formatNumber EN]: ${formattedNum}`);
assert.equal(formattedNum, "45,678");

// 6. Date Formatting
const testDate = new Date("2026-10-28T12:00:00Z");
const enDate = formatDate(testDate, "en");
console.log(`[formatDate EN]: ${enDate}`);
assert.ok(enDate.includes("2026") && enDate.includes("October"));

const arDate = formatDate(testDate, "ar");
console.log(`[formatDate AR]: ${arDate}`);
assert.ok(arDate.includes("2026") || arDate.includes("أكتوبر"));

// 7. Rug Dimensions, Area & Knot Density
const enDim = formatDimension(240, 300, "en", "cm");
console.log(`[formatDimension EN]: ${enDim}`);
assert.equal(enDim, "240 × 300 cm");

const arDim = formatDimension(240, 300, "ar", "cm");
console.log(`[formatDimension AR]: ${arDim}`);
assert.equal(arDim, "240 × 300 سم");

const enArea = formatArea(7.2, "en");
console.log(`[formatArea EN]: ${enArea}`);
assert.equal(enArea, "7.20 sq.m");

const arArea = formatArea(7.2, "ar");
console.log(`[formatArea AR]: ${arArea}`);
assert.ok(arArea.includes("متر مربع"));

const enKnot = formatKnotDensity(120, "en");
console.log(`[formatKnotDensity EN]: ${enKnot}`);
assert.equal(enKnot, "120 KPSI");

const arKnot = formatKnotDensity(120, "ar");
console.log(`[formatKnotDensity AR]: ${arKnot}`);
assert.ok(arKnot.includes("عقدة/بوصة²"));

// 8. lib/utils.ts formatPrice Backward Compatibility & Locale
const utilsInr = formatPrice(50000, "₹");
console.log(`[formatPrice default INR]: ${utilsInr}`);
assert.equal(utilsInr, "₹50,000");

const utilsAedAr = formatPrice(50000, "AED", "ar");
console.log(`[formatPrice AED AR]: ${utilsAedAr}`);
assert.ok(utilsAedAr.includes("50,000") && utilsAedAr.includes("د.إ"));

// 9. Zustand currency-store formatConvertedPrice
useCurrencyStore.setState({ currency: "AED", rates: { AED: 0.044, INR: 1 } });
const convertedAedEn = useCurrencyStore.getState().formatConvertedPrice(100000, "en");
console.log(`[currencyStore AED EN (100k INR)]: ${convertedAedEn}`);
assert.equal(convertedAedEn, "AED 4,400");

const convertedAedAr = useCurrencyStore.getState().formatConvertedPrice(100000, "ar");
console.log(`[currencyStore AED AR (100k INR)]: ${convertedAedAr}`);
assert.ok(convertedAedAr.includes("4,400") && convertedAedAr.includes("د.إ"));

console.log("\nALL 18 FORMATTING & CURRENCY ASSERTIONS PASSED!");
