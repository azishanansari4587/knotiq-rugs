"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
    ArrowLeft,
    Package,
    Truck,
    Calendar,
    Save,
    Mail,
    Phone,
    MapPin,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import OrderStatusBadge from "@/components/order/OrderStatusBadge";
import { updateOrderTracking, updateOrderStatus } from "@/actions/order-tracking";
import { OrderStatus } from "@prisma/client";
import Image from "next/image";

interface Order {
    id: string;
    orderNumber: number;
    status: OrderStatus;
    isPaid: boolean;
    trackingNumber: string | null;
    estimatedDelivery: Date | null;
    totalAmount: number;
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
    items: Array<{
        id: string;
        name: string;
        image: string | null;
        size: string | null;
        color: string | null;
        quantity: number;
        price: number;
    }>;
    user: {
        firstName: string;
        lastName: string | null;
        email: string;
    };
}

export default function AdminOrderDetailsClient({ order }: { order: Order }) {
    const router = useRouter();
    const [isUpdating, setIsUpdating] = useState(false);
    const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber || "");
    const [estimatedDelivery, setEstimatedDelivery] = useState(
        order.estimatedDelivery
            ? format(new Date(order.estimatedDelivery), "yyyy-MM-dd")
            : ""
    );
    const [orderStatus, setOrderStatus] = useState(order.status);

    const handleUpdateTracking = async () => {
        setIsUpdating(true);
        try {
            const result = await updateOrderTracking(order.id, {
                trackingNumber: trackingNumber || undefined,
                estimatedDelivery: estimatedDelivery
                    ? new Date(estimatedDelivery)
                    : undefined,
            });

            if (result.success) {
                toast.success("Tracking information updated successfully");
                router.refresh();
            } else {
                toast.error(result.error || "Failed to update tracking");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleUpdateStatus = async (newStatus: OrderStatus) => {
        setIsUpdating(true);
        try {
            const result = await updateOrderStatus(order.id, newStatus);

            if (result.success) {
                toast.success("Order status updated successfully");
                setOrderStatus(newStatus);
                router.refresh();
            } else {
                toast.error(result.error || "Failed to update status");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="p-8">
            {/* Header */}
            <div className="mb-8">
                <Link href="/admin/orders">
                    <Button variant="ghost" size="sm" className="mb-4">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Orders
                    </Button>
                </Link>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-serif font-bold text-stone-900">
                            Order #{order.orderNumber}
                        </h1>
                        <p className="text-stone-600 mt-1">
                            Placed on {format(new Date(order.createdAt), "MMMM dd, yyyy 'at' hh:mm a")}
                        </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Order Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Order Items */}
                    <div className="bg-white rounded-lg border border-stone-200 p-6">
                        <h2 className="text-xl font-semibold text-stone-900 mb-4">
                            Order Items
                        </h2>

                        <div className="space-y-4">
                            {order.items.map((item) => (
                                <div key={item.id} className="flex gap-4">
                                    <div className="w-20 h-20 bg-stone-100 rounded-lg overflow-hidden flex-shrink-0 relative">
                                        {item.image && (
                                            <Image
                                                src={item.image}
                                                alt={item.name}
                                                width={80}
                                                height={80}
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
                                            ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                                        </p>
                                        <p className="text-sm text-stone-600">
                                            ₹{item.price.toLocaleString("en-IN")} each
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

                    {/* Customer & Shipping Info */}
                    <div className="bg-white rounded-lg border border-stone-200 p-6">
                        <h2 className="text-xl font-semibold text-stone-900 mb-4">
                            Customer & Shipping Information
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="font-semibold text-stone-900 mb-3">
                                    Customer Details
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <p className="font-medium text-stone-900">
                                        {order.user.firstName} {order.user.lastName}
                                    </p>
                                    <p className="flex items-center gap-2 text-stone-600">
                                        <Mail className="w-4 h-4" />
                                        {order.user.email}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-stone-900 mb-3 flex items-center gap-2">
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
                        </div>
                    </div>
                </div>

                {/* Right Column - Management */}
                <div className="space-y-6">
                    {/* Update Status */}
                    <div className="bg-white rounded-lg border border-stone-200 p-6">
                        <h3 className="font-semibold text-stone-900 mb-4 flex items-center gap-2">
                            <Package className="w-5 h-5" />
                            Update Order Status
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="status">Order Status</Label>
                                <Select
                                    value={orderStatus}
                                    onValueChange={(value) => handleUpdateStatus(value as OrderStatus)}
                                    disabled={isUpdating}
                                >
                                    <SelectTrigger id="status" className="mt-1">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="PENDING">Pending</SelectItem>
                                        <SelectItem value="PROCESSING">Processing</SelectItem>
                                        <SelectItem value="SHIPPED">Shipped</SelectItem>
                                        <SelectItem value="DELIVERED">Delivered</SelectItem>
                                        <SelectItem value="CANCELLED">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    {/* Update Tracking */}
                    <div className="bg-white rounded-lg border border-stone-200 p-6">
                        <h3 className="font-semibold text-stone-900 mb-4 flex items-center gap-2">
                            <Truck className="w-5 h-5" />
                            Tracking Information
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="tracking">Tracking Number</Label>
                                <Input
                                    id="tracking"
                                    placeholder="Enter tracking number"
                                    value={trackingNumber}
                                    onChange={(e) => setTrackingNumber(e.target.value)}
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label htmlFor="delivery">Estimated Delivery</Label>
                                <div className="relative mt-1">
                                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 w-4 h-4" />
                                    <Input
                                        id="delivery"
                                        type="date"
                                        value={estimatedDelivery}
                                        onChange={(e) => setEstimatedDelivery(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>

                            <Button
                                onClick={handleUpdateTracking}
                                disabled={isUpdating}
                                className="w-full"
                            >
                                <Save className="w-4 h-4 mr-2" />
                                {isUpdating ? "Updating..." : "Update Tracking"}
                            </Button>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-stone-100 rounded-lg p-6">
                        <h3 className="font-semibold text-stone-900 mb-4">Quick Actions</h3>
                        <div className="space-y-2">
                            <Button variant="outline" className="w-full justify-start">
                                <Mail className="w-4 h-4 mr-2" />
                                Send Email to Customer
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                onClick={() => window.print()}
                            >
                                <Package className="w-4 h-4 mr-2" />
                                Print Order Details
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
