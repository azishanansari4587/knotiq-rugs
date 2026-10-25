"use client";

import { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import { TopBar } from "./TopBar";
import { CommandPalette } from "./CommandPalette";

interface AdminShellProps {
  children: React.ReactNode;
  user?: {
    name?: string | null;
    email?: string | null;
    role?: string | null;
    image?: string | null;
  } | null;
}

export function AdminShell({ children, user }: AdminShellProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  // Read saved sidebar collapse preference from localStorage
  useEffect(() => {
    try {
      const storageKey = `knotiq_admin_sidebar_collapsed_${user?.email || "default"}`;
      const saved = localStorage.getItem(storageKey);
      if (saved !== null) {
        setIsCollapsed(saved === "true");
      }
    } catch {
      // localStorage may fail in private browsing mode
    }
  }, [user?.email]);

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        const storageKey = `knotiq_admin_sidebar_collapsed_${user?.email || "default"}`;
        localStorage.setItem(storageKey, String(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  // Global Cmd+K / Ctrl+K keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandOpen((open) => !open);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      {/* WCAG 2.2 AA Skip Link */}
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-stone-900 focus:text-white focus:font-medium focus:text-sm focus:rounded-md focus:shadow-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Redesigned Grouped Sidebar */}
      <Sidebar
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        isCollapsed={isCollapsed}
        onToggleCollapse={toggleCollapse}
      />

      {/* Global Cmd/Ctrl+K Search Palette */}
      <CommandPalette
        open={isCommandOpen}
        onOpenChange={setIsCommandOpen}
      />

      {/* Main Content Area (Layout is the single page-gutter owner) */}
      <div
        className={`
          flex min-h-screen flex-col transition-all duration-300 ease-in-out
          ${isCollapsed ? "md:pl-16" : "md:pl-64"}
        `}
      >
        {/* TopBar with breadcrumb, search, user menu */}
        <TopBar
          onToggleMobileSidebar={() => setIsMobileOpen(true)}
          onOpenCommandPalette={() => setIsCommandOpen(true)}
          user={user}
        />

        {/* Single page-gutter container */}
        <main
          id="admin-main-content"
          className="flex-1 w-full max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
