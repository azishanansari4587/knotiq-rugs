"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import Image from "next/image";
import {
    ArrowLeft,
    Mail,
    Phone,
    User,
    Ruler,
    Palette as PaletteIcon,
    Clock,
    Loader2,
    Save,
    ImageIcon,
} from "lucide-react";
import { toast } from "sonner";

import { updateCustomInquiry } from "@/actions/updateCustomInquiry";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface CustomInquiry {
    id: string;
    name: string;
    email: string;
    phone: string;
    clientType: string;
    dimensionType: string;
    standardSize: string | null;
    customWidth: number | null;
    customLength: number | null;
    colors: string;
    patternVision: string;
    timeline: string;
    inspirationImages: string[] | null; // Parsed JSON
    status: "PENDING" | "CONTACTED" | "QUOTED" | "APPROVED" | "IN_PRODUCTION" | "COMPLETED" | "CANCELLED";
    adminNotes: string | null;
    quotedPrice: string | null; // Serialized as string
    createdAt: Date;
    updatedAt: Date;
}

interface CustomInquiryDetailsClientProps {
    inquiry: CustomInquiry;
}

export default function CustomInquiryDetailsClient({ inquiry }: CustomInquiryDetailsClientProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const [status, setStatus] = useState(inquiry.status);
    const [quotedPrice, setQuotedPrice] = useState(inquiry.quotedPrice || "");
    const [adminNotes, setAdminNotes] = useState(inquiry.adminNotes || "");

    const handleSave = () => {
        startTransition(async () => {
            const result = await updateCustomInquiry(inquiry.id, {
                status,
                quotedPrice: quotedPrice ? parseFloat(quotedPrice) : null,
                adminNotes: adminNotes || null,
            });

            if (result.success) {
                toast.success(result.message);
                router.refresh();
            } else {
                toast.error(result.message);
            }
        });
    };

    const formatDimensions = () => {
        if (inquiry.dimensionType === "standard" && inquiry.standardSize) {
            return inquiry.standardSize;
        } else if (inquiry.dimensionType === "custom" && inquiry.customWidth && inquiry.customLength) {
            return `${inquiry.customWidth} x ${inquiry.customLength} ft (Custom)`;
        }
        return "N/A";
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Link href="/admin/custom-inquiries">
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-foreground">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Custom Rug Request</h1>
                        <p className="text-sm text-muted-foreground mt-1">From {inquiry.name}</p>
                    </div>
                </div>
                <StatusBadge status={status} />
            </div>

            <Separator className="bg-border" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Client Vision */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Client Details */}
                    <Card className="border-border bg-card rounded-[var(--radius-card,0.5rem)] shadow-none">
                        <CardHeader>
                            <CardTitle className="text-foreground flex items-center gap-2 text-base">
                                <User className="h-4 w-4 text-muted-foreground" />
                                Client Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex items-start gap-3">
                                <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-xs text-muted-foreground mb-1">Email</p>
                                    <a
                                        href={`mailto:${inquiry.email}`}
                                        className="text-sm text-foreground/90 hover:underline"
                                    >
                                        {inquiry.email}
                                    </a>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-xs text-muted-foreground mb-1">Phone</p>
                                    <a
                                        href={`tel:${inquiry.phone}`}
                                        className="text-sm text-foreground/90 hover:underline num"
                                    >
                                        {inquiry.phone}
                                    </a>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-xs text-muted-foreground mb-1">Client Type</p>
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs border border-border bg-muted/40 text-foreground capitalize">
                                        {inquiry.clientType.replace("-", " ")}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-xs text-muted-foreground mb-1">Submitted</p>
                                    <p className="text-sm text-muted-foreground num">
                                        {format(inquiry.createdAt, "PPP")}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Specifications */}
                    <Card className="border-border bg-card rounded-[var(--radius-card,0.5rem)] shadow-none">
                        <CardHeader>
                            <CardTitle className="text-foreground text-base">Rug Specifications</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-start gap-3">
                                    <Ruler className="h-4 w-4 text-muted-foreground mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-muted-foreground mb-1">Dimensions</p>
                                        <p className="text-sm text-foreground font-medium num">{formatDimensions()}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <PaletteIcon className="h-4 w-4 text-muted-foreground mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-muted-foreground mb-1">Colors</p>
                                        <p className="text-sm text-foreground">{inquiry.colors}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-muted-foreground mb-1">Timeline</p>
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs border border-border bg-muted/40 text-foreground">
                                            {inquiry.timeline}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pattern Vision */}
                    <Card className="border-border bg-card rounded-[var(--radius-card,0.5rem)] shadow-none">
                        <CardHeader>
                            <CardTitle className="text-foreground text-base">Pattern Vision</CardTitle>
                            <CardDescription className="text-muted-foreground text-xs">
                                Client's description of desired design
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="p-4 bg-muted/20 rounded-md border border-border">
                                <p className="text-foreground/90 text-sm leading-relaxed whitespace-pre-wrap">
                                    {inquiry.patternVision}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Inspiration Images */}
                    <Card className="border-border bg-card rounded-[var(--radius-card,0.5rem)] shadow-none">
                        <CardHeader>
                            <CardTitle className="text-foreground flex items-center gap-2 text-base">
                                <ImageIcon className="h-4 w-4 text-muted-foreground" />
                                Inspiration Images
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {!inquiry.inspirationImages || inquiry.inspirationImages.length === 0 ? (
                                <div className="p-8 text-center border-2 border-dashed border-border rounded-md">
                                    <ImageIcon className="h-10 w-10 mx-auto text-muted-foreground/40 mb-2" />
                                    <p className="text-muted-foreground text-xs">No images provided</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {inquiry.inspirationImages.map((imageUrl, index) => (
                                        <div
                                            key={index}
                                            className="relative aspect-square rounded-md overflow-hidden border border-border group"
                                        >
                                            <Image
                                                src={imageUrl}
                                                alt={`Inspiration ${index + 1}`}
                                                fill
                                                className="object-cover transition-transform group-hover:scale-105"
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column - Admin Controls */}
                <div className="space-y-6">
                    <Card className="border-border bg-card rounded-[var(--radius-card,0.5rem)] shadow-none sticky top-6">
                        <CardHeader>
                            <CardTitle className="text-foreground text-base">Admin Controls</CardTitle>
                            <CardDescription className="text-muted-foreground text-xs">
                                Manage inquiry status and pricing
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Status Selector */}
                            <div className="space-y-2">
                                <Label htmlFor="status" className="text-xs font-medium text-muted-foreground">
                                    Status
                                </Label>
                                <Select value={status} onValueChange={(value: any) => setStatus(value)}>
                                    <SelectTrigger className="border-border bg-card h-9 rounded-md text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="PENDING">Pending</SelectItem>
                                        <SelectItem value="CONTACTED">Contacted</SelectItem>
                                        <SelectItem value="QUOTED">Quoted</SelectItem>
                                        <SelectItem value="APPROVED">Approved</SelectItem>
                                        <SelectItem value="IN_PRODUCTION">In Production</SelectItem>
                                        <SelectItem value="COMPLETED">Completed</SelectItem>
                                        <SelectItem value="CANCELLED">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Quoted Price */}
                            <div className="space-y-2">
                                <Label htmlFor="quotedPrice" className="text-xs font-medium text-muted-foreground">
                                    Quoted Price (₹)
                                </Label>
                                <Input
                                    id="quotedPrice"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="0.00"
                                    value={quotedPrice}
                                    onChange={(e) => setQuotedPrice(e.target.value)}
                                    className="border-border bg-card text-foreground num h-9 rounded-md text-sm"
                                />
                            </div>

                            {/* Admin Notes */}
                            <div className="space-y-2">
                                <Label htmlFor="adminNotes" className="text-xs font-medium text-muted-foreground">
                                    Admin Notes
                                </Label>
                                <Textarea
                                    id="adminNotes"
                                    placeholder="Internal notes about this inquiry..."
                                    rows={5}
                                    value={adminNotes}
                                    onChange={(e) => setAdminNotes(e.target.value)}
                                    className="border-border bg-background text-foreground text-sm rounded-md resize-none"
                                />
                            </div>

                            {/* Save Button */}
                            <Button
                                onClick={handleSave}
                                disabled={isPending}
                                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium h-9 rounded-md"
                            >
                                {isPending ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="mr-2 h-4 w-4" />
                                        Save Changes
                                    </>
                                )}
                            </Button>

                            <Separator className="bg-border" />

                            {/* Quick Actions */}
                            <div className="space-y-2">
                                <p className="text-xs font-medium text-muted-foreground mb-2">
                                    Quick Actions
                                </p>
                                <div className="flex flex-col gap-2">
                                    <a href={`mailto:${inquiry.email}`} className="w-full">
                                        <Button variant="outline" size="sm" className="w-full justify-start h-8 text-xs border-border">
                                            <Mail className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                                            Email Client
                                        </Button>
                                    </a>
                                    <a href={`tel:${inquiry.phone}`} className="w-full">
                                        <Button variant="outline" size="sm" className="w-full justify-start h-8 text-xs border-border">
                                            <Phone className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                                            Call Client
                                        </Button>
                                    </a>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
