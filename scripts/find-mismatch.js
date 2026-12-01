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
  console.log('Starting dev server on 3010...');
  const dev = spawn('node', ['./node_modules/next/dist/bin/next', 'dev', '-p', '3010'], {
    stdio: 'pipe',
  });

  dev.stdout.on('data', d => {
    const s = d.toString();
    if (s.includes('Ready') || s.includes('error')) console.log('[dev stdout]', s.trim());
  });
  dev.stderr.on('data', d => {
    console.error('[dev stderr]', d.toString().trim());
  });

  try {
    let ready = false;
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 1000));
      ready = await ping('http://localhost:3010/en');
      if (ready) break;
    }

    if (!ready) {
      console.log('Dev server timed out');
      return;
    }

    console.log('Dev server ready! Connecting with Playwright...');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    page.on('console', msg => {
      const text = msg.text();
      if (msg.type() === 'error' || msg.type() === 'warning' || text.toLowerCase().includes('mismatch') || text.toLowerCase().includes('hydrat')) {
        console.log(`\n>>> [${msg.type().toUpperCase()}] ${text}`);
      }
    });

    page.on('pageerror', err => {
      console.error('\n>>> [PAGE ERROR]', err.message);
    });

    await page.goto('http://localhost:3010/en', { waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(5000);

    await browser.close();
  } finally {
    console.log('Stopping dev server...');
    dev.kill();
  }
}

run().catch(console.error);
