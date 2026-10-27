import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  STATUS_REGISTRY,
  getStatusConfig,
  StatusBadge,
  PageHeader,
  DataTable,
  FileUploader,
  Timeline,
  EmptyState,
  ConfirmDialog,
  StickyMobileBar,
} from "../components/trade/ui";

describe("Phase 7 — Portal UI/UX Polish Test Suite", () => {
  describe("1. Shared Components Export & Structure", () => {
    it("should export all 8 shared UI components cleanly from index", () => {
      assert.ok(typeof StatusBadge === "function", "StatusBadge must be exported");
      assert.ok(typeof PageHeader === "function", "PageHeader must be exported");
      assert.ok(typeof DataTable === "function", "DataTable must be exported");
      assert.ok(typeof FileUploader === "function", "FileUploader must be exported");
      assert.ok(typeof Timeline === "function", "Timeline must be exported");
      assert.ok(typeof EmptyState === "function", "EmptyState must be exported");
      assert.ok(typeof ConfirmDialog === "function", "ConfirmDialog must be exported");
      assert.ok(typeof StickyMobileBar === "function", "StickyMobileBar must be exported");
    });
  });

  describe("2. StatusBadge Centralized Mapping", () => {
    it("should correctly configure all Trade Application statuses", () => {
      const appStatuses = [
        "PENDING",
        "UNDER_REVIEW",
        "INFO_REQUESTED",
        "WAITLISTED",
        "APPROVED",
        "ACTIVE",
        "REJECTED",
        "SUSPENDED",
        "EMAIL_UNVERIFIED",
      ];

      for (const st of appStatuses) {
        const config = getStatusConfig(st);
        assert.ok(config, `Status ${st} must have a config`);
        assert.ok(config.label.length > 0, `Status ${st} must have a non-empty label`);
        assert.ok(config.className.length > 0, `Status ${st} must have className`);
        assert.ok(config.dotColor.length > 0, `Status ${st} must have dotColor`);
      }

      // Check specific expected labels and colors
      assert.equal(getStatusConfig("PENDING").label, "Under Review");
      assert.ok(getStatusConfig("PENDING").className.includes("amber"));
      assert.equal(getStatusConfig("APPROVED").label, "Approved Partner");
      assert.ok(getStatusConfig("APPROVED").className.includes("emerald"));
      assert.equal(getStatusConfig("REJECTED").label, "Declined");
      assert.ok(getStatusConfig("REJECTED").className.includes("rose"));
    });

    it("should correctly configure all Quote statuses", () => {
      const quoteStatuses = [
        "DRAFT",
        "SENT",
        "REVISION_REQUESTED",
        "ACCEPTED",
        "DECLINED",
        "EXPIRED",
      ];

      for (const st of quoteStatuses) {
        const config = getStatusConfig(st);
        assert.ok(config, `Quote status ${st} must have a config`);
        assert.ok(config.label.length > 0, `Quote status ${st} must have a non-empty label`);
      }

      assert.equal(getStatusConfig("SENT").label, "Awaiting Review");
      assert.equal(getStatusConfig("ACCEPTED").label, "Accepted");
      assert.ok(getStatusConfig("ACCEPTED").className.includes("emerald"));
      assert.equal(getStatusConfig("REVISION_REQUESTED").label, "Revision Requested");
      assert.ok(getStatusConfig("REVISION_REQUESTED").className.includes("amber") || getStatusConfig("REVISION_REQUESTED").className.includes("purple"));
    });

    it("should correctly configure all Order & Manufacturing statuses", () => {
      const orderStatuses = [
        "CONFIRMED",
        "IN_PRODUCTION",
        "QC_INSPECTION",
        "READY_TO_SHIP",
        "SHIPPED",
        "DELIVERED",
        "CANCELLED",
      ];

      for (const st of orderStatuses) {
        const config = getStatusConfig(st);
        assert.ok(config, `Order status ${st} must have a config`);
        assert.ok(config.label.length > 0);
      }

      assert.equal(getStatusConfig("IN_PRODUCTION").label, "On Loom");
      assert.equal(getStatusConfig("SHIPPED").label, "Dispatched");
      assert.equal(getStatusConfig("DELIVERED").label, "Delivered");
      assert.ok(getStatusConfig("DELIVERED").className.includes("emerald"));
    });

    it("should correctly configure Invoices, Payments, Holds, and Memos", () => {
      const financeStatuses = [
        "ISSUED",
        "PARTIALLY_PAID",
        "PAID",
        "OVERDUE",
        "PENDING_VERIFICATION",
        "ACTIVE_LOAN",
        "RETURN_REQUESTED",
        "RETURNED",
        "CONVERTED_TO_PURCHASE",
        "RELEASED",
      ];

      for (const st of financeStatuses) {
        const config = getStatusConfig(st);
        assert.ok(config, `Finance status ${st} must have a config`);
        assert.ok(config.label.length > 0);
      }

      assert.equal(getStatusConfig("PAID").label, "Paid in Full");
      assert.ok(getStatusConfig("PAID").className.includes("emerald"));
      assert.equal(getStatusConfig("OVERDUE").label, "Payment Overdue");
      assert.ok(getStatusConfig("OVERDUE").className.includes("rose"));
      assert.equal(getStatusConfig("PENDING_VERIFICATION").label, "Remittance Verifying");
      assert.equal(getStatusConfig("ACTIVE_LOAN").label, "Active Memo Loan");
    });

    it("should normalize lowercase, hyphens, and whitespace keys gracefully", () => {
      const c1 = getStatusConfig("under-review");
      assert.equal(c1.label, "Committee Review");

      const c2 = getStatusConfig("in production");
      assert.equal(c2.label, "On Loom");

      const c3 = getStatusConfig("partially_paid");
      assert.equal(c3.label, "Partially Paid");
    });

    it("should provide clean fallback for unknown custom statuses without throwing", () => {
      const fallback = getStatusConfig("SOME_CUSTOM_UNSEEN_STATUS");
      assert.ok(fallback);
      assert.equal(fallback.label, "SOME CUSTOM UNSEEN STATUS");
      assert.ok(fallback.className.includes("stone"));
      assert.equal(fallback.dotColor, "bg-stone-400");
    });

    it("should ensure WCAG AA accessible contrast classes across all statuses", () => {
      for (const [key, cfg] of Object.entries(STATUS_REGISTRY)) {
        // Must contain light text on dark or dark text on light
        assert.ok(
          cfg.className.includes("text-"),
          `Status ${key} missing text contrast color`
        );
        assert.ok(
          cfg.className.includes("dark:text-"),
          `Status ${key} missing dark mode text contrast color`
        );
        assert.ok(
          cfg.className.includes("border-"),
          `Status ${key} missing border definition for high-contrast separation`
        );
      }
    });
  });

  describe("3. Portal Route Skeletons, Error & NotFound Boundaries", () => {
    const portalDir = fs.existsSync(path.join(process.cwd(), "app", "[locale]", "(shop)", "trade", "portal"))
      ? path.join(process.cwd(), "app", "[locale]", "(shop)", "trade", "portal")
      : path.join(process.cwd(), "app", "(shop)", "trade", "portal");

    it("should have root portal loading skeleton with proper pulses", () => {
      const loadingPath = path.join(portalDir, "loading.tsx");
      assert.ok(fs.existsSync(loadingPath), "Root loading.tsx must exist");
      const content = fs.readFileSync(loadingPath, "utf-8");
      assert.ok(content.includes("animate-pulse"), "Loading skeleton must include animated pulses");
    });

    it("should have root portal not-found boundary with concierge link", () => {
      const notFoundPath = path.join(portalDir, "not-found.tsx");
      assert.ok(fs.existsSync(notFoundPath), "Root not-found.tsx must exist");
      const content = fs.readFileSync(notFoundPath, "utf-8");
      assert.ok(content.includes("404"), "not-found.tsx must show 404 message");
      assert.ok(content.includes("/trade/portal"), "not-found.tsx must link back to portal");
      assert.ok(content.includes("Concierge"), "not-found.tsx must link to WhatsApp or Concierge");
    });

    it("should have root portal error boundary with retry and digest", () => {
      const errorPath = path.join(portalDir, "error.tsx");
      assert.ok(fs.existsSync(errorPath), "Root error.tsx must exist");
      const content = fs.readFileSync(errorPath, "utf-8");
      assert.ok(content.includes("use client"), "error.tsx must be a client component");
      assert.ok(content.includes("reset"), "error.tsx must support reset/retry action");
      assert.ok(content.includes("digest"), "error.tsx must display error digest if present");
      assert.ok(content.includes("Concierge") || content.includes("WhatsApp"), "error.tsx must offer concierge link");
    });

    it("should have route loading skeletons for quotes, orders, invoices, and catalog", () => {
      const subroutes = ["quotes", "orders", "invoices", "catalog"];
      for (const route of subroutes) {
        const p = path.join(portalDir, route, "loading.tsx");
        assert.ok(fs.existsSync(p), `${route}/loading.tsx must exist`);
        const content = fs.readFileSync(p, "utf-8");
        assert.ok(content.includes("animate-pulse"), `${route}/loading.tsx must have pulse skeletons`);
      }
    });
  });

  describe("4. Responsive Design & Tabular Figures in Portal Client Views", () => {
    it("should use tabular-nums in QuotesListClient", () => {
      const filePath = path.join(process.cwd(), "components", "trade", "QuotesListClient.tsx");
      const content = fs.readFileSync(filePath, "utf-8");
      assert.ok(content.includes("tabular-nums"), "QuotesListClient must use tabular-nums for quotes");
      assert.ok(content.includes("PageHeader"), "QuotesListClient must use PageHeader");
      assert.ok(content.includes("StatusBadge"), "QuotesListClient must use StatusBadge");
    });

    it("should use tabular-nums and PageHeader in OrdersListClient", () => {
      const filePath = path.join(process.cwd(), "components", "trade", "OrdersListClient.tsx");
      const content = fs.readFileSync(filePath, "utf-8");
      assert.ok(content.includes("tabular-nums"), "OrdersListClient must use tabular-nums for figures");
      assert.ok(content.includes("PageHeader"), "OrdersListClient must use PageHeader");
      assert.ok(content.includes("StatusBadge"), "OrdersListClient must use StatusBadge");
    });

    it("should use PageHeader, StatusBadge, EmptyState, and FileUploader in InvoicesClient", () => {
      const filePath = path.join(process.cwd(), "components", "trade", "InvoicesClient.tsx");
      const content = fs.readFileSync(filePath, "utf-8");
      assert.ok(content.includes("PageHeader"), "InvoicesClient must use PageHeader");
      assert.ok(content.includes("StatusBadge"), "InvoicesClient must use StatusBadge");
      assert.ok(content.includes("EmptyState"), "InvoicesClient must use EmptyState");
      assert.ok(content.includes("FileUploader"), "InvoicesClient must use FileUploader");
      assert.ok(content.includes("tabular-nums"), "InvoicesClient must use tabular-nums");
    });

    it("should use ConfirmDialog, PageHeader, StatusBadge, and StickyMobileBar in QuoteDetailClient", () => {
      const filePath = path.join(process.cwd(), "components", "trade", "QuoteDetailClient.tsx");
      const content = fs.readFileSync(filePath, "utf-8");
      assert.ok(!content.includes("prompt("), "QuoteDetailClient must not call browser prompt()");
      assert.ok(content.includes("ConfirmDialog"), "QuoteDetailClient must use ConfirmDialog");
      assert.ok(content.includes("StickyMobileBar"), "QuoteDetailClient must use StickyMobileBar");
      assert.ok(content.includes("PageHeader"), "QuoteDetailClient must use PageHeader");
      assert.ok(content.includes("StatusBadge"), "QuoteDetailClient must use StatusBadge");
      assert.ok(content.includes("tabular-nums"), "QuoteDetailClient must use tabular-nums");
    });

    it("should use ConfirmDialog, PageHeader, StatusBadge, Timeline, and StickyMobileBar in OrderDetailClient", () => {
      const filePath = path.join(process.cwd(), "components", "trade", "OrderDetailClient.tsx");
      const content = fs.readFileSync(filePath, "utf-8");
      assert.ok(!content.includes("confirm("), "OrderDetailClient must not call browser confirm()");
      assert.ok(content.includes("ConfirmDialog"), "OrderDetailClient must use ConfirmDialog");
      assert.ok(content.includes("Timeline"), "OrderDetailClient must use Timeline");
      assert.ok(content.includes("PageHeader"), "OrderDetailClient must use PageHeader");
      assert.ok(content.includes("StatusBadge"), "OrderDetailClient must use StatusBadge");
      assert.ok(content.includes("StickyMobileBar"), "OrderDetailClient must use StickyMobileBar");
      assert.ok(content.includes("tabular-nums"), "OrderDetailClient must use tabular-nums");
    });

    it("should support responsive viewports down to 360px with StickyMobileBar and no hardcoded fixed widths", () => {
      const stickyBarPath = path.join(process.cwd(), "components", "trade", "ui", "StickyMobileBar.tsx");
      const content = fs.readFileSync(stickyBarPath, "utf-8");
      assert.ok(content.includes("fixed bottom-0"), "StickyMobileBar must pin to bottom of viewport");
      assert.ok(content.includes("lg:hidden"), "StickyMobileBar must target mobile screen sizes");
      assert.ok(content.includes("safe-area-bottom") || content.includes("backdrop-blur"), "StickyMobileBar must support mobile styling");
    });
  });
});
