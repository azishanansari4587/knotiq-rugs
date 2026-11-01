const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

async function capture() {
  const outputDir = path.join(__dirname, '..', 'public', 'screenshots-room-preview');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });

  // 1. Desktop 1280px
  const desktopContext = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  const desktopPage = await desktopContext.newPage();

  console.log('Navigating to product page on desktop (1280px)...');
  await desktopPage.goto('http://localhost:3000/product/arch-navy-border-geometric-rug', {
    waitUntil: 'networkidle',
    timeout: 30000,
  });
  await desktopPage.waitForTimeout(1000);

  // Scroll to SeeInRoomCard
  const cardLocator = desktopPage.locator('text=See this rug in your room').first();
  await cardLocator.scrollIntoViewIfNeeded();
  await desktopPage.waitForTimeout(500);

  const cardElement = desktopPage.locator('div:has(> div:has-text("ROOM PREVIEW"))').first();
  if (await cardElement.isVisible()) {
    await cardElement.screenshot({ path: path.join(outputDir, 'card-1280px.png') });
  } else {
    await desktopPage.screenshot({ path: path.join(outputDir, 'card-1280px.png'), fullPage: false });
  }

  // Open Dialog
  console.log('Opening modal on desktop...');
  const ctaBtn = desktopPage.locator('button:has-text("Preview in my room")').first();
  await ctaBtn.click();
  await desktopPage.waitForTimeout(600);

  const dialogContent = desktopPage.locator('[role="dialog"]').first();
  if (await dialogContent.isVisible()) {
    await dialogContent.screenshot({ path: path.join(outputDir, 'dialog-1280px.png') });
  }

  // 2. Mobile 375px
  const mobileContext = await browser.newContext({
    viewport: { width: 375, height: 812 },
    isMobile: true,
  });
  const mobilePage = await mobileContext.newPage();

  console.log('Navigating to product page on mobile (375px)...');
  await mobilePage.goto('http://localhost:3000/product/arch-navy-border-geometric-rug', {
    waitUntil: 'networkidle',
    timeout: 30000,
  });
  await mobilePage.waitForTimeout(1000);

  const mobileCardLocator = mobilePage.locator('text=See this rug in your room').first();
  await mobileCardLocator.scrollIntoViewIfNeeded();
  await mobilePage.waitForTimeout(500);

  const mobileCardElement = mobilePage.locator('div:has(> div:has-text("ROOM PREVIEW"))').first();
  if (await mobileCardElement.isVisible()) {
    await mobileCardElement.screenshot({ path: path.join(outputDir, 'card-375px.png') });
  }

  // Open Dialog on Mobile
  console.log('Opening modal on mobile...');
  const mobileCtaBtn = mobilePage.locator('button:has-text("Preview in my room")').first();
  await mobileCtaBtn.click();
  await mobilePage.waitForTimeout(600);

  const mobileDialogContent = mobilePage.locator('[role="dialog"]').first();
  if (await mobileDialogContent.isVisible()) {
    await mobileDialogContent.screenshot({ path: path.join(outputDir, 'dialog-375px.png') });
  }

  // 3. Status Page Screenshots
  console.log('Capturing status page on desktop and mobile...');
  const statusUrl = 'http://localhost:3000/room-preview/RP-479B8C0C?token=7a4c0fa191786a6b1b2ed6e8f90dc52f57f3c608d3428dae';
  
  await desktopPage.goto(statusUrl, { waitUntil: 'networkidle' });
  await desktopPage.waitForTimeout(800);
  await desktopPage.screenshot({ path: path.join(outputDir, 'status-page-1280px.png'), fullPage: false });

  await mobilePage.goto(statusUrl, { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(800);
  await mobilePage.screenshot({ path: path.join(outputDir, 'status-page-375px.png'), fullPage: false });

  await browser.close();
  console.log('All screenshots captured successfully in:', outputDir);
}

capture().catch(console.error);

