import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Mail,
  AlertTriangle,
  Bell,
  MessageSquare,
  Paintbrush,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getDashboardData } from "@/actions/dashboard";
import { getDashboardAnalytics } from "@/actions/visitor-analytics";
import RevenueChart from "./RevenueChart";
import VisitorChart from "../analytics/VisitorChart";
import Link from "next/link";
import { BarChart3 } from "lucide-react";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DashboardPage() {
  const [data, visitorData] = await Promise.all([
    getDashboardData(),
    getDashboardAnalytics(),
  ]);

  const statsCards = [
    {
      title: "Total Revenue",
      value: `₹${data.stats.totalRevenue.toLocaleString("en-IN")}`,
      change: data.stats.revenueChange,
      icon: DollarSign,
      gradient: "from-emerald-500 to-teal-600",
      iconBg: "bg-emerald-500/10 text-emerald-600",
    },
    {
      title: "Total Orders",
      value: data.stats.totalOrders.toLocaleString(),
      change: data.stats.ordersChange,
      icon: ShoppingBag,
      gradient: "from-violet-500 to-purple-600",
      iconBg: "bg-violet-500/10 text-violet-600",
    },
    {
      title: "Active Customers",
      value: data.stats.totalCustomers.toLocaleString(),
      change: data.stats.customersChange,
      icon: Users,
      gradient: "from-amber-500 to-orange-600",
      iconBg: "bg-amber-500/10 text-amber-600",
    },
    {
      title: "Products In Stock",
      value: data.stats.productsInStock.toLocaleString(),
      change: `${data.stats.productsInStock} active products`,
      icon: Package,
      gradient: "from-sky-500 to-blue-600",
      iconBg: "bg-sky-500/10 text-sky-600",
    },
  ];

  // Status color mappings
  const contactStatusColor: Record<string, string> = {
    UNREAD: "bg-red-50 text-red-700 ring-1 ring-red-200/60",
    READ: "bg-sky-50 text-sky-700 ring-1 ring-sky-200/60",
    REPLIED: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60",
  };

  const inquiryStatusColor: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/60",
    CONTACTED: "bg-sky-50 text-sky-700 ring-1 ring-sky-200/60",
    QUOTED: "bg-violet-50 text-violet-700 ring-1 ring-violet-200/60",
    APPROVED: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60",
    IN_PRODUCTION: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/60",
    COMPLETED: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60",
    CANCELLED: "bg-red-50 text-red-600 ring-1 ring-red-200/60",
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Page Header */}
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 tracking-tight">
            Dashboard
          </h2>
          <p className="text-stone-500 mt-1 text-sm">
            Welcome back! Here&apos;s an overview of your store.
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs text-stone-400 bg-stone-50 px-3 py-1.5 rounded-full border border-stone-100">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Live data
        </div>
      </div>

      {/* --- STATS GRID --- */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          const isPositive = stat.change.startsWith("+");
          return (
            <div
              key={index}
              className="group relative bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
            >
              {/* Top gradient accent bar */}
              <div className={cn("h-1 w-full bg-gradient-to-r", stat.gradient)} />

              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                    {stat.title}
                  </span>
                  <div className={cn("p-2.5 rounded-xl", stat.iconBg)}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <div className="text-3xl font-bold text-stone-900 font-serif tracking-tight">
                  {stat.value}
                </div>

                <div className="flex items-center gap-1.5 mt-3">
                  {stat.change.includes("%") && (
                    isPositive ? (
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <TrendingDown className="w-3.5 h-3.5 text-red-500" />
                    )
                  )}
                  <p className={cn(
                    "text-xs font-medium",
                    stat.change.includes("%")
                      ? isPositive ? "text-emerald-600" : "text-red-500"
                      : "text-stone-400"
                  )}>
                    {stat.change}
                  </p>
                </div>
              </div>

              {/* Subtle shimmer on hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 pointer-events-none" />
            </div>
          );
        })}
      </div>

      {/* --- ROW 1: Revenue Chart + Recent Orders --- */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-7">
        {/* --- REVENUE CHART --- */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div className="p-6 pb-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900">
                  Revenue Trend
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  Monthly revenue for the last 7 months
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-stone-500 bg-stone-50 px-3 py-1.5 rounded-lg">
                <div className="w-2.5 h-2.5 rounded-sm bg-gradient-to-b from-stone-400 to-stone-900" />
                Revenue
              </div>
            </div>
          </div>
          <div className="h-[340px] w-full px-2 pb-4">
            <RevenueChart data={data.revenueChart} />
          </div>
        </div>

        {/* --- RECENT ORDERS --- */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 pb-4 flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-semibold text-stone-900">
                Recent Orders
              </h3>
              <p className="text-xs text-stone-400 mt-0.5">
                {data.stats.totalOrders} total orders placed
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-stone-500 hover:text-stone-900 flex items-center gap-1 transition-colors"
            >
              View all
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1 overflow-auto px-2 pb-4">
            {data.recentOrders.length === 0 ? (
              <EmptyState icon={ShoppingBag} title="No orders yet" description="Orders will appear here once customers start purchasing." />
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-100">
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-400">Customer</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-400">Status</th>
                    <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-stone-400">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50">
                  {data.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-stone-50/60 transition-colors duration-150">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-stone-800 text-sm">{order.customer}</p>
                        <p className="text-[11px] text-stone-400 mt-0.5 truncate max-w-[140px]">{order.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={cn(
                          "inline-flex items-center px-2.5 py-1 text-[11px] font-semibold rounded-full",
                          order.status === "DELIVERED" && "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60",
                          order.status === "PROCESSING" && "bg-amber-50 text-amber-700 ring-1 ring-amber-200/60",
                          order.status === "SHIPPED" && "bg-sky-50 text-sky-700 ring-1 ring-sky-200/60",
                          order.status === "CANCELLED" && "bg-red-50 text-red-600 ring-1 ring-red-200/60",
                          order.status === "PENDING" && "bg-stone-100 text-stone-600 ring-1 ring-stone-200/60"
                        )}>
                          {order.status.charAt(0) + order.status.slice(1).toLowerCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <span className="font-semibold text-stone-800 font-serif text-sm">{order.amount}</span>
                        <p className="text-[11px] text-stone-400 mt-0.5">{order.date}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* --- ROW 2: Low Stock Warning + Contact Inquiries --- */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {/* --- LOW STOCK ALERT --- */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          {/* Warning gradient bar */}
          <div className="h-1 w-full bg-gradient-to-r from-red-500 to-amber-500" />
          <div className="p-6 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-red-500/10">
                <AlertTriangle className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900">
                  Low Stock Alert
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  Products with stock ≤ 5 units
                </p>
              </div>
            </div>
            <Link
              href="/admin/inventory"
              className="text-xs font-medium text-stone-500 hover:text-stone-900 flex items-center gap-1 transition-colors"
            >
              Manage inventory
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="px-4 pb-4">
            {data.lowStockProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-8 px-4">
                <div className="p-3 rounded-full bg-emerald-50 mb-3">
                  <Package className="w-6 h-6 text-emerald-500" />
                </div>
                <p className="text-sm font-medium text-stone-600">All stocked up! 🎉</p>
                <p className="text-xs text-stone-400 mt-1">No products are running low.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {data.lowStockProducts.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-center justify-between p-3.5 rounded-xl border transition-colors",
                      item.stock === 0
                        ? "bg-red-50/50 border-red-200/60"
                        : "bg-amber-50/30 border-amber-200/40 hover:bg-amber-50/50"
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-stone-800 text-sm truncate">
                        {item.productName}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] text-stone-400">
                          {item.color} · {item.size}
                        </span>
                        <span className="text-[11px] text-stone-300">·</span>
                        <span className="text-[11px] text-stone-400 font-mono">
                          {item.sku}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-3 shrink-0">
                      {item.stock === 0 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full bg-red-100 text-red-700 ring-1 ring-red-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          OUT OF STOCK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-full bg-amber-100 text-amber-800 ring-1 ring-amber-200">
                          <AlertTriangle className="w-3 h-3" />
                          {item.stock} left
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* --- CONTACT INQUIRIES (EMAILS) --- */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div className="h-1 w-full bg-gradient-to-r from-rose-500 to-pink-600" />
          <div className="p-6 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/10 relative">
                <Mail className="w-4 h-4 text-rose-600" />
                {data.stats.unreadContactsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 text-[9px] font-bold bg-red-500 text-white rounded-full flex items-center justify-center">
                    {data.stats.unreadContactsCount}
                  </span>
                )}
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900">
                  Contact Inquiries
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  {data.stats.unreadContactsCount} unread messages
                </p>
              </div>
            </div>
            <Link
              href="/admin/contact"
              className="text-xs font-medium text-stone-500 hover:text-stone-900 flex items-center gap-1 transition-colors"
            >
              View all
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="px-4 pb-4">
            {data.contactInquiries.length === 0 ? (
              <EmptyState icon={Mail} title="No inquiries" description="Contact inquiries will appear here." />
            ) : (
              <div className="space-y-2">
                {data.contactInquiries.map((c) => (
                  <div key={c.id} className="flex items-center justify-between p-3.5 rounded-xl border border-stone-100 hover:bg-stone-50/60 transition-colors">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-stone-800 text-sm truncate">{c.name}</p>
                        {c.status === "UNREAD" && (
                          <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-stone-400 mt-0.5 truncate">{c.email}</p>
                    </div>
                    <div className="flex items-center gap-2 ml-3 shrink-0">
                      <span className="hidden sm:inline-flex text-[11px] text-stone-400">{c.date}</span>
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-1 text-[11px] font-semibold rounded-full",
                        contactStatusColor[c.status] || "bg-stone-100 text-stone-600"
                      )}>
                        {c.status.charAt(0) + c.status.slice(1).toLowerCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- ROW 3: Custom Inquiries + Subscribers --- */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-7">
        {/* --- CUSTOM INQUIRIES --- */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div className="h-1 w-full bg-gradient-to-r from-indigo-500 to-violet-600" />
          <div className="p-6 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 relative">
                <Paintbrush className="w-4 h-4 text-indigo-600" />
                {data.stats.pendingInquiriesCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 text-[9px] font-bold bg-indigo-500 text-white rounded-full flex items-center justify-center">
                    {data.stats.pendingInquiriesCount}
                  </span>
                )}
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900">
                  Custom Rug Inquiries
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  {data.stats.pendingInquiriesCount} pending requests
                </p>
              </div>
            </div>
            <Link
              href="/admin/custom-inquiries"
              className="text-xs font-medium text-stone-500 hover:text-stone-900 flex items-center gap-1 transition-colors"
            >
              View all
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="px-4 pb-4">
            {data.customInquiries.length === 0 ? (
              <EmptyState icon={Paintbrush} title="No custom inquiries" description="Custom rug requests will appear here." />
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-stone-100">
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-400">Customer</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-400">Timeline</th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-stone-400">Status</th>
                    <th className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-stone-400">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50">
                  {data.customInquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-stone-50/60 transition-colors duration-150">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-stone-800 text-sm">{inq.name}</p>
                        <p className="text-[11px] text-stone-400 mt-0.5 truncate max-w-[150px]">{inq.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-sm text-stone-600">{inq.timeline}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={cn(
                          "inline-flex items-center px-2.5 py-1 text-[11px] font-semibold rounded-full",
                          inquiryStatusColor[inq.status] || "bg-stone-100 text-stone-600"
                        )}>
                          {inq.status.replace("_", " ").charAt(0) + inq.status.replace("_", " ").slice(1).toLowerCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right text-sm text-stone-400">{inq.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* --- LATEST SUBSCRIBERS --- */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
          <div className="h-1 w-full bg-gradient-to-r from-teal-500 to-cyan-600" />
          <div className="p-6 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-teal-500/10">
                <Bell className="w-4 h-4 text-teal-600" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900">
                  Latest Subscribers
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">Newsletter signups</p>
              </div>
            </div>
            <Link
              href="/admin/subscribers"
              className="text-xs font-medium text-stone-500 hover:text-stone-900 flex items-center gap-1 transition-colors"
            >
              View all
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="px-4 pb-4">
            {data.latestSubscribers.length === 0 ? (
              <EmptyState icon={Bell} title="No subscribers yet" description="Subscribers will appear as they sign up." />
            ) : (
              <div className="space-y-2">
                {data.latestSubscribers.map((sub) => (
                  <div
                    key={sub.id}
                    className="group flex items-center justify-between p-3.5 rounded-xl border border-stone-100 hover:bg-teal-50/30 hover:border-teal-200/50 transition-all duration-200"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {sub.email.charAt(0).toUpperCase()}
                      </div>
                      <p className="text-sm font-medium text-stone-700 truncate">
                        {sub.email}
                      </p>
                    </div>
                    <span className="text-[11px] text-stone-400 shrink-0 ml-2">
                      {sub.date}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- ROW 4: Visitor Analytics --- */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 to-violet-600" />
        <div className="p-6 pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-500/10">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900">
                  Visitor Analytics
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  {visitorData.todayVisitors} visitors today · {visitorData.totalVisitors.toLocaleString()} total
                </p>
              </div>
            </div>
            <Link
              href="/admin/analytics"
              className="text-xs font-medium text-stone-500 hover:text-stone-900 flex items-center gap-1 transition-colors"
            >
              Full analytics
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
        <div className="px-2 pb-4">
          <VisitorChart data={visitorData.dailyTrend} height={260} />
        </div>
      </div>
    </div>
  );
}

// --- Reusable Empty State Component ---
function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-8 px-4">
      <div className="p-3 rounded-full bg-stone-50 mb-3">
        <Icon className="w-6 h-6 text-stone-300" />
      </div>
      <p className="text-sm font-medium text-stone-500">{title}</p>
      <p className="text-xs text-stone-400 mt-1">{description}</p>
    </div>
  );
}