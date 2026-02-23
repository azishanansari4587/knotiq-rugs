"use client";

import {
    Bar,
    BarChart,
    ResponsiveContainer,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
} from "recharts";

interface RevenueChartProps {
    data: { name: string; total: number }[];
}

export default function RevenueChart({ data }: RevenueChartProps) {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barCategoryGap="20%">
                <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#78716c" stopOpacity={1} />
                        <stop offset="100%" stopColor="#1c1917" stopOpacity={1} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
                <XAxis
                    dataKey="name"
                    stroke="#a8a29e"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    dy={8}
                />
                <YAxis
                    stroke="#a8a29e"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                    dx={-4}
                />
                <Tooltip
                    cursor={{ fill: "rgba(28, 25, 23, 0.04)" }}
                    contentStyle={{
                        backgroundColor: "rgba(255,255,255,0.95)",
                        backdropFilter: "blur(12px)",
                        border: "1px solid #e7e5e4",
                        borderRadius: "12px",
                        boxShadow: "0 8px 32px rgba(0,0,0,0.08)",
                        padding: "12px 16px",
                    }}
                    itemStyle={{ color: "#1c1917", fontWeight: 600 }}
                    labelStyle={{ color: "#78716c", marginBottom: "4px", fontSize: "12px" }}
                    formatter={(value: number | undefined) => [`₹${(value ?? 0).toLocaleString("en-IN")}`, "Revenue"]}
                />
                <Bar
                    dataKey="total"
                    fill="url(#barGradient)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={48}
                />
            </BarChart>
        </ResponsiveContainer>
    );
}
