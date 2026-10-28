/**
 * Knotiq Rugs - SEO Audit Report Diff Tool
 * Compares two audit JSON reports to surface regressions:
 * - New 404/5xx broken URLs
 * - Newly formed redirect chains
 * - New canonical issues
 * - New orphan pages
 * - Total indexable URL changes
 *
 * Usage:
 *   node --experimental-strip-types scripts/seo-audit-diff.ts
 *   node --experimental-strip-types scripts/seo-audit-diff.ts reports/seo-audit-A.json reports/seo-audit-B.json
 */

import * as fs from "node:fs";
import * as path from "node:path";

interface AuditReport {
  auditDate: string;
  totalUrls: number;
  statusCodes: Record<string, number>;
  issues: {
    brokenUrls: Array<{ url: string; status: number }>;
    redirectChains: Array<{ url: string; hops: number; chain: string[] }>;
    missingCanonical: string[];
    nonSelfReferencingCanonical: Array<{ url: string; canonical: string }>;
    orphanPages: Array<{ url: string; inboundCount: number }>;
    jsonLdErrors: Array<{ url: string; error: string }>;
    hreflangReciprocityErrors: Array<{ url: string; targetLang: string; targetHref: string; issue: string }>;
  };
}

export interface AuditDiff {
  previousDate: string;
  currentDate: string;
  totalUrlsChange: number;
  newBrokenUrls: Array<{ url: string; status: number }>;
  resolvedBrokenUrls: string[];
  newRedirectChains: Array<{ url: string; hops: number }>;
  resolvedRedirectChains: string[];
  newMissingCanonicals: string[];
  resolvedMissingCanonicals: string[];
  newOrphans: string[];
  resolvedOrphans: string[];
  newJsonLdErrors: Array<{ url: string; error: string }>;
}

export function compareAuditReports(prev: AuditReport, curr: AuditReport): AuditDiff {
  const prevBrokenMap = new Map(prev.issues?.brokenUrls?.map(b => [b.url, b.status]) || []);
  const currBrokenMap = new Map(curr.issues?.brokenUrls?.map(b => [b.url, b.status]) || []);

  const newBrokenUrls: Array<{ url: string; status: number }> = [];
  for (const [url, status] of currBrokenMap) {
    if (!prevBrokenMap.has(url)) {
      newBrokenUrls.push({ url, status });
    }
  }

  const resolvedBrokenUrls: string[] = [];
  for (const [url] of prevBrokenMap) {
    if (!currBrokenMap.has(url)) {
      resolvedBrokenUrls.push(url);
    }
  }

  const prevChains = new Set(prev.issues?.redirectChains?.map(c => c.url) || []);
  const currChains = new Set(curr.issues?.redirectChains?.map(c => c.url) || []);

  const newRedirectChains = (curr.issues?.redirectChains || [])
    .filter(c => !prevChains.has(c.url))
    .map(c => ({ url: c.url, hops: c.hops }));

  const resolvedRedirectChains = Array.from(prevChains).filter(u => !currChains.has(u));

  const prevCanonicals = new Set(prev.issues?.missingCanonical || []);
  const currCanonicals = new Set(curr.issues?.missingCanonical || []);

  const newMissingCanonicals = Array.from(currCanonicals).filter(u => !prevCanonicals.has(u));
  const resolvedMissingCanonicals = Array.from(prevCanonicals).filter(u => !currCanonicals.has(u));

  const prevOrphans = new Set(prev.issues?.orphanPages?.map(o => o.url) || []);
  const currOrphans = new Set(curr.issues?.orphanPages?.map(o => o.url) || []);

  const newOrphans = Array.from(currOrphans).filter(u => !prevOrphans.has(u));
  const resolvedOrphans = Array.from(prevOrphans).filter(u => !currOrphans.has(u));

  const prevJsonLd = new Set(prev.issues?.jsonLdErrors?.map(j => j.url) || []);
  const newJsonLdErrors = (curr.issues?.jsonLdErrors || []).filter(j => !prevJsonLd.has(j.url));

  return {
    previousDate: prev.auditDate || "Unknown",
    currentDate: curr.auditDate || "Unknown",
    totalUrlsChange: (curr.totalUrls || 0) - (prev.totalUrls || 0),
    newBrokenUrls,
    resolvedBrokenUrls,
    newRedirectChains,
    resolvedRedirectChains,
    newMissingCanonicals,
    resolvedMissingCanonicals,
    newOrphans,
    resolvedOrphans,
    newJsonLdErrors,
  };
}

