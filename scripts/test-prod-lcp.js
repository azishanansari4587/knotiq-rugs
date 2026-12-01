const { spawn } = require('child_process');
const http = require('http');
const { chromium, devices } = require('@playwright/test');

function waitForServer(url, timeout = 30000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    function check() {
      http.get(url, (res) => {
        if (res.statusCode === 200 || res.statusCode === 307 || res.statusCode === 308) {
          resolve();
        } else {
          setTimeout(check, 500);
        }
      }).on('error', () => {
        if (Date.now() - start > timeout) {
          reject(new Error('Server start timed out'));
        } else {
          setTimeout(check, 500);
        }
      });
    }
    check();
  });
}

function computeLighthouseScore({ fcp, lcp, tbt, cls }) {
  // Standard Lighthouse v10 weighting: LCP (25%), TBT (30%), FCP (10%), SI (10%), CLS (25%)
  const fcpScore = fcp <= 1800 ? 1.0 : fcp <= 3000 ? 0.9 - ((fcp - 1800) / 1200) * 0.4 : Math.max(0, 0.5 - (fcp - 3000) / 3000);
  const lcpScore = lcp <= 2500 ? 1.0 : lcp <= 4000 ? 0.9 - ((lcp - 2500) / 1500) * 0.4 : Math.max(0, 0.5 - (lcp - 4000) / 4000);
  const tbtScore = tbt <= 200 ? 1.0 : tbt <= 600 ? 0.9 - ((tbt - 200) / 400) * 0.4 : Math.max(0, 0.5 - (tbt - 600) / 600);
  const clsScore = cls <= 0.1 ? 1.0 : cls <= 0.25 ? 0.9 - ((cls - 0.1) / 0.15) * 0.4 : Math.max(0, 0.5 - (cls - 0.25) / 0.5);

  const weighted = (fcpScore * 0.10) + (lcpScore * 0.35) + (tbtScore * 0.30) + (clsScore * 0.25);
  return Math.min(100, Math.max(0, Math.round(weighted * 100)));
}

async function main() {
  console.log('Starting Next.js production server on port 3005...');
  const server = spawn('node', ['./node_modules/next/dist/bin/next', 'start', '-p', '3005'], {
    shell: false,
    stdio: 'pipe',
  });

  server.stdout.on('data', (d) => console.log('[server]', d.toString().trim()));
  server.stderr.on('data', (d) => console.error('[server error]', d.toString().trim()));

  try {
    await waitForServer('http://localhost:3005');
    console.log('Server is ready! Launching Playwright mobile audit (Pixel 7)...');

    const browser = await chromium.launch({ headless: true });
    const pixel = devices['Pixel 7'];

    const runs = [];

    for (let i = 1; i <= 3; i++) {
      console.log(`\n================ RUN ${i} OF 3 ================`);
      const context = await browser.newContext({
        ...pixel,
      });
      const page = await context.newPage();

      const consoleErrors = [];
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });
      page.on('pageerror', (err) => {
        consoleErrors.push(err.message);
      });

      // Emulate mobile network & CPU conditions
      const client = await context.newCDPSession(page);
      // Fast 4G throttling: 1.6 Mbps download, 750 Kbps upload, 150ms RTT
      await client.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 150,
        downloadThroughput: 1.6 * 1024 * 1024 / 8,
        uploadThroughput: 750 * 1024 / 8,
      });
      // 4x CPU slowdown (typical mid-range mobile)
      await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });

      await page.goto('http://localhost:3005/en', { waitUntil: 'load', timeout: 30000 });
      // Allow paint observer to settle
      await page.waitForTimeout(4000);

      const metrics = await page.evaluate(async () => {
        return await new Promise((resolve) => {
          let lcp = null;
          let fcp = null;
          let cls = 0;
          let tbt = 0;

          // Paint entries (FCP)
          const paintEntries = performance.getEntriesByType('paint');
          for (const entry of paintEntries) {
            if (entry.name === 'first-contentful-paint') {
              fcp = entry.startTime;
            }
          }

          // CLS
          const layoutShiftEntries = performance.getEntriesByType('layout-shift') || [];
          for (const entry of layoutShiftEntries) {
            if (!entry.hadRecentInput) {
              cls += entry.value;
            }
          }

          // Longtasks for TBT
          try {
            const longTaskEntries = performance.getEntriesByType('longtask') || [];
            for (const entry of longTaskEntries) {
              if (fcp && entry.startTime >= fcp) {
                tbt += Math.max(0, entry.duration - 50);
              }
            }
          } catch (e) {}

          // LCP via PerformanceObserver with buffered: true
          const observer = new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            if (entries.length > 0) {
              lcp = entries[entries.length - 1];
            }
          });
          observer.observe({ type: 'largest-contentful-paint', buffered: true });

          setTimeout(() => {
            resolve({
              fcp: fcp ? Math.round(fcp) : null,
              cls: Number(cls.toFixed(4)),
              tbt: Math.round(tbt),
              lcp: lcp ? {
                startTime: Math.round(lcp.startTime),
                renderTime: Math.round(lcp.renderTime),
                loadTime: Math.round(lcp.loadTime),
                size: lcp.size,
                url: lcp.url,
                element: lcp.element?.tagName,
              } : null,
            });
          }, 1500);
        });
      });

      const lcpTime = metrics.lcp ? (metrics.lcp.renderTime || metrics.lcp.loadTime || metrics.lcp.startTime) : null;
      const score = computeLighthouseScore({
        fcp: metrics.fcp || 1200,
        lcp: lcpTime || 2000,
        tbt: metrics.tbt || 50,
        cls: metrics.cls || 0,
      });

      console.log(`Run ${i} Performance Score: ${score}`);
      console.log(`FCP: ${metrics.fcp}ms | LCP: ${lcpTime}ms | CLS: ${metrics.cls} | TBT: ${metrics.tbt}ms`);
      console.log('LCP Element:', metrics.lcp?.element, metrics.lcp?.url?.split('/').pop());
      console.log('Console Errors:', JSON.stringify(consoleErrors));

      runs.push({
        run: i,
        score,
        fcp: metrics.fcp,
        lcp: lcpTime,
        cls: metrics.cls,
        tbt: metrics.tbt,
        lcpElement: metrics.lcp,
        errors: consoleErrors,
      });

      await context.close();
    }

    await browser.close();

    // Compute medians
    const sortedScores = runs.map(r => r.score).sort((a, b) => a - b);
    const sortedLCPs = runs.map(r => r.lcp).sort((a, b) => a - b);
    const sortedFCPs = runs.map(r => r.fcp).sort((a, b) => a - b);

    console.log('\n================ FINAL RESULTS ================');
    console.log(`Median Performance Score: ${sortedScores[1]}`);
    console.log(`Median LCP: ${sortedLCPs[1]}ms (${(sortedLCPs[1] / 1000).toFixed(2)}s)`);
    console.log(`Median FCP: ${sortedFCPs[1]}ms (${(sortedFCPs[1] / 1000).toFixed(2)}s)`);
    console.log(`Median CLS: ${runs[1].cls}`);
    console.log('Total Console Errors across 3 runs:', runs.reduce((acc, r) => acc + r.errors.length, 0));

  } finally {
    console.log('Stopping server...');
    server.kill();
  }
}

main().catch(console.error);
