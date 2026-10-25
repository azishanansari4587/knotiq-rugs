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
import StatusBadge from "@/components/admin/ui/StatusBadge";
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
        <div className="space-y-6">
            {/* Header */}
            <div className="space-y-3">
                <Link href="/admin/orders">
                    <Button variant="ghost" size="sm" className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground">
                        <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                        Back to Orders
                    </Button>
                </Link>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Order <span className="num">#{order.orderNumber}</span>
                        </h1>
                        <p className="text-sm text-muted-foreground mt-0.5">
                            Placed on {format(new Date(order.createdAt), "MMMM dd, yyyy 'at' hh:mm a")}
                        </p>
                    </div>
                    <StatusBadge status={order.status} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Order Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Order Items */}
                    <div className="bg-card rounded-lg border border-border p-5 shadow-2xs">
                        <h2 className="text-base font-semibold text-foreground mb-4">
                            Order Items
                        </h2>

                        <div className="space-y-4">
                            {order.items.map((item) => (
                                <div key={item.id} className="flex gap-4 items-center">
                                    <div className="w-16 h-16 bg-muted rounded-md overflow-hidden shrink-0 relative border border-border">
                                        {item.image && (
                                            <Image
                                                src={item.image}
                                                alt={item.name}
                                                width={64}
                                                height={64}
                                                className="w-full h-full object-cover"
                                            />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-medium text-foreground text-sm truncate">
                                            {item.name}
                                        </h3>
                                        {(item.size || item.color) && (
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {item.size} {item.size && item.color && "•"}{" "}
                                                {item.color}
                                            </p>
                                        )}
                                        <p className="text-xs text-muted-foreground mt-0.5 num">
                                            Qty: {item.quantity}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-foreground text-sm num">
                                            ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                                        </p>
                                        <p className="text-xs text-muted-foreground num">
                                            ₹{item.price.toLocaleString("en-IN")} each
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Separator className="my-4" />

                        <div className="space-y-2">
                            <div className="flex justify-between text-sm font-semibold">
                                <span className="text-foreground">Total</span>
                                <span className="text-foreground num">
                                    ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm items-center">
                                <span className="text-muted-foreground text-xs">Payment Status</span>
                                <StatusBadge status={order.isPaid ? "PAID" : "PENDING"} />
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
                                <h3 className="font-semibold text-foreground mb-3 text-sm">
                                    Customer Details
                                </h3>
                                <div className="space-y-1.5 text-sm">
                                    <p className="font-medium text-foreground">
                                        {order.user.firstName} {order.user.lastName}
                                    </p>
                                    <p className="flex items-center gap-2 text-muted-foreground text-xs">
                                        <Mail className="w-3.5 h-3.5" />
                                        {order.user.email}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-foreground mb-3 text-sm flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4 text-muted-foreground" />
                                    Shipping Address
                                </h3>
                                <div className="text-sm text-muted-foreground space-y-0.5">
                                    <p className="font-medium text-foreground">
                                        {order.shippingAddress.name}
                                    </p>
                                    <p>{order.shippingAddress.street}</p>
                                    <p>
                                        {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                                        {order.shippingAddress.zipCode}
                                    </p>
                                    <p>{order.shippingAddress.country}</p>
                                    <p className="flex items-center gap-1.5 mt-1 text-xs">
                                        <Phone className="w-3.5 h-3.5" />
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
                    <div className="bg-card rounded-lg border border-border p-5 shadow-2xs">
                        <h3 className="font-semibold text-foreground mb-4 text-sm flex items-center gap-2">
                            <Package className="w-4 h-4 text-muted-foreground" />
                            Update Order Status
                        </h3>

                        <div className="space-y-3">
                            <div>
                                <Label htmlFor="status" className="text-xs text-muted-foreground">Order Status</Label>
                                <Select
                                    value={orderStatus}
                                    onValueChange={(value) => handleUpdateStatus(value as OrderStatus)}
                                    disabled={isUpdating}
                                >
                                    <SelectTrigger id="status" className="mt-1 h-9 text-sm">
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
                    <div className="bg-card rounded-lg border border-border p-5 shadow-2xs">
                        <h3 className="font-semibold text-foreground mb-4 text-sm flex items-center gap-2">
                            <Truck className="w-4 h-4 text-muted-foreground" />
                            Tracking Information
                        </h3>

                        <div className="space-y-3">
                            <div>
                                <Label htmlFor="tracking" className="text-xs text-muted-foreground">Tracking Number</Label>
                                <Input
                                    id="tracking"
                                    placeholder="Enter tracking number"
                                    value={trackingNumber}
                                    onChange={(e) => setTrackingNumber(e.target.value)}
                                    className="mt-1 h-9 text-sm num"
                                />
                            </div>

                            <div>
                                <Label htmlFor="delivery" className="text-xs text-muted-foreground">Estimated Delivery</Label>
                                <div className="relative mt-1">
                                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                    <Input
                                        id="delivery"
                                        type="date"
                                        value={estimatedDelivery}
                                        onChange={(e) => setEstimatedDelivery(e.target.value)}
                                        className="pl-9 h-9 text-sm num"
                                    />
                                </div>
                            </div>

                            <Button
                                onClick={handleUpdateTracking}
                                disabled={isUpdating}
                                size="sm"
                                className="w-full h-9 mt-1"
                            >
                                <Save className="w-3.5 h-3.5 mr-1.5" />
                                {isUpdating ? "Updating..." : "Update Tracking"}
                            </Button>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-muted rounded-lg p-5 border border-border">
                        <h3 className="font-semibold text-foreground mb-3 text-sm">Quick Actions</h3>
                        <div className="space-y-2">
                            <Button variant="outline" size="sm" className="w-full justify-start h-9 text-xs">
                                <Mail className="w-3.5 h-3.5 mr-2" />
                                Send Email to Customer
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full justify-start h-9 text-xs"
                                onClick={() => window.print()}
                            >
                                <Package className="w-3.5 h-3.5 mr-2" />
                                Print Order Details
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
