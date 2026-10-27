import assert from "node:assert/strict";

console.log("--- Headless HTTP/HTML DOM & E2E Verification ---");

async function checkUrl(url, description) {
  const res = await fetch(url);
  const text = await res.text();
  console.log(`\n[${description}] (${url}) -> HTTP ${res.status}`);
  assert.equal(res.status, 200, `Expected HTTP 200 for ${url}`);
  return text;
}

// 1. Check English Home
const enHome = await checkUrl("http://localhost:3000/", "EN Home Page");
assert.ok(enHome.includes('lang="en"'), "EN Home missing lang='en'");
assert.ok(enHome.includes('dir="ltr"'), "EN Home missing dir='ltr'");
assert.ok(enHome.includes("Rugs") || enHome.includes("Collections"), "EN Home missing English navigation");

// 2. Check Arabic Home
const arHome = await checkUrl("http://localhost:3000/ar", "AR Home Page");
assert.ok(arHome.includes('lang="ar"'), "AR Home missing lang='ar'");
assert.ok(arHome.includes('dir="rtl"'), "AR Home missing dir='rtl'");
assert.ok(arHome.includes("السجاد"), "AR Home missing Arabic 'السجاد' link");
assert.ok(arHome.includes("المجموعات"), "AR Home missing Arabic 'المجموعات' link");

// 3. Check English Rugs Catalog
const enRugs = await checkUrl("http://localhost:3000/rugs", "EN Rugs Catalog");
assert.ok(enRugs.includes('lang="en"'), "EN Rugs missing lang='en'");
assert.ok(enRugs.includes('dir="ltr"'), "EN Rugs missing dir='ltr'");

// 4. Check Arabic Rugs Catalog
const arRugs = await checkUrl("http://localhost:3000/ar/rugs", "AR Rugs Catalog");
assert.ok(arRugs.includes('lang="ar"'), "AR Rugs missing lang='ar'");
assert.ok(arRugs.includes('dir="rtl"'), "AR Rugs missing dir='rtl'");

// 5. Check Arabic Category
const arCat = await checkUrl("http://localhost:3000/ar/category/hand-knotted-rugs", "AR Category (Hand-Knotted)");
assert.ok(arCat.includes('lang="ar"'), "AR Category missing lang='ar'");
assert.ok(arCat.includes('dir="rtl"'), "AR Category missing dir='rtl'");
assert.ok(arCat.includes("سجاد معقود يدوياً"), "AR Category missing authentic Arabic weave title");

// 6. Check Arabic Trade Page
const arTrade = await checkUrl("http://localhost:3000/ar/trade", "AR Trade Page");
assert.ok(arTrade.includes('lang="ar"'), "AR Trade missing lang='ar'");
assert.ok(arTrade.includes('dir="rtl"'), "AR Trade missing dir='rtl'");

// 7. Check 301 Redirect on explicit /en prefix
const explicitEn = await fetch("http://localhost:3000/en/rugs", { redirect: "manual" });
console.log(`\n[301 Check for explicit /en/rugs] -> HTTP ${explicitEn.status}`);
assert.equal(explicitEn.status, 301, "Expected 301 redirect for /en/rugs to canonical /rugs");
const location = explicitEn.headers.get("location");
console.log(`Redirect Location: ${location}`);
assert.ok(location && location.endsWith("/rugs"), "Expected redirect to /rugs");

console.log("\nALL 7 HEADLESS E2E DOM & ROUTING VERIFICATIONS PASSED!");
