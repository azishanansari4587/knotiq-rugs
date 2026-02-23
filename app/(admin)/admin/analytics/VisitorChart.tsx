"use client";

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";

interface VisitorChartProps {
    data: { date: string; visitors: number }[];
    height?: number;
}

export default function VisitorChart({ data, height = 300 }: VisitorChartProps) {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                    <linearGradient id="visitorGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#a8a29e" }}
                    dy={8}
                />
                <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#a8a29e" }}
                    allowDecimals={false}
                />
                <Tooltip
                    contentStyle={{
                        background: "rgba(28, 25, 23, 0.92)",
                        backdropFilter: "blur(12px)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: "12px",
                        padding: "10px 14px",
                        boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
                    }}
                    labelStyle={{ color: "#a8a29e", fontSize: 11, marginBottom: 4 }}
                    itemStyle={{ color: "#e7e5e4", fontSize: 13, fontWeight: 600 }}
                    cursor={{ stroke: "#6366f1", strokeWidth: 1, strokeDasharray: "4 4" }}
                    formatter={(value: number | undefined) => [`${value ?? 0} visitors`, "Visitors"]}
                />
                <Area
                    type="monotone"
                    dataKey="visitors"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    fill="url(#visitorGradient)"
                    dot={false}
                    activeDot={{
                        r: 5,
                        fill: "#6366f1",
                        stroke: "#fff",
                        strokeWidth: 2,
                    }}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}
