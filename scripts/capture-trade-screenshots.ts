import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import { db } from "../lib/db";
import { createSessionToken, SESSION_COOKIE_NAME } from "../lib/auth-session";

async function main() {
  const screenshotsDir = path.join(process.cwd(), "docs", "screenshots");
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  // Find or create an approved trade account for rich screenshots
  let buyer = await db.user.findFirst({
    where: { tradeStatus: "APPROVED", tradeAccount: { isNot: null } },
    include: { tradeAccount: true },
  });

  if (!buyer || !buyer.tradeAccount) {
    const email = `partner_showcase_${Date.now()}@knotiq-spec.com`;
    buyer = await db.user.create({
      data: {
        email,
        password: "$2a$10$temporaryDummyPasswordHashForQATesting123",
        firstName: "Elena",
        lastName: "Rostova",
        role: "CUSTOMER",
        tradeStatus: "APPROVED",
        sessionVersion: 1,
        tradeAccount: {
          create: {
            companyName: "Rostova Design Atelier",
            businessType: "Interior Architecture & Specifying",
            status: "ACTIVE",
            tradeStatus: "APPROVED",
            track: "DESIGNER",
            country: "United Arab Emirates",
            city: "Dubai",
            currency: "USD",
            discountPercent: 25.0,
            priceMultiplier: 0.75,
            assignedManager: "Bhadohi Master Atelier",
            notes: "Premium interior architecture partner in DIFC Dubai.",
          },
        },
      },
      include: { tradeAccount: true },
    });
  }

  console.log(`Using approved buyer: ${buyer.email} (${buyer.tradeAccount?.companyName})`);

  const browser = await chromium.launch({ headless: true });
  
  // 1. Desktop context
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });

  const sessionToken = await createSessionToken(buyer.id, "CUSTOMER", buyer.sessionVersion || 1);
  await desktopContext.addCookies([
    {
      name: SESSION_COOKIE_NAME,
      value: sessionToken,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "userId",
      value: buyer.id,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "userRole",
      value: "CUSTOMER",
      domain: "localhost",
      path: "/",
      sameSite: "Lax",
    },
  ]);

  const page = await desktopContext.newPage();

  const pagesToCapture = [
    { url: "http://localhost:3000/trade/portal/quotes", name: "06-trade-quotes-rfq.png" },
    { url: "http://localhost:3000/trade/portal/orders", name: "07-trade-orders-milestones.png" },
    { url: "http://localhost:3000/trade/portal/invoices", name: "08-trade-invoices-payments.png" },
  ];

  for (const item of pagesToCapture) {
    try {
      console.log(`Capturing ${item.name} from ${item.url}...`);
      await page.goto(item.url, { waitUntil: "load", timeout: 45000 });
      await page.waitForTimeout(1500);
      const outPath = path.join(screenshotsDir, item.name);
      await page.screenshot({ path: outPath, fullPage: false });
      console.log(`Saved: ${outPath}`);
    } catch (err: any) {
      console.error(`Failed capturing ${item.name}:`, err.message);
    }
  }

  // 2. Mobile 360px Context
  const mobileContext = await browser.newContext({
    viewport: { width: 360, height: 780 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  await mobileContext.addCookies([
    {
      name: SESSION_COOKIE_NAME,
      value: sessionToken,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "userId",
      value: buyer.id,
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
    {
      name: "userRole",
      value: "CUSTOMER",
      domain: "localhost",
      path: "/",
      sameSite: "Lax",
    },
  ]);

  const mobilePage = await mobileContext.newPage();
  console.log("Capturing 10-trade-portal-mobile-360px.png...");
  await mobilePage.goto("http://localhost:3000/trade/portal/dashboard", { waitUntil: "load", timeout: 15000 });
  await mobilePage.waitForTimeout(1000);
  await mobilePage.screenshot({ path: path.join(screenshotsDir, "10-trade-portal-mobile-360px.png") });
  console.log("Saved mobile screenshot!");

  await browser.close();
  console.log("All screenshots captured successfully.");
}

main().catch(console.error);
