"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Package, User, Mail, Phone, Calendar, FileText, Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { Button } from "@/components/ui/button";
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
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Link href="/admin/wholesale-inquiries">
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-foreground">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            Wholesale Inquiry Details
                        </h1>
                        <p className="text-sm text-muted-foreground mt-1 num">
                            Inquiry ID: {inquiry.id.slice(0, 8)}...
                        </p>
                    </div>
                </div>
                <StatusBadge status={status} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Customer & Items Info */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Customer Information */}
                    <div className="bg-card border border-border rounded-[var(--radius-card,0.5rem)] p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <h2 className="text-base font-semibold text-foreground">
                                Customer Information
                            </h2>
                        </div>
                        <Separator className="mb-4" />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Name</p>
                                <p className="text-sm font-medium text-foreground">
                                    {inquiry.user.firstName} {inquiry.user.lastName}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Email</p>
                                <div className="flex items-center gap-2">
                                    <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                                    <a
                                        href={`mailto:${inquiry.user.email}`}
                                        className="text-sm text-foreground/90 hover:underline"
                                    >
                                        {inquiry.user.email}
                                    </a>
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Phone</p>
                                <div className="flex items-center gap-2">
                                    <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                                    <p className="text-sm text-foreground num">
                                        {inquiry.user.phone || "Not provided"}
                                    </p>
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">Submitted</p>
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                    <p className="text-sm text-muted-foreground num">
                                        {format(new Date(inquiry.createdAt), "dd MMM yyyy, hh:mm a")}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Cart Items */}
                    <div className="bg-card border border-border rounded-[var(--radius-card,0.5rem)] p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Package className="h-4 w-4 text-muted-foreground" />
                                <h2 className="text-base font-semibold text-foreground">
                                    Requested Items
                                </h2>
                            </div>
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs border border-border bg-muted/40 text-muted-foreground num">
                                {totalItems} {totalItems === 1 ? "item" : "items"}
                            </span>
                        </div>
                        <Separator className="mb-4" />
                        <div className="space-y-3">
                            {inquiry.items.map((item, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between p-4 bg-muted/20 rounded-md border border-border"
                                >
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-foreground">
                                            {item.productName}
                                        </p>
                                        {item.size && item.color && (
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {item.size} • {item.color}
                                            </p>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-semibold text-foreground num">
                                            Qty: {item.quantity}
                                        </p>
                                        <p className="text-xs text-muted-foreground num">
                                            ₹{item.basePrice.toLocaleString("en-IN")} each
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Customer Notes */}
                    {inquiry.notes && (
                        <div className="bg-card border border-border rounded-[var(--radius-card,0.5rem)] p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                <h2 className="text-base font-semibold text-foreground">
                                    Customer Notes
                                </h2>
                            </div>
                            <Separator className="mb-4" />
                            <p className="text-sm text-foreground/80 whitespace-pre-wrap">
                                {inquiry.notes}
                            </p>
                        </div>
                    )}
                </div>

                {/* Right Column - Status Management */}
                <div className="lg:col-span-1">
                    <div className="bg-card border border-border rounded-[var(--radius-card,0.5rem)] p-6 sticky top-24">
                        <h2 className="text-base font-semibold text-foreground mb-4">
                            Manage Inquiry
                        </h2>
                        <Separator className="mb-4" />

                        {/* Status Selector */}
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="status" className="text-xs font-medium text-muted-foreground">
                                    Status
                                </Label>
                                <Select value={status} onValueChange={setStatus}>
                                    <SelectTrigger id="status" className="mt-1 bg-card border-border h-9 rounded-md">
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
                                <Label htmlFor="admin-notes" className="text-xs font-medium text-muted-foreground">
                                    Admin Notes (Internal)
                                </Label>
                                <Textarea
                                    id="admin-notes"
                                    placeholder="Add internal notes about this inquiry..."
                                    value={adminNotes}
                                    onChange={(e) => setAdminNotes(e.target.value)}
                                    rows={5}
                                    className="mt-1 resize-none bg-background border-border text-foreground text-sm rounded-md"
                                />
                            </div>

                            {/* Update Button */}
                            <Button
                                onClick={handleUpdateStatus}
                                disabled={isUpdating}
                                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium h-9 rounded-md"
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
                                <p className="text-xs font-medium text-muted-foreground mb-2">
                                    Quick Actions
                                </p>
                                <a href={`mailto:${inquiry.user.email}`} className="block">
                                    <Button variant="outline" size="sm" className="w-full justify-start h-8 text-xs border-border">
                                        <Mail className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                                        Email Customer
                                    </Button>
                                </a>
                                {inquiry.user.phone && (
                                    <a href={`tel:${inquiry.user.phone}`} className="block">
                                        <Button variant="outline" size="sm" className="w-full justify-start h-8 text-xs border-border">
                                            <Phone className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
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
    );
}
