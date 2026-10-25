"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  Search,
  ExternalLink,
  User,
  ShieldCheck,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { logoutUser } from "@/actions/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface TopBarProps {
  onToggleMobileSidebar: () => void;
  onOpenCommandPalette: () => void;
  user?: {
    name?: string | null;
    email?: string | null;
    role?: string | null;
    image?: string | null;
  } | null;
}

// Route segment naming dictionary for clean breadcrumbs
const routeNames: Record<string, string> = {
  admin: "Admin",
  dashboard: "Dashboard",
  analytics: "Analytics",
  clarity: "Microsoft Clarity",
  products: "Products",
  categories: "Categories",
  collections: "Collections",
  variants: "Colors / Sizes",
  inventory: "Inventory",
  orders: "Orders",
  customers: "Customers",
  artisans: "Artisans",
  projects: "Projects",
  contact: "Inquiries",
  "custom-inquiries": "Custom Orders",
  "wholesale-inquiries": "Wholesale",
  trade: "Trade Program",
  catalogues: "Catalogues",
  requests: "Requests",
  subscribers: "Subscribers",
  settings: "Settings",
  payment: "Payments",
};

export function TopBar({
  onToggleMobileSidebar,
  onOpenCommandPalette,
  user,
}: TopBarProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Generate breadcrumbs from pathname
  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbItems = segments.map((segment, index) => {
    const href = "/" + segments.slice(0, index + 1).join("/");
    const isLast = index === segments.length - 1;
    // Check if segment looks like an ID
    const isId = segment.length > 15 || /^[0-9a-f-]{10,}$/i.test(segment);
    const label = isId
      ? `ID: ${segment.slice(0, 6)}...`
      : routeNames[segment] || segment.replace(/-/g, " ");

    return { href, label, isLast };
  });

  const handleSignOut = async () => {
    try {
      await logoutUser();
      toast.success("Signed out successfully");
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  const displayName = user?.name || user?.email?.split("@")[0] || "Admin";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-border bg-card/90 px-4 lg:px-8 backdrop-blur-md">
      {/* Left: Mobile Trigger & Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-label="Open administrative navigation drawer"
          className="md:hidden inline-flex items-center justify-center p-2 rounded-md border border-border text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Dynamic Breadcrumbs */}
        <nav aria-label="Breadcrumbs" className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
          {breadcrumbItems.map((item, idx) => (
            <span key={item.href} className="inline-flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className="h-3 w-3 text-muted-foreground/50 shrink-0" />}
              {item.isLast ? (
                <span className="font-medium text-foreground capitalize truncate max-w-[180px]">
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="hover:text-foreground transition-colors capitalize truncate max-w-[120px]"
                >
                  {item.label}
                </Link>
              )}
            </span>
          ))}
        </nav>
      </div>

      {/* Right: Global Search, Storefront Link, User Menu */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Cmd/Ctrl+K Search Trigger */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 h-9 px-3 text-xs text-muted-foreground rounded-md border border-border bg-background hover:bg-muted/50 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring w-36 sm:w-64"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate flex-1 text-left">Search anything...</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-border bg-card font-mono text-[10px]">
            ⌘K
          </kbd>
        </button>

        {/* View Storefront */}
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          title="Open storefront in new tab"
        >
          <span>Storefront</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Open user menu"
            >
              <Avatar className="h-8 w-8 rounded-full border border-border bg-primary text-primary-foreground">
                {user?.image ? (
                  <AvatarImage src={user.image} alt={displayName} />
                ) : null}
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-md border-border bg-card p-1">
            <DropdownMenuLabel className="p-2 font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-semibold leading-none text-foreground">{displayName}</p>
                <p className="text-xs leading-none text-muted-foreground truncate">{user?.email}</p>
                <span className="inline-block mt-1 w-fit rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                  {user?.role || "ADMIN"}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem asChild>
              <Link href="/admin/settings" className="flex items-center gap-2 text-xs py-2 cursor-pointer">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>Profile & General</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/admin/settings/security" className="flex items-center gap-2 text-xs py-2 cursor-pointer">
                <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                <span>Security & MFA</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border" />
            <DropdownMenuItem
              onClick={handleSignOut}
              className="flex items-center gap-2 text-xs py-2 text-rose-600 focus:text-rose-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
