"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CheckCircle2, Package, MapPin, Calendar, CreditCard, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { verifyStripePayment } from "@/actions/checkout";

interface OrderItem {
    id: string;
    name: string;
    image: string | null;
    size: string | null;
    color: string | null;
    quantity: number;
    price: number;
}

interface ShippingAddress {
    name: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
}

interface Order {
    id: string;
    orderNumber: number;
    totalAmount: number;
    status: string;
    isPaid: boolean;
    createdAt: Date;
    items: OrderItem[];
    shippingAddress: ShippingAddress;
}

interface OrderSuccessClientProps {
    order: Order;
    paymentIntentId?: string;
    redirectStatus?: string;
}

export default function OrderSuccessClient({
    order,
    paymentIntentId,
    redirectStatus,
}: OrderSuccessClientProps) {
    const router = useRouter();
    const [currentOrder, setCurrentOrder] = useState<Order>(order);

    // If returning from Stripe redirect, run server verification via verified server action
    useEffect(() => {
        if (paymentIntentId && redirectStatus === "succeeded" && !currentOrder.isPaid) {
            verifyStripePayment({ paymentIntentId, orderId: currentOrder.id })
                .then((res) => {
                    if (res.success && res.isPaid) {
                        setCurrentOrder((prev) => ({
                            ...prev,
                            isPaid: true,
                            status: "PROCESSING",
                        }));
                        toast.success("Payment verified successfully!");
                    }
                })
                .catch(() => {
                    // Silently ignore or retry
                });
        }
    }, [paymentIntentId, redirectStatus, currentOrder.id, currentOrder.isPaid]);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "PENDING":
                return "bg-yellow-100 text-yellow-700 border-yellow-200";
            case "PROCESSING":
                return "bg-blue-100 text-blue-700 border-blue-200";
            case "SHIPPED":
                return "bg-purple-100 text-purple-700 border-purple-200";
            case "DELIVERED":
                return "bg-green-100 text-green-700 border-green-200";
            default:
                return "bg-stone-100 text-stone-700 border-stone-200";
        }
    };

    const estimatedDelivery = new Date(currentOrder.createdAt);
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 7);

    return (
        <div className="min-h-screen bg-stone-50 py-12">
            <div className="container mx-auto px-4 max-w-4xl">
                {/* Success Header */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-10 h-10 text-green-600" />
                    </div>
                    <h1 className="text-3xl font-serif font-bold text-stone-900 mb-2">
                        Order Placed Successfully!
                    </h1>
                    <p className="text-stone-600">
                        Thank you for your order. We&apos;ll send you a confirmation email shortly.
                    </p>
                </div>

                {/* Order Details Card */}
                <div className="bg-white rounded-lg border border-stone-200 p-6 mb-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-xl font-semibold text-stone-900">
                                Order #{currentOrder.orderNumber}
                            </h2>
                            <p className="text-sm text-stone-600 mt-1">
                                Placed on {format(new Date(currentOrder.createdAt), "dd MMM yyyy, hh:mm a")}
                            </p>
                        </div>
                        <Badge variant="outline" className={`text-sm px-4 py-2 ${getStatusBadge(currentOrder.status)}`}>
                            {currentOrder.status}
                        </Badge>
                    </div>

                    <Separator className="mb-6" />

                    {/* Order Info Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-stone-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Package className="w-5 h-5 text-stone-600" />
                            </div>
                            <div>
                                <p className="text-sm text-stone-600">Total Amount</p>
                                <p className="font-semibold text-stone-900">
                                    ₹{currentOrder.totalAmount.toLocaleString("en-IN")}
                                </p>
                                <p className="text-xs text-stone-600 mt-1">
                                    {currentOrder.isPaid ? "✓ Paid" : "Pay on Delivery"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-stone-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Calendar className="w-5 h-5 text-stone-600" />
                            </div>
                            <div>
                                <p className="text-sm text-stone-600">Estimated Delivery</p>
                                <p className="font-semibold text-stone-900">
                                    {format(estimatedDelivery, "dd MMM yyyy")}
                                </p>
                                <p className="text-xs text-stone-600 mt-1">7-10 business days</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-stone-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                <CreditCard className="w-5 h-5 text-stone-600" />
                            </div>
                            <div>
                                <p className="text-sm text-stone-600">Payment Status</p>
                                <p className="font-semibold text-stone-900">
                                    {currentOrder.isPaid ? "Completed" : "Pending"}
                                </p>
                                <p className="text-xs text-stone-600 mt-1">
                                    {currentOrder.isPaid ? "Payment received" : "Cash on delivery / awaiting confirmation"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <Separator className="mb-6" />

                    {/* Order Items */}
                    <div className="mb-6">
                        <h3 className="font-semibold text-stone-900 mb-4">Order Items</h3>
                        <div className="space-y-3">
                            {currentOrder.items.map((item) => (
                                <div key={item.id} className="flex gap-4 p-4 bg-stone-50 rounded-lg">
                                    <div className="w-20 h-20 bg-white rounded-lg overflow-hidden flex-shrink-0 relative">
                                        {item.image && (
                                            <Image
                                                src={item.image}
                                                alt={item.name}
                                                fill
                                                className="object-cover"
                                                sizes="80px"
                                            />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-stone-900">{item.name}</p>
                                        {(item.size || item.color) && (
                                            <p className="text-sm text-stone-600 mt-1">
                                                {item.size} {item.size && item.color && "•"} {item.color}
                                            </p>
                                        )}
                                        <p className="text-sm text-stone-600 mt-1">Quantity: {item.quantity}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-stone-900">
                                            ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                                        </p>
                                        <p className="text-sm text-stone-600 mt-1">
                                            ₹{item.price.toLocaleString("en-IN")} each
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <Separator className="mb-6" />

                    {/* Shipping Address */}
                    <div>
                        <h3 className="font-semibold text-stone-900 mb-4 flex items-center gap-2">
                            <MapPin className="w-5 h-5" />
                            Shipping Address
                        </h3>
                        <div className="p-4 bg-stone-50 rounded-lg">
                            <p className="font-medium text-stone-900">{currentOrder.shippingAddress.name}</p>
                            <p className="text-sm text-stone-600 mt-2">{currentOrder.shippingAddress.street}</p>
                            <p className="text-sm text-stone-600">
                                {currentOrder.shippingAddress.city}, {currentOrder.shippingAddress.state}{" "}
                                {currentOrder.shippingAddress.zipCode}
                            </p>
                            <p className="text-sm text-stone-600">{currentOrder.shippingAddress.country}</p>
                            <p className="text-sm text-stone-600 mt-2">
                                Phone: {currentOrder.shippingAddress.phone}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button
                        variant="outline"
                        onClick={() => router.push("/profile?tab=orders")}
                        className="w-full"
                    >
                        <Package className="mr-2 w-4 h-4" />
                        Track Order
                    </Button>
                    <Button
                        onClick={() => router.push("/")}
                        className="w-full bg-stone-900 hover:bg-stone-800"
                    >
                        Continue Shopping
                        <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                </div>

                {/* Help Text */}
                <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-900">
                        <strong>Need Help?</strong> If you have any questions about your order, please{" "}
                        <a href="/contact" className="underline hover:text-blue-700">
                            contact our support team
                        </a>
                        .
                    </p>
                </div>
            </div>
        </div>
    );
}
