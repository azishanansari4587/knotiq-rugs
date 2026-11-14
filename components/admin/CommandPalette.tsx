"use client";

import { useEffect, useState, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingBag,
  ShoppingCart,
  FileText,
  Users,
  Inbox,
  Mail,
  LayoutDashboard,
  BarChart3,
  Package,
  Layers,
  Settings,
  ArrowRight,
  Loader2,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { searchAdmin, AdminSearchResults } from "@/actions/admin-search";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const quickNavItems = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard, category: "Navigation" },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart, category: "Navigation" },
  { label: "Quotations", href: "/admin/quotations", icon: FileText, category: "Navigation" },
  { label: "Products", href: "/admin/products", icon: ShoppingBag, category: "Navigation" },
  { label: "Inventory", href: "/admin/inventory", icon: Package, category: "Navigation" },
  { label: "Customers", href: "/admin/customers", icon: Users, category: "Navigation" },
  { label: "Leads CRM & Inbox", href: "/admin/leads", icon: Inbox, category: "Navigation" },
  { label: "Collections", href: "/admin/collections", icon: Layers, category: "Navigation" },
  { label: "Variants / Sizes", href: "/admin/variants", icon: SlidersHorizontal, category: "Navigation" },
  { label: "Website Analytics", href: "/admin/analytics", icon: BarChart3, category: "Navigation" },
  { label: "Referrals & Influencers", href: "/admin/referrals", icon: Users, category: "Navigation" },
  { label: "Settings", href: "/admin/settings", icon: Settings, category: "Navigation" },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const [results, setResults] = useState<AdminSearchResults>({
    products: [],
    orders: [],
    customers: [],
    inquiries: [],
    quotations: [],
  });

  // Debounce search
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setResults({ products: [], orders: [], customers: [], inquiries: [], quotations: [] });
      return;
    }

    const timer = setTimeout(() => {
      startTransition(async () => {
        try {
          const res = await searchAdmin(query);
          setResults(res);
        } catch {
          // silently handle
        }
      });
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  // Global keydown listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  const handleSelect = useCallback((href: string) => {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  }, [onOpenChange, router]);

  const hasSearchResults =
    results.products.length > 0 ||
    results.orders.length > 0 ||
    results.customers.length > 0 ||
    results.inquiries.length > 0 ||
    (results.quotations && results.quotations.length > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 max-w-2xl overflow-hidden rounded-[var(--radius-card,0.5rem)] border border-border bg-card shadow-2xl">
        <DialogTitle className="sr-only">Command Palette & Global Search</DialogTitle>
        {/* Search Input Bar */}
        <div className="flex items-center px-4 border-b border-border bg-card">
          <Search className="h-4 w-4 text-muted-foreground shrink-0 mr-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, orders, customers, inquiries, or jump to..."
            className="w-full h-13 text-sm bg-transparent border-0 outline-none placeholder:text-muted-foreground text-foreground"
            autoFocus
          />
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0 ml-2" />
          ) : query ? (
            <button
              onClick={() => setQuery("")}
              className="p-1 rounded text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-border text-[11px] font-mono text-muted-foreground bg-muted/40">
              ESC
            </kbd>
          )}
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto p-2 custom-scrollbar space-y-4">
          {/* Query Results */}
          {query.trim().length >= 2 ? (
            hasSearchResults ? (
              <div className="space-y-4">
                {results.orders.length > 0 && (
                  <div>
                    <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Orders
                    </div>
                    <div className="space-y-1">
                      {results.orders.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleSelect(item.href)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-md hover:bg-muted/50 text-left transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <ShoppingCart className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate num">
                                {item.title}
                              </p>
                              <p className="text-xs text-muted-foreground truncate num">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          {item.badge && <StatusBadge status={item.badge} />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {results.quotations && results.quotations.length > 0 && (
                  <div>
                    <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Quotations
                    </div>
                    <div className="space-y-1">
                      {results.quotations.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleSelect(item.href)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-md hover:bg-muted/50 text-left transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate num">
                                {item.title}
                              </p>
                              <p className="text-xs text-muted-foreground truncate num">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          {item.badge && <StatusBadge status={item.badge} />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {results.products.length > 0 && (
                  <div>
                    <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Products
                    </div>
                    <div className="space-y-1">
                      {results.products.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleSelect(item.href)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-md hover:bg-muted/50 text-left transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <ShoppingBag className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">
                                {item.title}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {results.customers.length > 0 && (
                  <div>
                    <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Customers
                    </div>
                    <div className="space-y-1">
                      {results.customers.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleSelect(item.href)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-md hover:bg-muted/50 text-left transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Users className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">
                                {item.title}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground bg-muted/60 px-2 py-0.5 rounded">
                            {item.badge}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {results.inquiries.length > 0 && (
                  <div>
                    <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Inquiries & Leads
                    </div>
                    <div className="space-y-1">
                      {results.inquiries.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleSelect(item.href)}
                          className="w-full flex items-center justify-between px-3 py-2 rounded-md hover:bg-muted/50 text-left transition-colors group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Mail className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">
                                {item.title}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>
                          {item.badge && <StatusBadge status={item.badge} />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : !isPending ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
                No matching results found for &ldquo;{query}&rdquo;
              </div>
            ) : null
          ) : (
            /* Default Navigation Shortcuts */
            <div>
              <div className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Quick Navigation
              </div>
              <div className="space-y-1">
                {quickNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      onClick={() => handleSelect(item.href)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-md hover:bg-muted/50 text-left transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                        <span className="text-sm font-medium text-foreground">
                          {item.label}
                        </span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="px-4 py-2 border-t border-border bg-muted/30 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span>Navigation shortcuts</span>
            <span>•</span>
            <span>Live database search</span>
          </div>
          <div className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded border border-border bg-card font-mono text-[10px]">
              ESC
            </kbd>
            <span>to close</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
