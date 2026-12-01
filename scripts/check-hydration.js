const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  page.on('console', msg => {
    console.log(`[${msg.type()}] ${msg.text()}`);
  });
  page.on('pageerror', err => {
    console.log(`[PAGE ERROR] ${err.stack || err.message}`);
  });

  console.log('Navigating to http://localhost:3000/en...');
  try {
    await page.goto('http://localhost:3000/en', { waitUntil: 'load', timeout: 15000 });
    await page.waitForTimeout(3000);
  } catch (e) {
    console.error('Error navigating:', e.message);
  }
  await browser.close();
})();
