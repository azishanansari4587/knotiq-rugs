"use server";

import { db } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth-session";

export async function getDashboardData() {
    try {
        const session = await getCurrentSession();
        if (!session || session.role !== "ADMIN") {
            return {
                success: false,
                stats: {
                    totalRevenue: 0,
                    totalOrders: 0,
                    totalCustomers: 0,
                    productsInStock: 0,
                    revenueChange: "0%",
                    ordersChange: "0%",
                    customersChange: "0%",
                    pendingInquiriesCount: 0,
                    unreadContactsCount: 0,
                },
                revenueChart: [],
                recentOrders: [],
                contactInquiries: [],
                customInquiries: [],
                lowStockProducts: [],
                latestSubscribers: [],
            };
        }

        const now = new Date();
        const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

        // --- Parallel DB Queries ---
        const [
            totalRevenueResult,
            prevMonthRevenueResult,
            totalOrders,
            prevMonthOrders,
            totalCustomers,
            prevMonthCustomers,
            productsInStock,
            recentOrders,
            monthlyRevenue,
            // New sections
            contactInquiries,
            customInquiries,
            lowStockVariants,
            latestSubscribers,
            pendingInquiriesCount,
            unreadContactsCount,
        ] = await Promise.all([
            // Total Revenue (all time, paid orders)
            db.order.aggregate({
                _sum: { totalAmount: true },
                where: { isPaid: true },
            }),
            // Previous month revenue
            db.order.aggregate({
                _sum: { totalAmount: true },
                where: {
                    isPaid: true,
                    createdAt: { gte: prevMonthStart, lte: prevMonthEnd },
                },
            }),
            // Total orders count
            db.order.count(),
            // Previous month orders count
            db.order.count({
                where: {
                    createdAt: { gte: prevMonthStart, lte: prevMonthEnd },
                },
            }),
            // Active customers
            db.user.count({ where: { role: "CUSTOMER" } }),
            // Previous month new customers
            db.user.count({
                where: {
                    role: "CUSTOMER",
                    createdAt: { gte: prevMonthStart, lte: prevMonthEnd },
                },
            }),
            // Products in stock (not archived)
            db.product.count({ where: { isArchived: false } }),
            // Recent 5 orders
            db.order.findMany({
                take: 5,
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    orderNumber: true,
                    totalAmount: true,
                    status: true,
                    createdAt: true,
                    user: {
                        select: {
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                },
            }),
            // Monthly revenue for the last 7 months
            getMonthlyRevenue(),
            // --- NEW: Contact Inquiries (latest 5) ---
            db.contactInquiry.findMany({
                take: 5,
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                    inquiryType: true,
                    status: true,
                    createdAt: true,
                },
            }),
            // --- NEW: Custom Inquiries (latest 5) ---
            db.customInquiry.findMany({
                take: 5,
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    status: true,
                    timeline: true,
                    createdAt: true,
                },
            }),
            // --- NEW: Low Stock Variants (stock <= 5) ---
            db.productVariant.findMany({
                where: { stock: { lte: 5 } },
                take: 8,
                orderBy: { stock: "asc" },
                select: {
                    id: true,
                    sku: true,
                    size: true,
                    color: true,
                    stock: true,
                    product: {
                        select: {
                            name: true,
                            slug: true,
                        },
                    },
                },
            }),
            // --- NEW: Latest Subscribers ---
            db.subscriber.findMany({
                take: 6,
                orderBy: { createdAt: "desc" },
                where: { isActive: true },
                select: {
                    id: true,
                    email: true,
                    createdAt: true,
                },
            }),
            // --- NEW: Pending custom inquiries count ---
            db.customInquiry.count({ where: { status: "PENDING" } }),
            // --- NEW: Unread contact inquiries count ---
            db.contactInquiry.count({ where: { status: "UNREAD" } }),
        ]);

        // --- Calculate current month values ---
        const currentMonthOrdersCount = await db.order.count({
            where: { createdAt: { gte: currentMonthStart } },
        });
        const currentMonthCustomersCount = await db.user.count({
            where: {
                role: "CUSTOMER",
                createdAt: { gte: currentMonthStart },
            },
        });
        const currentMonthRevenue = await db.order.aggregate({
            _sum: { totalAmount: true },
            where: {
                isPaid: true,
                createdAt: { gte: currentMonthStart },
            },
        });

        // --- Percentage Changes ---
        const prevRevNum = Number(prevMonthRevenueResult._sum.totalAmount || 0);
        const currRevNum = Number(currentMonthRevenue._sum.totalAmount || 0);
        const revenueChange = prevRevNum > 0
            ? (((currRevNum - prevRevNum) / prevRevNum) * 100).toFixed(1)
            : currRevNum > 0 ? "+100" : "0";

        const ordersChange = prevMonthOrders > 0
            ? (((currentMonthOrdersCount - prevMonthOrders) / prevMonthOrders) * 100).toFixed(1)
            : currentMonthOrdersCount > 0 ? "+100" : "0";

        const customersChange = prevMonthCustomers > 0
            ? (((currentMonthCustomersCount - prevMonthCustomers) / prevMonthCustomers) * 100).toFixed(1)
            : currentMonthCustomersCount > 0 ? "+100" : "0";

        const totalRevenue = Number(totalRevenueResult._sum.totalAmount || 0);

        return {
            success: true,
            stats: {
                totalRevenue,
                totalOrders,
                totalCustomers,
                productsInStock,
                revenueChange: `${Number(revenueChange) >= 0 ? "+" : ""}${revenueChange}% from last month`,
                ordersChange: `${Number(ordersChange) >= 0 ? "+" : ""}${ordersChange}% from last month`,
                customersChange: `${Number(customersChange) >= 0 ? "+" : ""}${customersChange}% from last month`,
                pendingInquiriesCount,
                unreadContactsCount,
            },
            revenueChart: monthlyRevenue,
            recentOrders: recentOrders.map((order) => ({
                id: order.id,
                orderNumber: order.orderNumber,
                customer: `${order.user.firstName} ${order.user.lastName || ""}`.trim(),
                email: order.user.email,
                amount: `₹${Number(order.totalAmount).toLocaleString("en-IN")}`,
                status: order.status,
                date: formatRelativeDate(order.createdAt),
            })),
            contactInquiries: contactInquiries.map((c) => ({
                id: c.id,
                name: `${c.firstName} ${c.lastName}`,
                email: c.email,
                type: c.inquiryType,
                status: c.status,
                date: formatRelativeDate(c.createdAt),
            })),
            customInquiries: customInquiries.map((c) => ({
                id: c.id,
                name: c.name,
                email: c.email,
                phone: c.phone,
                status: c.status,
                timeline: c.timeline,
                date: formatRelativeDate(c.createdAt),
            })),
            lowStockProducts: lowStockVariants.map((v) => ({
                id: v.id,
                sku: v.sku,
                productName: v.product.name,
                productSlug: v.product.slug,
                size: v.size,
                color: v.color,
                stock: v.stock,
            })),
            latestSubscribers: latestSubscribers.map((s) => ({
                id: s.id,
                email: s.email,
                date: formatRelativeDate(s.createdAt),
            })),
        };
    } catch (error) {
        console.error("Dashboard data fetch error:", error);
        return {
            success: false,
            stats: {
                totalRevenue: 0,
                totalOrders: 0,
                totalCustomers: 0,
                productsInStock: 0,
                revenueChange: "N/A",
                ordersChange: "N/A",
                customersChange: "N/A",
                pendingInquiriesCount: 0,
                unreadContactsCount: 0,
            },
            revenueChart: [],
            recentOrders: [],
            contactInquiries: [],
            customInquiries: [],
            lowStockProducts: [],
            latestSubscribers: [],
        };
    }
}

// --- Helper: Get monthly revenue for last 7 months ---
async function getMonthlyRevenue() {
    const months: { name: string; total: number }[] = [];
    const now = new Date();
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    for (let i = 6; i >= 0; i--) {
        const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);

        const result = await db.order.aggregate({
            _sum: { totalAmount: true },
            where: {
                isPaid: true,
                createdAt: { gte: start, lte: end },
            },
        });

        months.push({
            name: monthNames[start.getMonth()],
            total: Number(result._sum.totalAmount || 0),
        });
    }

    return months;
}

// --- Helper: Relative date formatter ---
function formatRelativeDate(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
