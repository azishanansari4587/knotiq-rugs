import {
    Users,
    Eye,
    UserPlus,
    Activity,
    Monitor,
    Globe,
    Compass,
    ArrowUpRight,
    ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getAnalyticsData } from "@/actions/visitor-analytics";
import dynamicImport from "next/dynamic";

const VisitorChart = dynamicImport(
  () => import("./VisitorChart"),
  {
    loading: () => (
      <div className="h-[300px] rounded-xl border border-stone-200 bg-stone-50/50 animate-pulse flex items-center justify-center text-sm text-stone-400">
        Loading analytics charts...
      </div>
    ),
  }
);
import Link from "next/link";

export default async function AnalyticsPage() {
    const data = await getAnalyticsData();

    const statCards = [
        {
            title: "Total Visitors",
            value: data.stats.totalVisitors.toLocaleString(),
            icon: Users,
            gradient: "from-indigo-500 to-violet-600",
            iconBg: "bg-indigo-500/10 text-indigo-600",
        },
        {
            title: "Total Visits",
            value: data.stats.totalVisits.toLocaleString(),
            icon: Eye,
            gradient: "from-emerald-500 to-teal-600",
            iconBg: "bg-emerald-500/10 text-emerald-600",
        },
        {
            title: "Today's Visitors",
            value: data.stats.todayVisitors.toLocaleString(),
            icon: Activity,
            gradient: "from-amber-500 to-orange-600",
            iconBg: "bg-amber-500/10 text-amber-600",
        },
        {
            title: "Last 7 Days",
            value: data.stats.last7DaysVisitors.toLocaleString(),
            icon: UserPlus,
            gradient: "from-rose-500 to-pink-600",
            iconBg: "bg-rose-500/10 text-rose-600",
        },
    ];

    const breakdownColors = [
        "bg-indigo-500", "bg-violet-500", "bg-sky-500",
        "bg-emerald-500", "bg-amber-500", "bg-rose-500",
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="flex items-end justify-between">
                <div>
                    <h2 className="font-serif text-3xl font-bold text-stone-900 tracking-tight">
                        Website Analytics
                    </h2>
                    <p className="text-stone-500 mt-1 text-sm">
                        Visitor insights from your website traffic
                    </p>
                </div>
                <div className="hidden md:flex items-center gap-3">
                    <Link
                        href="https://analytics.google.com"
                        target="_blank"
                        className="inline-flex items-center gap-2 text-xs font-medium px-4 py-2 bg-white border border-stone-200 rounded-lg text-stone-600 hover:text-stone-900 hover:border-stone-300 transition-colors shadow-sm"
                    >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                            <path d="M20.5 20.5V7L16 2.5H5.5A2 2 0 003.5 4.5v16a2 2 0 002 2h13a2 2 0 002-2z" stroke="currentColor" strokeWidth="1.5" />
                            <path d="M8 15l3-4 3 2.5L17.5 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Open GA4
                        <ExternalLink className="w-3 h-3" />
                    </Link>
                    <Link
                        href="https://clarity.microsoft.com"
                        target="_blank"
                        className="inline-flex items-center gap-2 text-xs font-medium px-4 py-2 bg-white border border-stone-200 rounded-lg text-stone-600 hover:text-stone-900 hover:border-stone-300 transition-colors shadow-sm"
                    >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                        </svg>
                        Open Clarity
                        <ExternalLink className="w-3 h-3" />
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {statCards.map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                        <div key={i} className="group relative bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden">
                            <div className={cn("h-1 w-full bg-gradient-to-r", stat.gradient)} />
                            <div className="p-5">
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">{stat.title}</span>
                                    <div className={cn("p-2.5 rounded-xl", stat.iconBg)}>
                                        <Icon className="w-4 h-4" />
                                    </div>
                                </div>
                                <div className="text-3xl font-bold text-stone-900 font-serif tracking-tight">{stat.value}</div>
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
                        </div>
                    );
                })}
            </div>

            {/* Visitor Trend Chart */}
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
                <div className="p-6 pb-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-serif text-lg font-semibold text-stone-900">Visitor Trend</h3>
                            <p className="text-xs text-stone-400 mt-0.5">New visitors per day — last 14 days</p>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-stone-500 bg-stone-50 px-3 py-1.5 rounded-lg">
                            <div className="w-2.5 h-2.5 rounded-sm bg-gradient-to-b from-indigo-400 to-indigo-600" />
                            Visitors
                        </div>
                    </div>
                </div>
                <div className="px-2 pb-4">
                    <VisitorChart data={data.dailyTrend} height={340} />
                </div>
            </div>

            {/* Breakdowns Grid */}
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
                {/* Browser Breakdown */}
                <BreakdownCard
                    title="Browsers"
                    icon={Globe}
                    items={data.browserBreakdown}
                    colors={breakdownColors}
                    total={data.stats.totalVisitors}
                />

                {/* OS Breakdown */}
                <BreakdownCard
                    title="Operating Systems"
                    icon={Monitor}
                    items={data.osBreakdown}
                    colors={breakdownColors}
                    total={data.stats.totalVisitors}
                />

                {/* Device Breakdown */}
                <BreakdownCard
                    title="Devices"
                    icon={Compass}
                    items={data.deviceBreakdown}
                    colors={breakdownColors}
                    total={data.stats.totalVisitors}
                />
            </div>

            {/* Recent Visitors */}
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
                <div className="h-1 w-full bg-gradient-to-r from-indigo-500 to-violet-600" />
                <div className="p-6 pb-4 flex items-center justify-between">
                    <div>
                        <h3 className="font-serif text-lg font-semibold text-stone-900">Recent Visitors</h3>
                        <p className="text-xs text-stone-400 mt-0.5">Latest 10 visitor sessions</p>
                    </div>
                </div>
                <div className="px-4 pb-4 overflow-x-auto">
                    {data.recentVisitors.length === 0 ? (
                        <div className="flex flex-col items-center justify-center text-center py-8">
                            <div className="p-3 rounded-full bg-stone-50 mb-3">
                                <Users className="w-6 h-6 text-stone-300" />
                            </div>
                            <p className="text-sm font-medium text-stone-500">No visitors yet</p>
                            <p className="text-xs text-stone-400 mt-1">Visitor data will appear as traffic comes in.</p>
                        </div>
                    ) : (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-stone-100">
                                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-400">Device</th>
                                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-400">Browser</th>
                                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-400">OS</th>
                                    <th className="px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-stone-400">Visits</th>
                                    <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-stone-400">Last Seen</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-50">
                                {data.recentVisitors.map((visitor: any) => (
                                    <tr key={visitor.id} className="hover:bg-stone-50/60 transition-colors">
                                        <td className="px-4 py-3.5 text-sm text-stone-700">{visitor.device}</td>
                                        <td className="px-4 py-3.5 text-sm text-stone-700">{visitor.browser}</td>
                                        <td className="px-4 py-3.5 text-sm text-stone-700">{visitor.os}</td>
                                        <td className="px-4 py-3.5 text-center">
                                            <span className="inline-flex items-center px-2.5 py-1 text-[11px] font-semibold rounded-full bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60">
                                                {visitor.visits}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5 text-right text-sm text-stone-400">{visitor.lastVisit}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

// --- Reusable Breakdown Card ---
function BreakdownCard({
    title,
    icon: Icon,
    items,
    colors,
    total,
}: {
    title: string;
    icon: React.ComponentType<{ className?: string }>;
    items: { name: string; count: number }[];
    colors: string[];
    total: number;
}) {
    return (
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <div className="p-5 pb-3 flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-500/10">
                    <Icon className="w-4 h-4 text-indigo-600" />
                </div>
                <h3 className="font-serif text-base font-semibold text-stone-900">{title}</h3>
            </div>
            <div className="px-5 pb-5 space-y-3">
                {items.length === 0 ? (
                    <p className="text-xs text-stone-400 text-center py-4">No data yet</p>
                ) : (
                    items.map((item, i) => {
                        const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                        return (
                            <div key={item.name} className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className={cn("w-2.5 h-2.5 rounded-full", colors[i % colors.length])} />
                                        <span className="text-sm text-stone-700">{item.name}</span>
                                    </div>
                                    <span className="text-xs font-semibold text-stone-500">{pct}%</span>
                                </div>
                                <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                                    <div
                                        className={cn("h-full rounded-full transition-all duration-700", colors[i % colors.length])}
                                        style={{ width: `${pct}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
