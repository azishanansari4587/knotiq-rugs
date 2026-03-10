"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Package, User, Mail, Phone, Calendar, FileText, Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { updateWholesaleInquiryStatus } from "@/actions/wholesale-inquiry";

interface WholesaleInquiryDetailsClientProps {
    inquiry: {
        id: string;
        userId: string;
        status: string;
        items: Array<{
            productId: string;
            productName: string;
            variantId?: string;
            size?: string;
            color?: string;
            quantity: number;
            basePrice: number;
        }>;
        userInfo: {
            name: string;
            email: string;
            phone: string;
        };
        notes: string | null;
        adminNotes: string | null;
        createdAt: Date;
        updatedAt: Date;
        user: {
            firstName: string;
            lastName: string;
            email: string;
            phone: string | null;
        };
    };
}

export default function WholesaleInquiryDetailsClient({ inquiry }: WholesaleInquiryDetailsClientProps) {
    const router = useRouter();
    const [status, setStatus] = useState(inquiry.status);
    const [adminNotes, setAdminNotes] = useState(inquiry.adminNotes || "");
    const [isUpdating, setIsUpdating] = useState(false);

    // Helper function to get status badge styling
    const getStatusBadge = (status: string) => {
        switch (status) {
            case "PENDING":
                return "bg-yellow-100 text-yellow-700 border-yellow-200";
            case "REVIEWED":
                return "bg-blue-100 text-blue-700 border-blue-200";
            case "QUOTED":
                return "bg-purple-100 text-purple-700 border-purple-200";
            case "ACCEPTED":
                return "bg-green-100 text-green-700 border-green-200";
            case "REJECTED":
                return "bg-red-100 text-red-700 border-red-200";
            default:
                return "bg-stone-100 text-stone-700 border-stone-200";
        }
    };

    // Calculate total items
    const totalItems = inquiry.items.reduce((sum, item) => sum + item.quantity, 0);

    // Handle status update
    const handleUpdateStatus = async () => {
        setIsUpdating(true);

        try {
            const result = await updateWholesaleInquiryStatus(
                inquiry.id,
                status as any,
                adminNotes.trim() || undefined
            );

            if (result.success) {
                toast.success(result.message || "Status updated successfully");
                router.refresh();
            } else {
                toast.error(result.error || "Failed to update status");
            }
        } catch (error) {
            console.error("Error updating status:", error);
            toast.error("Something went wrong");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-6 p-8 pt-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/admin/wholesale-inquiries">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <div>
                            <h2 className="text-3xl font-serif font-medium text-stone-900">
                                Wholesale Inquiry Details
                            </h2>
                            <p className="text-stone-500 mt-1">
                                Inquiry ID: {inquiry.id.slice(0, 8)}...
                            </p>
                        </div>
                    </div>
                    <Badge
                        variant="outline"
                        className={`text-sm px-4 py-2 ${getStatusBadge(status)}`}
                    >
                        {status}
                    </Badge>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Customer & Items Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Customer Information */}
                        <div className="bg-white border border-stone-200 rounded-lg p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <User className="h-5 w-5 text-stone-600" />
                                <h3 className="text-lg font-semibold text-stone-900">
                                    Customer Information
                                </h3>
                            </div>
                            <Separator className="mb-4" />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-stone-500 mb-1">Name</p>
                                    <p className="font-medium text-stone-900">
                                        {inquiry.user.firstName} {inquiry.user.lastName}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-stone-500 mb-1">Email</p>
                                    <div className="flex items-center gap-2">
                                        <Mail className="h-4 w-4 text-stone-400" />
                                        <a
                                            href={`mailto:${inquiry.user.email}`}
                                            className="text-blue-600 hover:underline"
                                        >
                                            {inquiry.user.email}
                                        </a>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm text-stone-500 mb-1">Phone</p>
                                    <div className="flex items-center gap-2">
                                        <Phone className="h-4 w-4 text-stone-400" />
                                        <p className="text-stone-900">
                                            {inquiry.user.phone || "Not provided"}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm text-stone-500 mb-1">Submitted</p>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-stone-400" />
                                        <p className="text-stone-900">
                                            {format(new Date(inquiry.createdAt), "dd MMM yyyy, hh:mm a")}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Cart Items */}
                        <div className="bg-white border border-stone-200 rounded-lg p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <Package className="h-5 w-5 text-stone-600" />
                                    <h3 className="text-lg font-semibold text-stone-900">
                                        Requested Items
                                    </h3>
                                </div>
                                <Badge variant="outline" className="text-sm">
                                    {totalItems} {totalItems === 1 ? "item" : "items"}
                                </Badge>
                            </div>
                            <Separator className="mb-4" />
                            <div className="space-y-3">
                                {inquiry.items.map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between p-4 bg-stone-50 rounded-lg border border-stone-200"
                                    >
                                        <div className="flex-1">
                                            <p className="font-medium text-stone-900">
                                                {item.productName}
                                            </p>
                                            {item.size && item.color && (
                                                <p className="text-sm text-stone-600 mt-1">
                                                    {item.size} • {item.color}
                                                </p>
                                            )}
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-stone-900">
                                                Qty: {item.quantity}
                                            </p>
                                            <p className="text-sm text-stone-500">
                                                ₹{item.basePrice.toLocaleString("en-IN")} each
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Customer Notes */}
                        {inquiry.notes && (
                            <div className="bg-white border border-stone-200 rounded-lg p-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <FileText className="h-5 w-5 text-stone-600" />
                                    <h3 className="text-lg font-semibold text-stone-900">
                                        Customer Notes
                                    </h3>
                                </div>
                                <Separator className="mb-4" />
                                <p className="text-stone-700 whitespace-pre-wrap">
                                    {inquiry.notes}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Right Column - Status Management */}
                    <div className="lg:col-span-1">
                        <div className="bg-white border border-stone-200 rounded-lg p-6 sticky top-24">
                            <h3 className="text-lg font-semibold text-stone-900 mb-4">
                                Manage Inquiry
                            </h3>
                            <Separator className="mb-4" />

                            {/* Status Selector */}
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="status" className="text-sm text-stone-700">
                                        Status
                                    </Label>
                                    <Select value={status} onValueChange={setStatus}>
                                        <SelectTrigger id="status" className="mt-1">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="PENDING">Pending</SelectItem>
                                            <SelectItem value="REVIEWED">Reviewed</SelectItem>
                                            <SelectItem value="QUOTED">Quoted</SelectItem>
                                            <SelectItem value="ACCEPTED">Accepted</SelectItem>
                                            <SelectItem value="REJECTED">Rejected</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Admin Notes */}
                                <div>
                                    <Label htmlFor="admin-notes" className="text-sm text-stone-700">
                                        Admin Notes (Internal)
                                    </Label>
                                    <Textarea
                                        id="admin-notes"
                                        placeholder="Add internal notes about this inquiry..."
                                        value={adminNotes}
                                        onChange={(e) => setAdminNotes(e.target.value)}
                                        rows={6}
                                        className="mt-1 resize-none"
                                    />
                                </div>

                                {/* Update Button */}
                                <Button
                                    onClick={handleUpdateStatus}
                                    disabled={isUpdating}
                                    className="w-full bg-stone-900 hover:bg-stone-800"
                                >
                                    {isUpdating ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Updating...
                                        </>
                                    ) : (
                                        "Update Inquiry"
                                    )}
                                </Button>

                                <Separator className="my-4" />

                                {/* Quick Actions */}
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-stone-700 mb-2">
                                        Quick Actions
                                    </p>
                                    <a href={`mailto:${inquiry.user.email}`}>
                                        <Button variant="outline" size="sm" className="w-full">
                                            <Mail className="mr-2 h-4 w-4" />
                                            Email Customer
                                        </Button>
                                    </a>
                                    {inquiry.user.phone && (
                                        <a href={`tel:${inquiry.user.phone}`}>
                                            <Button variant="outline" size="sm" className="w-full">
                                                <Phone className="mr-2 h-4 w-4" />
                                                Call Customer
                                            </Button>
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
