"use client";

import { OrderStatus } from "@prisma/client";

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
    const statusConfig = {
        PENDING: {
            label: "Pending",
            className: "bg-amber-100 text-amber-700 border-amber-200",
        },
        PROCESSING: {
            label: "Processing",
            className: "bg-blue-100 text-blue-700 border-blue-200",
        },
        SHIPPED: {
            label: "Shipped",
            className: "bg-purple-100 text-purple-700 border-purple-200",
        },
        DELIVERED: {
            label: "Delivered",
            className: "bg-green-100 text-green-700 border-green-200",
        },
        CANCELLED: {
            label: "Cancelled",
            className: "bg-red-100 text-red-700 border-red-200",
        },
    };

    const config = statusConfig[status] || statusConfig.PENDING;

    return (
        <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${config.className}`}
        >
            {config.label}
        </span>
    );
}
