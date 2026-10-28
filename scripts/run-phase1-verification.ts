import { spawn, execSync } from "node:child_process";
import * as http from "node:http";
import * as path from "node:path";
import * as fs from "node:fs";
import { chromium } from "@playwright/test";

function waitForServer(url: string, timeoutMs = 60000): Promise<boolean> {
  const startTime = Date.now();
  return new Promise((resolve) => {
    function ping() {
      if (Date.now() - startTime > timeoutMs) {
        return resolve(false);
      }
      const req = http.get(url, (res) => {
        if (res.statusCode && res.statusCode < 500) {
          resolve(true);
        } else {
          setTimeout(ping, 1000);
        }
      });
      req.on("error", () => {
        setTimeout(ping, 1000);
      });
    }
    ping();
  });
}

async function runAudit() {
  console.log("=== PHASE 1 VERIFICATION RUNNER ===");

  // 1. Start Next.js production server
  console.log("[Verification] Starting Next.js production server on port 3000...");
  const devProcess = spawn("cmd.exe", ["/c", "npm start"], {
    cwd: process.cwd(),
    detached: false,
    stdio: "inherit",
  });

  const isReady = await waitForServer("http://localhost:3000", 60000);
  if (!isReady) {
    console.error("Dev server failed to boot within 60s");
    devProcess.kill();
    process.exit(1);
  }
  console.log("[Verification] Dev server is responding at http://localhost:3000");

  try {
    // 2. Run seo-audit against local server
    console.log("[Verification] Running SEO audit against local build...");
    execSync("node --experimental-strip-types scripts/seo-audit.ts", {
      cwd: process.cwd(),
      env: {
        ...process.env,
        AUDIT_TARGET: "http://localhost:3000",
      },
      stdio: "inherit",
    });

    // 3. Measure CWV on local dev server
    console.log("[Verification] Measuring Phase 1 Core Web Vitals...");
    const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
    const browser = await chromium.launch({
      executablePath: fs.existsSync(chromePath) ? chromePath : undefined,
      headless: true,
      args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
    });

    const targets = [
      { label: "Home", path: "/" },
      { label: "Category", path: "/category/flat-weave-rugs" },
      { label: "Product", path: "/product/verdana-medallion-botanical-rug" },
      { label: "Blog Post", path: "/blog/master-guide-hand-knotted-wool-silk-rugs" },
      { label: "Cart", path: "/cart" },
    ];

    const results: any[] = [];
    for (const t of targets) {
      console.log(`[CWV] Measuring ${t.label} on http://localhost:3000${t.path}...`);
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });

      const page = await context.newPage();
      try {
        const cdp = await context.newCDPSession(page);
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      } catch (e) {
        console.warn("[CDP throttle error]", e);
      }

      let totalBytes = 0;
      let imgBytes = 0;
      let jsBytes = 0;
      let cssBytes = 0;

      page.on("response", async (res) => {
        try {
          const headers = res.headers();
          const len = parseInt(headers["content-length"] || "0") || 0;
          totalBytes += len;
          const ct = headers["content-type"] || "";
          if (ct.includes("image")) imgBytes += len;
          else if (ct.includes("javascript")) jsBytes += len;
          else if (ct.includes("css")) cssBytes += len;
        } catch {}
      });

      const startTime = Date.now();
      await page.goto(`http://localhost:3000${t.path}`, {
        waitUntil: "networkidle",
        timeout: 45000,
      }).catch(() => {});

      // Extract LCP & CLS via PerformanceObserver
      const metrics = await page.evaluate(async () => {
        return new Promise<any>((resolve) => {
          let lcpValue = 0;
          let clsValue = 0;
          let lcpElement = "";

          try {
            new PerformanceObserver((entryList) => {
              for (const entry of entryList.getEntries()) {
                if (entry.startTime > lcpValue) {
                  lcpValue = entry.startTime;
                  lcpElement = (entry as any).element?.tagName || "";
                }
              }
            }).observe({ type: "largest-contentful-paint", buffered: true });

            new PerformanceObserver((entryList) => {
              for (const entry of entryList.getEntries()) {
                if (!(entry as any).hadRecentInput) {
                  clsValue += (entry as any).value;
                }
              }
            }).observe({ type: "layout-shift", buffered: true });
          } catch {}

          setTimeout(() => {
            resolve({
              lcpSec: Number((lcpValue / 1000).toFixed(2)),
              cls: Number(clsValue.toFixed(4)),
              lcpElement,
            });
          }, 2500);
        });
      });

      results.push({
        label: t.label,
        url: `http://localhost:3000${t.path}`,
        lcpSec: metrics.lcpSec,
        lcpElement: metrics.lcpElement,
        cls: metrics.cls,
        pageWeightKb: Math.round(totalBytes / 1024),
        imgKb: Math.round(imgBytes / 1024),
        jsKb: Math.round(jsBytes / 1024),
        cssKb: Math.round(cssBytes / 1024),
      });

      await context.close();
    }

    await browser.close();

    const cwvReportPath = path.join(process.cwd(), "reports", "cwv-phase1.json");
    fs.writeFileSync(cwvReportPath, JSON.stringify(results, null, 2), "utf8");
    console.log(`[CWV] Phase 1 CWV results written to ${cwvReportPath}`);
  } finally {
    // 4. Teardown
    console.log("[Verification] Stopping server...");
    try {
      if (devProcess.pid) {
        execSync(`taskkill /pid ${devProcess.pid} /T /F`, { stdio: "ignore" });
      }
    } catch {
      try { devProcess.kill(); } catch {}
    }
  }
}

runAudit().catch((err) => {
  console.error("Verification error:", err);
  process.exit(1);
});
