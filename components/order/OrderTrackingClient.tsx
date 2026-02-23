"use client";

import { useState } from "react";
import { format } from "date-fns";
import {
    Package,
    Truck,
    CheckCircle2,
    Clock,
    MapPin,
    Phone,
    Mail,
    Calendar,
    XCircle,
} from "lucide-react";
import { OrderStatus } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import OrderStatusBadge from "./OrderStatusBadge";

interface OrderItem {
    id: string;
    name: string;
    sku: string | null;
    size: string | null;
    color: string | null;
    price: number;
    quantity: number;
    image: string | null;
}

interface TimelineItem {
    status: OrderStatus;
    label: string;
    description: string;
    timestamp: Date | null;
    completed: boolean;
}

interface Order {
    id: string;
    orderNumber: number;
    status: OrderStatus;
    isPaid: boolean;
    paymentId: string | null;
    trackingNumber: string | null;
    estimatedDelivery: Date | null;
    totalAmount: number;
    phone: string;
    createdAt: Date;
    shippingAddress: {
        name: string;
        phone: string;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
    };
    items: OrderItem[];
    timeline: TimelineItem[];
    user: {
        firstName: string;
        lastName: string | null;
        email: string;
    };
}

export default function OrderTrackingClient({ order }: { order: Order }) {
    const [isPrinting, setIsPrinting] = useState(false);

    const handlePrint = () => {
        setIsPrinting(true);
        window.print();
        setIsPrinting(false);
    };

    return (
        <div className="min-h-screen bg-stone-50 py-12">
            <div className="container mx-auto px-4 max-w-5xl">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h1 className="text-3xl font-serif font-bold text-stone-900">
                                Order #{order.orderNumber}
                            </h1>
                            <p className="text-stone-600 mt-1">
                                Placed on {format(new Date(order.createdAt), "MMMM dd, yyyy")}
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <OrderStatusBadge status={order.status} />
                            <Button
                                variant="outline"
                                onClick={handlePrint}
                                disabled={isPrinting}
                            >
                                Print Order
                            </Button>
                        </div>
                    </div>

                    {/* Tracking Number & Delivery Estimate */}
                    {(order.trackingNumber || order.estimatedDelivery) && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-4">
                            {order.trackingNumber && (
                                <div className="flex items-center gap-2">
                                    <Truck className="w-5 h-5 text-blue-600" />
                                    <div>
                                        <p className="text-sm text-stone-600">Tracking Number</p>
                                        <p className="font-semibold text-stone-900">
                                            {order.trackingNumber}
                                        </p>
                                    </div>
                                </div>
                            )}
                            {order.estimatedDelivery && (
                                <div className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-blue-600" />
                                    <div>
                                        <p className="text-sm text-stone-600">Estimated Delivery</p>
                                        <p className="font-semibold text-stone-900">
                                            {format(new Date(order.estimatedDelivery), "MMMM dd, yyyy")}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Timeline */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Order Timeline */}
                        <div className="bg-white rounded-lg border border-stone-200 p-6">
                            <h2 className="text-xl font-semibold text-stone-900 mb-6">
                                Order Timeline
                            </h2>

                            <div className="space-y-6">
                                {order.timeline.map((item, index) => (
                                    <div key={item.status} className="flex gap-4">
                                        {/* Icon */}
                                        <div className="flex flex-col items-center">
                                            <div
                                                className={`w-10 h-10 rounded-full flex items-center justify-center ${item.completed
                                                        ? item.status === "CANCELLED"
                                                            ? "bg-red-100"
                                                            : "bg-green-100"
                                                        : order.status === item.status
                                                            ? "bg-blue-100 animate-pulse"
                                                            : "bg-stone-100"
                                                    }`}
                                            >
                                                {item.status === "PENDING" && (
                                                    <Clock
                                                        className={`w-5 h-5 ${item.completed
                                                                ? "text-green-600"
                                                                : "text-stone-400"
                                                            }`}
                                                    />
                                                )}
                                                {item.status === "PROCESSING" && (
                                                    <Package
                                                        className={`w-5 h-5 ${item.completed
                                                                ? "text-green-600"
                                                                : order.status === item.status
                                                                    ? "text-blue-600"
                                                                    : "text-stone-400"
                                                            }`}
                                                    />
                                                )}
                                                {item.status === "SHIPPED" && (
                                                    <Truck
                                                        className={`w-5 h-5 ${item.completed
                                                                ? "text-green-600"
                                                                : order.status === item.status
                                                                    ? "text-blue-600"
                                                                    : "text-stone-400"
                                                            }`}
                                                    />
                                                )}
                                                {item.status === "DELIVERED" && (
                                                    <CheckCircle2
                                                        className={`w-5 h-5 ${item.completed
                                                                ? "text-green-600"
                                                                : "text-stone-400"
                                                            }`}
                                                    />
                                                )}
                                                {item.status === "CANCELLED" && (
                                                    <XCircle className="w-5 h-5 text-red-600" />
                                                )}
                                            </div>
                                            {index < order.timeline.length - 1 && (
                                                <div
                                                    className={`w-0.5 h-12 ${item.completed
                                                            ? "bg-green-300"
                                                            : "bg-stone-200"
                                                        }`}
                                                />
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 pb-4">
                                            <h3
                                                className={`font-semibold ${item.completed
                                                        ? "text-stone-900"
                                                        : order.status === item.status
                                                            ? "text-blue-600"
                                                            : "text-stone-400"
                                                    }`}
                                            >
                                                {item.label}
                                            </h3>
                                            <p className="text-sm text-stone-600 mt-1">
                                                {item.description}
                                            </p>
                                            {item.timestamp && (
                                                <p className="text-xs text-stone-500 mt-1">
                                                    {format(
                                                        new Date(item.timestamp),
                                                        "MMM dd, yyyy 'at' hh:mm a"
                                                    )}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Order Items */}
                        <div className="bg-white rounded-lg border border-stone-200 p-6">
                            <h2 className="text-xl font-semibold text-stone-900 mb-4">
                                Order Items
                            </h2>

                            <div className="space-y-4">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex gap-4">
                                        <div className="w-20 h-20 bg-stone-100 rounded-lg overflow-hidden flex-shrink-0">
                                            {item.image && (
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-medium text-stone-900">
                                                {item.name}
                                            </h3>
                                            {(item.size || item.color) && (
                                                <p className="text-sm text-stone-600 mt-1">
                                                    {item.size} {item.size && item.color && "•"}{" "}
                                                    {item.color}
                                                </p>
                                            )}
                                            <p className="text-sm text-stone-600 mt-1">
                                                Qty: {item.quantity}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-stone-900">
                                                ₹{(Number(item.price) * item.quantity).toLocaleString("en-IN")}
                                            </p>
                                            <p className="text-sm text-stone-600">
                                                ₹{Number(item.price).toLocaleString("en-IN")} each
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <Separator className="my-4" />

                            <div className="space-y-2">
                                <div className="flex justify-between text-base font-semibold">
                                    <span className="text-stone-900">Total</span>
                                    <span className="text-stone-900">
                                        ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-stone-600">Payment Status</span>
                                    <span
                                        className={`font-medium ${order.isPaid ? "text-green-600" : "text-amber-600"
                                            }`}
                                    >
                                        {order.isPaid ? "Paid" : "Pending"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Details */}
                    <div className="space-y-6">
                        {/* Shipping Address */}
                        <div className="bg-white rounded-lg border border-stone-200 p-6">
                            <h3 className="font-semibold text-stone-900 mb-4 flex items-center gap-2">
                                <MapPin className="w-5 h-5" />
                                Shipping Address
                            </h3>
                            <div className="text-sm text-stone-600 space-y-1">
                                <p className="font-medium text-stone-900">
                                    {order.shippingAddress.name}
                                </p>
                                <p>{order.shippingAddress.street}</p>
                                <p>
                                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                                    {order.shippingAddress.zipCode}
                                </p>
                                <p>{order.shippingAddress.country}</p>
                                <p className="flex items-center gap-2 mt-2">
                                    <Phone className="w-4 h-4" />
                                    {order.shippingAddress.phone}
                                </p>
                            </div>
                        </div>

                        {/* Customer Info */}
                        <div className="bg-white rounded-lg border border-stone-200 p-6">
                            <h3 className="font-semibold text-stone-900 mb-4">
                                Customer Information
                            </h3>
                            <div className="text-sm text-stone-600 space-y-2">
                                <p className="font-medium text-stone-900">
                                    {order.user.firstName} {order.user.lastName}
                                </p>
                                <p className="flex items-center gap-2">
                                    <Mail className="w-4 h-4" />
                                    {order.user.email}
                                </p>
                            </div>
                        </div>

                        {/* Need Help */}
                        <div className="bg-stone-100 rounded-lg p-6">
                            <h3 className="font-semibold text-stone-900 mb-2">Need Help?</h3>
                            <p className="text-sm text-stone-600 mb-4">
                                Contact our support team for any questions about your order.
                            </p>
                            <Button variant="outline" className="w-full">
                                Contact Support
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
