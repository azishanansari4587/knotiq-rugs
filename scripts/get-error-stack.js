const { spawn } = require('child_process');
const http = require('http');
const { chromium } = require('@playwright/test');

function ping(url) {
  return new Promise((resolve) => {
    http.get(url, (res) => resolve(res.statusCode === 200)).on('error', () => resolve(false));
  });
}

async function main() {
  const server = spawn('node', ['./node_modules/next/dist/bin/next', 'start', '-p', '3011'], { stdio: 'pipe' });

  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 500));
    if (await ping('http://localhost:3011/en')) break;
  }

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  page.on('console', msg => {
    console.log(`[CONSOLE ${msg.type()}]`, msg.text());
  });

  page.on('pageerror', err => {
    console.log(`[PAGE ERROR STACK]`, err.stack);
  });

  await page.goto('http://localhost:3011/en', { waitUntil: 'load' });
  await page.waitForTimeout(3000);

  await browser.close();
  server.kill();
}

main().catch(console.error);