export function formatAuditDiffMarkdown(diff: AuditDiff): string {
  const isClean =
    diff.newBrokenUrls.length === 0 &&
    diff.newRedirectChains.length === 0 &&
    diff.newMissingCanonicals.length === 0 &&
    diff.newOrphans.length === 0 &&
    diff.newJsonLdErrors.length === 0;

  return `
## Technical SEO Audit Diff (${diff.previousDate} → ${diff.currentDate})

- **Total URLs Delta:** ${diff.totalUrlsChange >= 0 ? `+${diff.totalUrlsChange}` : diff.totalUrlsChange}
- **New Broken URLs (4xx/5xx):** ${diff.newBrokenUrls.length}
- **Resolved Broken URLs:** ${diff.resolvedBrokenUrls.length}
- **New Redirect Chains:** ${diff.newRedirectChains.length}
- **New Missing Canonical Tags:** ${diff.newMissingCanonicals.length}
- **New Orphan Pages:** ${diff.newOrphans.length}
- **New JSON-LD Errors:** ${diff.newJsonLdErrors.length}

${isClean ? "> [!NOTE]\n> **No regressions detected between audits. All health metrics preserved.**" : ""}

${diff.newBrokenUrls.length > 0 ? `### ⚠️ New Broken URLs:\n${diff.newBrokenUrls.map(b => `- [HTTP ${b.status}] \`${b.url}\``).join("\n")}\n` : ""}
${diff.newRedirectChains.length > 0 ? `### ⚠️ New Redirect Chains:\n${diff.newRedirectChains.map(c => `- \`${c.url}\` (${c.hops} hops)`).join("\n")}\n` : ""}
${diff.newMissingCanonicals.length > 0 ? `### ⚠️ New Missing Canonicals:\n${diff.newMissingCanonicals.map(u => `- \`${u}\``).join("\n")}\n` : ""}
${diff.newOrphans.length > 0 ? `### ⚠️ New Orphan Pages:\n${diff.newOrphans.map(u => `- \`${u}\``).join("\n")}\n` : ""}
`;
}

function runCli() {
  const args = process.argv.slice(2);
  const reportsDir = path.resolve(process.cwd(), "reports");

  let prevPath: string | undefined;
  let currPath: string | undefined;

  if (args.length >= 2) {
    prevPath = path.resolve(process.cwd(), args[0]);
    currPath = path.resolve(process.cwd(), args[1]);
  } else {
    // Find json reports in reports/
    if (!fs.existsSync(reportsDir)) {
      console.error("No reports directory found at", reportsDir);
      process.exit(1);
    }
    const files = fs.readdirSync(reportsDir)
      .filter(f => f.startsWith("seo-audit-") && f.endsWith(".json"))
      .sort();

    if (files.length < 2) {
      console.log(`Only ${files.length} audit report found in reports/. Need at least 2 reports to compute diff.`);
      console.log("Run 'npm run seo:audit' to generate new reports over time.");
      return;
    }

    prevPath = path.join(reportsDir, files[files.length - 2]);
    currPath = path.join(reportsDir, files[files.length - 1]);
  }

  console.log("Comparing reports:");
  console.log("Previous:", prevPath);
  console.log("Current: ", currPath);

  const prevReport: AuditReport = JSON.parse(fs.readFileSync(prevPath, "utf8"));
  const currReport: AuditReport = JSON.parse(fs.readFileSync(currPath, "utf8"));

  const diff = compareAuditReports(prevReport, currReport);
  console.log("\n" + formatAuditDiffMarkdown(diff));
}

if (process.argv[1]?.includes("seo-audit-diff")) {
  runCli();
}

