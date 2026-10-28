/**
 * Knotiq Rugs - Core Web Vitals Lab Baseline Measurement
 * Uses Playwright + installed Chrome to capture real mobile performance metrics.
 */

import { chromium } from "@playwright/test";
import * as fs from "node:fs";
import * as path from "node:path";

interface CWVResult {
  label: string;
  url: string;
  lcpSec: number;
  lcpElement: {
    tagName: string;
    selector: string;
    outerHtmlSnippet: string;
    src?: string;
  };
  cls: number;
  tbtMs: number;
  pageWeightKb: number;
  breakdown: {
    jsKb: number;
    cssKb: number;
    imgKb: number;
    fontKb: number;
    htmlKb: number;
    otherKb: number;
  };
}

const TARGETS = [
  { label: "Home", url: "https://www.knotiqrugs.com/" },
  { label: "Category", url: "https://www.knotiqrugs.com/category/flat-weave-rugs" },
  { label: "Product", url: "https://www.knotiqrugs.com/product/verdana-medallion-botanical-rug" },
  { label: "Blog Post", url: "https://www.knotiqrugs.com/blog/master-guide-hand-knotted-wool-silk-rugs" },
  { label: "Cart", url: "https://www.knotiqrugs.com/cart" },
  { label: "Checkout", url: "https://www.knotiqrugs.com/checkout" },
];

async function measureUrl(browser: any, target: { label: string; url: string }): Promise<CWVResult> {
  console.log(`[CWV] Measuring ${target.label}: ${target.url}`);
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });

  const page = await context.newPage();

  // Emulate mobile network / CPU throttling via CDP session
  try {
    const cdp = await context.newCDPSession(page);
    // 4x CPU slowdown (Standard mobile lighthouse proxy)
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  } catch (e) {
    console.warn("[CWV] CDP Throttling not supported or failed:", e);
  }

  const transfer = {
    js: 0,
    css: 0,
    img: 0,
    font: 0,
    html: 0,
    other: 0,
  };

  page.on("response", (res: any) => {
    try {
      const headers = res.headers();
      const len = parseInt(headers["content-length"] || "0", 10);
      const url = res.url().toLowerCase();
      const cType = (headers["content-type"] || "").toLowerCase();

      if (url.endsWith(".js") || cType.includes("javascript")) transfer.js += len;
      else if (url.endsWith(".css") || cType.includes("css")) transfer.css += len;
      else if (url.match(/\.(png|jpe?g|webp|avif|svg|gif)$/) || cType.includes("image")) transfer.img += len;
      else if (url.match(/\.(woff2?|ttf|otf|eot)$/) || cType.includes("font")) transfer.font += len;
      else if (cType.includes("html")) transfer.html += len;
      else transfer.other += len;
    } catch {
      // ignore
    }
  });

  // Inject performance observer before document loads
  await page.addInitScript(() => {
    (window as any).__cwv = {
      lcp: 0,
      lcpEntry: null,
      cls: 0,
      tbt: 0,
      longTasks: [],
    };

    // LCP Observer
    try {
      const lcpObs = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length > 0) {
          const last = entries[entries.length - 1] as any;
          (window as any).__cwv.lcp = last.startTime;
          (window as any).__cwv.lcpEntry = {
            startTime: last.startTime,
            elementTagName: last.element?.tagName || "UNKNOWN",
            elementSelector: last.element
              ? `${last.element.tagName.toLowerCase()}${last.element.id ? "#" + last.element.id : ""}${last.element.className ? "." + String(last.element.className).trim().split(/\s+/).slice(0, 3).join(".") : ""}`
              : "UNKNOWN",
            outerHtml: last.element?.outerHTML?.slice(0, 300) || "",
            url: last.url || "",
          };
        }
      });
      lcpObs.observe({ type: "largest-contentful-paint", buffered: true });
    } catch {}

    // CLS Observer
    try {
      const clsObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as any) {
          if (!entry.hadRecentInput) {
            (window as any).__cwv.cls += entry.value;
          }
        }
      });
      clsObs.observe({ type: "layout-shift", buffered: true });
    } catch {}

    // Long Tasks Observer (TBT proxy)
    try {
      const ltObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          // Duration over 50ms constitutes blocking time
          if (entry.duration > 50) {
            (window as any).__cwv.tbt += entry.duration - 50;
          }
        }
      });
      ltObs.observe({ type: "longtask", buffered: true });
    } catch {}
  });

  try {
    await page.goto(target.url, { waitUntil: "networkidle", timeout: 45000 });
  } catch (err) {
    console.warn(`[CWV] Navigation warning for ${target.url}:`, err);
  }

  // Wait extra 2.5s for post-load layout shifts and animations to settle
  await page.waitForTimeout(2500);

  // Retrieve metrics
  const cwvData = await page.evaluate(() => {
    return (window as any).__cwv || { lcp: 0, cls: 0, tbt: 0, lcpEntry: null };
  });

  await context.close();

  const totalBytes =
    transfer.js + transfer.css + transfer.img + transfer.font + transfer.html + transfer.other;

  return {
    label: target.label,
    url: target.url,
    lcpSec: Number((cwvData.lcp / 1000).toFixed(2)),
    lcpElement: {
      tagName: cwvData.lcpEntry?.elementTagName || "N/A",
      selector: cwvData.lcpEntry?.elementSelector || "N/A",
      outerHtmlSnippet: cwvData.lcpEntry?.outerHtml || "N/A",
      src: cwvData.lcpEntry?.url || "",
    },
    cls: Number(cwvData.cls.toFixed(4)),
    tbtMs: Math.round(cwvData.tbt),
    pageWeightKb: Number((totalBytes / 1024).toFixed(1)),
    breakdown: {
      jsKb: Number((transfer.js / 1024).toFixed(1)),
      cssKb: Number((transfer.css / 1024).toFixed(1)),
      imgKb: Number((transfer.img / 1024).toFixed(1)),
      fontKb: Number((transfer.font / 1024).toFixed(1)),
      htmlKb: Number((transfer.html / 1024).toFixed(1)),
      otherKb: Number((transfer.other / 1024).toFixed(1)),
    },
  };
}

async function main() {
  console.log("=================================================");
  console.log("   CORE WEB VITALS MOBILE LAB BASELINE AUDIT     ");
  console.log("=================================================");

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });

  const results: CWVResult[] = [];
  for (const target of TARGETS) {
    try {
      const res = await measureUrl(browser, target);
      results.push(res);
    } catch (e) {
      console.error(`Failed to measure ${target.label}:`, e);
    }
  }

  await browser.close();

  console.log("\n--- CWV LAB BASELINE RESULTS ---");
  console.table(
    results.map((r) => ({
      Page: r.label,
      "LCP (s)": r.lcpSec,
      CLS: r.cls,
      "TBT/INP Proxy (ms)": r.tbtMs,
      "Weight (KB)": r.pageWeightKb,
      "LCP Element": `${r.lcpElement.tagName} (${r.lcpElement.selector})`,
    }))
  );

  const outPath = path.resolve(process.cwd(), "reports", "cwv-baseline.json");
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), "utf8");
  console.log(`Saved CWV results to: ${outPath}`);
}

main().catch(console.error);

