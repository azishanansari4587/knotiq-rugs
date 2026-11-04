"use client";

import { useState } from "react";
import Link from "next/link";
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
    FileText,
    ExternalLink,
    Building2,
    Copy,
    Check,
    ShieldCheck,
} from "lucide-react";
import { OrderStatus } from "@prisma/client";
import { toast } from "sonner";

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
    paymentProvider?: string | null;
    paymentStatus?: string;
    currency?: string;
    incoterm?: string | null;
    trackingNumber: string | null;
    estimatedDelivery: Date | null;
    totalAmount: number;
    subtotal?: number;
    shippingTotal?: number;
    taxTotal?: number;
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

function formatMoney(amount: number, currency: string = "INR") {
    const isZeroDecimal = ["JPY", "KRW"].includes(currency.toUpperCase());
    try {
        return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
            style: "currency",
            currency: currency.toUpperCase(),
            maximumFractionDigits: isZeroDecimal ? 0 : 2,
            minimumFractionDigits: isZeroDecimal ? 0 : 2,
        }).format(amount);
    } catch {
        return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
    }
}

export default function OrderTrackingClient({ order }: { order: Order }) {
    const [isPrinting, setIsPrinting] = useState(false);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const currency = order.currency || "INR";

    const handlePrint = () => {
        setIsPrinting(true);
        window.print();
        setIsPrinting(false);
    };

    const handleCopy = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(label);
        toast.success(`Copied ${label} to clipboard`);
        setTimeout(() => setCopiedField(null), 2500);
    };

    const isWirePending = order.paymentProvider === "wire" && !order.isPaid;

    return (
        <div className="min-h-screen bg-stone-50 py-12">
            <div className="container mx-auto px-4 max-w-5xl">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                        <div>
                            <h1 className="text-3xl font-serif font-bold text-stone-900">
                                Order #{order.orderNumber}
                            </h1>
                            <p className="text-stone-600 mt-1 text-sm">
                                Placed on {format(new Date(order.createdAt), "MMMM dd, yyyy")} • Terms:{" "}
                                <span className="font-semibold text-stone-800">{order.incoterm || "DAP"}</span>
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <OrderStatusBadge status={order.status} />

                            <Link href={`/api/orders/${order.id}/invoice`} target="_blank">
                                <Button variant="default" className="bg-stone-900 hover:bg-stone-800 text-white text-xs h-9">
                                    <FileText className="w-3.5 h-3.5 mr-1.5" />
                                    Download Tax Invoice
                                </Button>
                            </Link>

                            <Button
                                variant="outline"
                                onClick={handlePrint}
                                disabled={isPrinting}
                                className="text-xs h-9"
                            >
                                Print Summary
                            </Button>
                        </div>
                    </div>

                    {/* Tracking Number & Delivery Estimate */}
                    {(order.trackingNumber || order.estimatedDelivery) && (
                        <div className="bg-emerald-50 border border-emerald-200/80 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                {order.trackingNumber && (
                                    <div className="flex items-center gap-2.5">
                                        <Truck className="w-5 h-5 text-emerald-700" />
                                        <div>
                                            <p className="text-xs text-stone-600">AWB / Courier Tracking</p>
                                            <p className="font-mono font-bold text-stone-900 text-sm">
                                                {order.trackingNumber}
                                            </p>
                                        </div>
                                    </div>
                                )}
                                {order.estimatedDelivery && (
                                    <div className="flex items-center gap-2.5 pl-4 border-l border-emerald-200">
                                        <Calendar className="w-5 h-5 text-emerald-700" />
                                        <div>
                                            <p className="text-xs text-stone-600">Estimated Delivery Date</p>
                                            <p className="font-semibold text-stone-900 text-sm">
                                                {format(new Date(order.estimatedDelivery), "MMMM dd, yyyy")}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-medium">
                                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                                <span>100% Insured Door-to-Door Transit Guarantee</span>
                            </div>
                        </div>
                    )}

                    {/* Bank Wire Pending Proforma Notice */}
                    {isWirePending && (
                        <div className="mt-4 p-5 rounded-lg border-2 border-stone-900 bg-stone-100/90 space-y-3">
                            <div className="flex items-center gap-2 text-stone-900 font-serif font-bold text-base">
                                <Building2 className="w-5 h-5 text-stone-800" />
                                Proforma Invoice Ready — Awaiting Bank Wire Transfer
                            </div>
                            <p className="text-xs text-stone-600 leading-relaxed">
                                Your rug inventory is currently reserved. Please transfer{" "}
                                <span className="font-bold text-stone-900">
                                    {formatMoney(order.totalAmount, currency)}
                                </span>{" "}
                                to the Knotiq Rugs Atelier institutional account below. We dispatch upon credit receipt.
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 bg-white p-3.5 rounded border border-stone-200 text-xs">
                                <div>
                                    <span className="text-stone-500 block text-[11px]">Beneficiary Name</span>
                                    <div className="flex items-center justify-between pr-2">
                                        <span className="font-semibold text-stone-900">Knotiq Rugs Private Limited</span>
                                        <button onClick={() => handleCopy("Knotiq Rugs Private Limited", "Beneficiary")} className="text-stone-400 hover:text-stone-800">
                                            {copiedField === "Beneficiary" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-stone-500 block text-[11px]">HDFC Account Number</span>
                                    <div className="flex items-center justify-between pr-2">
                                        <span className="font-mono font-bold text-stone-900">50200088924102</span>
                                        <button onClick={() => handleCopy("50200088924102", "Account Number")} className="text-stone-400 hover:text-stone-800">
                                            {copiedField === "Account Number" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-stone-500 block text-[11px]">Transfer Reference</span>
                                    <div className="flex items-center justify-between pr-2">
                                        <span className="font-mono font-bold text-amber-900 bg-amber-100 px-1 rounded">Order #{order.orderNumber}</span>
                                        <button onClick={() => handleCopy(`Order #${order.orderNumber}`, "Reference")} className="text-stone-400 hover:text-stone-800">
                                            {copiedField === "Reference" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <span className="text-stone-500 block text-[11px]">IFSC Code (Domestic India)</span>
                                    <span className="font-mono font-semibold text-stone-900">HDFC0001942</span>
                                </div>

                                <div>
                                    <span className="text-stone-500 block text-[11px]">SWIFT / BIC (International)</span>
                                    <span className="font-mono font-semibold text-stone-900">HDFCINBB</span>
                                </div>

                                <div>
                                    <span className="text-stone-500 block text-[11px]">Bank Branch</span>
                                    <span className="text-stone-800">Bhadohi Main Branch, Carpet City, UP</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Milestone Plan Tracker Card */}
                    {Boolean((order as any).paymentPlan) && (
                        <div className="mt-4 p-5 rounded-lg border border-stone-200 bg-white space-y-4">
                            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                                <div>
                                    <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 font-semibold">
                                        Atelier Milestone Plan
                                    </span>
                                    <h3 className="font-serif text-lg font-medium text-stone-900 mt-0.5">
                                        3-Stage Payment Progression
                                    </h3>
                                </div>
                                <div className="text-right text-xs">
                                    <span className="text-stone-500 block">Balance Remaining</span>
                                    <span className="font-semibold text-stone-900">
                                        {(() => {
                                            const plan = (order as any).paymentPlan;
                                            const paidCents = (plan?.installments || [])
                                                .filter((i: any) => i.status === "PAID")
                                                .reduce((sum: number, i: any) => sum + (i.amountCents || 0), 0);
                                            const remainingCents = Math.max(0, (plan?.totalCents || 0) - paidCents);
                                            return formatMoney(remainingCents / 100, currency);
                                        })()}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {(((order as any).paymentPlan.installments || []) as any[]).map((inst: any) => {
                                    const isDue = inst.status === "DUE";
                                    const isPaid = inst.status === "PAID";
                                    return (
                                        <div
                                            key={inst.id}
                                            className={`p-3.5 rounded-md border text-xs ${
                                                isPaid
                                                    ? "border-emerald-300 bg-emerald-50/50"
                                                    : isDue
                                                    ? "border-amber-400 bg-amber-50/40"
                                                    : "border-stone-200 bg-stone-50"
                                            }`}
                                        >
                                            <div className="flex justify-between items-center mb-1.5">
                                                <span className="font-mono text-[11px] text-stone-500">
                                                    Stage {inst.stage} ({inst.percent}%)
                                                </span>
                                                {isPaid ? (
                                                    <span className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1">
                                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> Settled
                                                    </span>
                                                ) : isDue ? (
                                                    <span className="text-[11px] font-semibold text-amber-800 flex items-center gap-1">
                                                        <Clock className="w-3.5 h-3.5 text-amber-700" /> Due Now
                                                    </span>
                                                ) : (
                                                    <span className="text-[11px] text-stone-500">Scheduled</span>
                                                )}
                                            </div>
                                            <div className="font-serif text-base font-semibold text-stone-900">
                                                {formatMoney(Number(inst.amountDecimal), currency)}
                                            </div>
                                            <p className="text-[11px] text-stone-500 mt-1">
                                                {inst.stage === 1 && "Atelier Deposit"}
                                                {inst.stage === 2 && "Pre-Dispatch Settlement"}
                                                {inst.stage === 3 && "7 Days Post-Delivery"}
                                            </p>
                                            {isDue && inst.paymentLinkToken && (
                                                <div className="mt-2.5">
                                                    <Link
                                                        href={`/checkout/milestone/${inst.paymentLinkToken}`}
                                                        className="inline-block w-full py-1.5 text-center bg-stone-900 text-stone-50 rounded text-[11px] uppercase tracking-wider font-medium hover:bg-stone-800 transition-colors"
                                                    >
                                                        Pay Stage {inst.stage}
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {(() => {
                                const plan = (order as any).paymentPlan;
                                const stage2 = (plan?.installments || []).find((i: any) => i.stage === 2);
                                const isStage2Paid = stage2?.status === "PAID";
                                if (plan && !isStage2Paid) {
                                    return (
                                        <div className="p-3 rounded bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                                            <Clock className="w-4 h-4 shrink-0 text-amber-700" />
                                            <span>
                                                <strong>Dispatch Notice:</strong> Rugs are held at weaving atelier until Stage 2 (40%) dispatch payment is cleared.
                                            </span>
                                        </div>
                                    );
                                }
                                return null;
                            })()}
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Timeline & Items */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Order Timeline */}
                        <div className="bg-white rounded-lg border border-stone-200 p-6">
                            <h2 className="text-xl font-semibold text-stone-900 mb-6">
                                Crafting & Fulfillment Timeline
                            </h2>

                            <div className="space-y-6">
                                {order.timeline.map((item, index) => (
                                    <div key={item.status} className="flex gap-4">
                                        {/* Icon */}
                                        <div className="flex flex-col items-center">
                                            <div
                                                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                    item.completed
                                                        ? item.status === "CANCELLED"
                                                            ? "bg-red-100"
                                                            : "bg-emerald-100 text-emerald-800"
                                                        : order.status === item.status
                                                            ? "bg-blue-100 text-blue-800 animate-pulse"
                                                            : "bg-stone-100 text-stone-400"
                                                }`}
                                            >
                                                {item.status === "PENDING" && <Clock className="w-5 h-5" />}
                                                {item.status === "PROCESSING" && <Package className="w-5 h-5" />}
                                                {item.status === "SHIPPED" && <Truck className="w-5 h-5" />}
                                                {item.status === "DELIVERED" && <CheckCircle2 className="w-5 h-5" />}
                                                {item.status === "CANCELLED" && <XCircle className="w-5 h-5 text-red-600" />}
                                            </div>
                                            {index < order.timeline.length - 1 && (
                                                <div
                                                    className={`w-0.5 h-12 ${
                                                        item.completed ? "bg-emerald-300" : "bg-stone-200"
                                                    }`}
                                                />
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 pb-4">
                                            <h3
                                                className={`font-semibold ${
                                                    item.completed
                                                        ? "text-stone-900"
                                                        : order.status === item.status
                                                            ? "text-blue-600"
                                                            : "text-stone-400"
                                                }`}
                                            >
                                                {item.label}
                                            </h3>
                                            <p className="text-sm text-stone-600 mt-1">{item.description}</p>
                                            {item.timestamp && (
                                                <p className="text-xs text-stone-500 mt-1">
                                                    {format(new Date(item.timestamp), "MMM dd, yyyy 'at' hh:mm a")}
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
                                Order Rugs ({order.items.length})
                            </h2>

                            <div className="space-y-4">
                                {order.items.map((item) => (
                                    <div key={item.id} className="flex gap-4 items-center">
                                        <div className="w-20 h-20 bg-stone-100 rounded-lg overflow-hidden flex-shrink-0">
                                            {item.image && (
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-medium text-stone-900 text-sm truncate">{item.name}</h3>
                                            {(item.size || item.color) && (
                                                <p className="text-xs text-stone-600 mt-1">
                                                    {[item.size, item.color].filter(Boolean).join(" • ")}
                                                </p>
                                            )}
                                            <p className="text-xs text-stone-500 mt-1">Qty: {item.quantity}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-stone-900 text-sm">
                                                {formatMoney(Number(item.price) * item.quantity, currency)}
                                            </p>
                                            <p className="text-xs text-stone-500">
                                                {formatMoney(Number(item.price), currency)} each
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <Separator className="my-4" />

                            <div className="space-y-2">
                                <div className="flex justify-between text-base font-semibold">
                                    <span className="text-stone-900">Total Due</span>
                                    <span className="text-stone-900">{formatMoney(order.totalAmount, currency)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-stone-600">Payment Status</span>
                                    <span
                                        className={`font-medium ${
                                            order.isPaid ? "text-emerald-600 font-semibold" : "text-amber-600"
                                        }`}
                                    >
                                        {order.isPaid ? "Paid & Certified" : order.paymentStatus || "Pending"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Shipping & Concierge Help */}
                    <div className="space-y-6">
                        {/* Shipping Address */}
                        <div className="bg-white rounded-lg border border-stone-200 p-6">
                            <h3 className="font-semibold text-stone-900 mb-4 flex items-center gap-2">
                                <MapPin className="w-5 h-5 text-stone-500" />
                                Shipping Destination
                            </h3>
                            <div className="text-sm text-stone-600 space-y-1">
                                <p className="font-medium text-stone-900">{order.shippingAddress.name}</p>
                                <p>{order.shippingAddress.street}</p>
                                <p>
                                    {[order.shippingAddress.city, order.shippingAddress.state, order.shippingAddress.zipCode]
                                        .filter(Boolean)
                                        .join(", ")}
                                </p>
                                <p className="font-semibold text-stone-900">{order.shippingAddress.country}</p>
                                <p className="flex items-center gap-2 mt-2 text-xs">
                                    <Phone className="w-4 h-4 text-stone-400" />
                                    {order.shippingAddress.phone}
                                </p>
                            </div>
                        </div>

                        {/* Customer Info */}
                        <div className="bg-white rounded-lg border border-stone-200 p-6">
                            <h3 className="font-semibold text-stone-900 mb-4">Patron Details</h3>
                            <div className="text-sm text-stone-600 space-y-2">
                                <p className="font-medium text-stone-900">
                                    {order.user.firstName} {order.user.lastName}
                                </p>
                                <p className="flex items-center gap-2 text-xs">
                                    <Mail className="w-4 h-4 text-stone-400" />
                                    {order.user.email}
                                </p>
                            </div>
                        </div>

                        {/* Concierge Help */}
                        <div className="bg-stone-100 rounded-lg p-6">
                            <h3 className="font-semibold text-stone-900 mb-2">Atelier Concierge</h3>
                            <p className="text-xs text-stone-600 mb-4 leading-relaxed">
                                Need custom crating coordination, loom status photos, or delivery scheduling? Our concierge team is available 7 days a week.
                            </p>
                            <Link href="/contact" className="w-full">
                                <Button variant="outline" className="w-full bg-white hover:bg-stone-50 text-xs">
                                    Contact Concierge Desk
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
