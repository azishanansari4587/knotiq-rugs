const { spawn } = require('child_process');
const http = require('http');
const { chromium } = require('@playwright/test');

function ping(url) {
  return new Promise((resolve) => {
    http.get(url, (res) => {
      resolve(res.statusCode === 200);
    }).on('error', () => resolve(false));
  });
}

async function run() {
  console.log('Starting prod server on 3011...');
  const server = spawn('node', ['./node_modules/next/dist/bin/next', 'start', '-p', '3011'], {
    stdio: 'pipe',
  });

  try {
    let ready = false;
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 500));
      ready = await ping('http://localhost:3011/en');
      if (ready) break;
    }
    if (!ready) {
      console.log('Server timeout');
      return;
    }

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    // Hook console.error and extract fiber details
    await page.addInitScript(() => {
      const origError = console.error;
      console.error = function(...args) {
        origError.apply(console, args);
        try {
          const str = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
          window.__lastError = str;
        } catch(e) {}
      };
    });

    page.on('console', msg => {
      console.log(`[BROWSER ${msg.type()}]`, msg.text());
    });

    page.on('pageerror', err => {
      console.log(`[PAGE ERROR]`, err.stack || err.message);
    });

    await page.goto('http://localhost:3011/en', { waitUntil: 'load' });
    await page.waitForTimeout(3000);

    const info = await page.evaluate(() => {
      return {
        title: document.title,
        lastError: window.__lastError,
      };
    });
    console.log('Page eval info:', info);

    await browser.close();
  } finally {
    server.kill();
  }
}

run().catch(console.error);
