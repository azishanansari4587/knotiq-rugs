"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    ShoppingBag,
    Tags,
    Palette,
    ShoppingCart,
    Users,
    UserCheck,
    Settings,
    Menu,
    X,
    FolderTree,
    Image as ImageIcon,
    Layers,
    Package,
    Briefcase,
    Mail,
    MessageSquare,
    ScrollText,
    BookOpen,
    FileText,
    DollarSign,
    BarChart3,
    MousePointerClick,
} from "lucide-react";
import { useState } from "react";

const routes = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        href: "/admin/dashboard",
        color: "text-sky-500",
    },
    {
        label: "Website Analytics",
        icon: BarChart3,
        href: "/admin/analytics",
        color: "text-indigo-500",
    },
    {
        label: "Microsoft Clarity",
        icon: MousePointerClick,
        href: "/admin/clarity",
        color: "text-violet-500",
    },
    {
        label: "Products",
        icon: ShoppingBag,
        href: "/admin/products",
        color: "text-violet-500",
    },
    {
        label: "Categories",
        icon: Tags,
        href: "/admin/categories",
        color: "text-pink-700",
    },
    {
        label: "Collections",
        icon: Palette,
        href: "/admin/collections",
        color: "text-amber-500",
    },
    {
        label: "Colors / Sizes",
        icon: Palette,
        href: "/admin/variants",
        color: "text-orange-700",
    },
    {
        label: "Inventory",
        icon: Package,
        href: "/admin/inventory",
        color: "text-teal-600",
    },
    {
        label: "Orders",
        icon: ShoppingCart,
        href: "/admin/orders",
        color: "text-emerald-500",
    },
    {
        label: "Customers",
        icon: Users,
        href: "/admin/customers",
        color: "text-indigo-700",
    },
    {
        label: "Artisans",
        icon: UserCheck,
        href: "/admin/artisans",
        color: "text-amber-400",
    },
    {
        label: "Projects",
        icon: Briefcase,
        href: "/admin/projects",
        color: "text-purple-600",
    },
    {
        label: "Subscribers",
        icon: Mail,
        href: "/admin/subscribers",
        color: "text-indigo-700",
    },
    {
        label: "Inquiries",
        icon: MessageSquare,
        href: "/admin/contact",
        color: "text-rose-600",
    },
    {
        label: "Custom Orders",
        icon: ScrollText,
        href: "/admin/custom-inquiries",
        color: "text-amber-600",
    },
    {
        label: "Wholesale Inquiries",
        icon: DollarSign,
        href: "/admin/wholesale-inquiries",
        color: "text-emerald-600",
    },
    {
        label: "Trade Program (B2B)",
        icon: Briefcase,
        href: "/admin/trade",
        color: "text-amber-600",
    },
    {
        label: "Catalogues",
        icon: BookOpen,
        href: "/admin/catalogues",
        color: "text-cyan-600",
    },
    {
        label: "Catalogue Requests",
        icon: FileText,
        href: "/admin/catalogues/requests",
        color: "text-sky-600",
    },
    {
        label: "Settings",
        icon: Settings,
        href: "/admin/settings",
        color: "text-gray-500",
    },
    {
        label: "Payment Settings",
        icon: DollarSign,
        href: "/admin/settings/payment",
        color: "text-gray-500",
    },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            {/* Mobile Trigger */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden fixed top-4 left-4 z-50 p-2 bg-black text-white rounded-md"
            >
                {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {/* Sidebar Container */}
            <div
                className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-gray-900 text-white transform transition-transform duration-200 ease-in-out md:translate-x-0
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}
            >
                <div className="flex flex-col h-full">
                    <div className="px-6 py-8 flex items-center justify-center">
                        <h1 className="text-2xl font-bold tracking-wider">KNOTIQ</h1>
                    </div>

                    <div className="flex-1 flex flex-col px-4 space-y-2 overflow-y-auto">
                        {routes.map((route) => (
                            <Link
                                key={route.href}
                                href={route.href}
                                onClick={() => setIsOpen(false)}
                                className={`flex items-center gap-x-3 px-4 py-3 rounded-lg transition-colors hover:bg-white/10 ${pathname === route.href
                                    ? "bg-white/10 text-white"
                                    : "text-gray-400"
                                    }`}
                            >
                                <route.icon
                                    className={`h-5 w-5 ${pathname === route.href ? route.color : ""}`}
                                />
                                <span className="font-medium text-sm">{route.label}</span>
                            </Link>
                        ))}
                    </div>

                    <div className="p-4 border-t border-gray-800">
                        <div className="px-4 py-3 text-xs text-gray-500 text-center">
                            &copy; 2026 Knotiq Admin
                        </div>
                    </div>
                </div>
            </div>

            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    className="md:hidden fixed inset-0 z-30 bg-black/50 backdrop-blur-sm"
                />
            )}
        </>
    );
}
