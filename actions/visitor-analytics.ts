"use server";

import { db } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth-session";

// --- Get full analytics data for the admin analytics page ---
export async function getAnalyticsData() {
    try {
        const session = await getCurrentSession();
        if (!session || session.role !== "ADMIN") {
            return {
                success: false,
                stats: {
                    totalVisitors: 0,
                    totalVisits: 0,
                    todayVisitors: 0,
                    last7DaysVisitors: 0,
                },
                browserBreakdown: [],
                osBreakdown: [],
                deviceBreakdown: [],
                dailyTrend: [],
                recentVisitors: [],
            };
        }

        const now = new Date();

        // --- Parallel queries ---
        const [
            totalVisitors,
            totalVisits,
            todayVisitors,
            last7DaysVisitors,
            browserBreakdown,
            osBreakdown,
            deviceBreakdown,
            dailyVisitors,
            recentVisitors,
        ] = await Promise.all([
            // Total unique visitors
            db.visitor.count(),
            // Total visits (sum of all visit counts)
            db.visitor.aggregate({ _sum: { visits: true } }),
            // Today's visitors
            db.visitor.count({
                where: {
                    lastVisit: {
                        gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
                    },
                },
            }),
            // Last 7 days new visitors
            db.visitor.count({
                where: {
                    createdAt: {
                        gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
                    },
                },
            }),
            // Browser breakdown
            db.visitor.groupBy({
                by: ["browser"],
                _count: { browser: true },
                orderBy: { _count: { browser: "desc" } },
                take: 6,
            }),
            // OS breakdown
            db.visitor.groupBy({
                by: ["os"],
                _count: { os: true },
                orderBy: { _count: { os: "desc" } },
                take: 6,
            }),
            // Device breakdown
            db.visitor.groupBy({
                by: ["device"],
                _count: { device: true },
                orderBy: { _count: { device: "desc" } },
                take: 6,
            }),
            // Daily visitor trend (last 14 days)
            getDailyVisitorTrend(),
            // Recent visitors (last 10)
            db.visitor.findMany({
                take: 10,
                orderBy: { lastVisit: "desc" },
                select: {
                    id: true,
                    device: true,
                    browser: true,
                    os: true,
                    visits: true,
                    lastVisit: true,
                    ipAddress: true,
                    createdAt: true,
                },
            }),
        ]);

        return {
            success: true,
            stats: {
                totalVisitors,
                totalVisits: totalVisits._sum.visits || 0,
                todayVisitors,
                last7DaysVisitors,
            },
            browserBreakdown: browserBreakdown.map((b) => ({
                name: b.browser || "Unknown",
                count: b._count.browser,
            })),
            osBreakdown: osBreakdown.map((o) => ({
                name: o.os || "Unknown",
                count: o._count.os,
            })),
            deviceBreakdown: deviceBreakdown.map((d) => ({
                name: d.device || "Unknown",
                count: d._count.device,
            })),
            dailyTrend: dailyVisitors,
            recentVisitors: recentVisitors.map((v) => ({
                id: v.id,
                device: v.device || "Unknown",
                browser: v.browser || "Unknown",
                os: v.os || "Unknown",
                visits: v.visits,
                lastVisit: formatRelativeDate(v.lastVisit),
                ip: v.ipAddress || "Unknown",
            })),
        };
    } catch (error) {
        console.error("Analytics data fetch error:", error);
        return {
            success: false,
            stats: {
                totalVisitors: 0,
                totalVisits: 0,
                todayVisitors: 0,
                last7DaysVisitors: 0,
            },
            browserBreakdown: [],
            osBreakdown: [],
            deviceBreakdown: [],
            dailyTrend: [],
            recentVisitors: [],
        };
    }
}

// --- Get dashboard-level analytics (lightweight) ---
export async function getDashboardAnalytics() {
    try {
        const session = await getCurrentSession();
        if (!session || session.role !== "ADMIN") {
            return { dailyTrend: [], todayVisitors: 0, totalVisitors: 0 };
        }

        const dailyTrend = await getDailyVisitorTrend();
        const todayVisitors = await db.visitor.count({
            where: {
                lastVisit: {
                    gte: new Date(new Date().setHours(0, 0, 0, 0)),
                },
            },
        });
        const totalVisitors = await db.visitor.count();

        return { dailyTrend, todayVisitors, totalVisitors };
    } catch {
        return { dailyTrend: [], todayVisitors: 0, totalVisitors: 0 };
    }
}

// --- Helper: daily new visitors for the last 14 days ---
async function getDailyVisitorTrend() {
    const days: { date: string; visitors: number }[] = [];
    const now = new Date();

    for (let i = 13; i >= 0; i--) {
        const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i, 23, 59, 59);

        const count = await db.visitor.count({
            where: {
                createdAt: { gte: dayStart, lte: dayEnd },
            },
        });

        days.push({
            date: dayStart.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
            visitors: count,
        });
    }

    return days;
}

function formatRelativeDate(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}
