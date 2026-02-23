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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "PENDING":
                return "bg-yellow-100 text-yellow-700 border-yellow-200";
            case "CONTACTED":
                return "bg-blue-100 text-blue-700 border-blue-200";
            case "QUOTED":
                return "bg-purple-100 text-purple-700 border-purple-200";
            case "APPROVED":
                return "bg-teal-100 text-teal-700 border-teal-200";
            case "IN_PRODUCTION":
                return "bg-indigo-100 text-indigo-700 border-indigo-200";
            case "COMPLETED":
                return "bg-green-100 text-green-700 border-green-200";
            case "CANCELLED":
                return "bg-red-100 text-red-700 border-red-200";
            default:
                return "bg-stone-100 text-stone-700 border-stone-200";
        }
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
        <div className="flex-col">
            <div className="flex-1 space-y-6 p-8 pt-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/admin/custom-inquiries">
                        <Button variant="outline" size="icon" className="border-stone-300">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h2 className="text-3xl font-serif font-medium text-stone-900">Custom Rug Request</h2>
                        <p className="text-stone-500 mt-1">From {inquiry.name}</p>
                    </div>
                    <Badge variant="outline" className={`text-sm font-medium ${getStatusBadge(status)}`}>
                        {status.replace("_", " ")}
                    </Badge>
                </div>

                <Separator className="bg-stone-200" />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Client Vision */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Client Details */}
                        <Card className="border-stone-200 shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-stone-900 flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Client Information
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-start gap-3">
                                    <Mail className="h-4 w-4 text-stone-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-stone-500 mb-1">Email</p>
                                        <a
                                            href={`mailto:${inquiry.email}`}
                                            className="text-sm text-stone-900 hover:text-stone-600"
                                        >
                                            {inquiry.email}
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Phone className="h-4 w-4 text-stone-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-stone-500 mb-1">Phone</p>
                                        <a
                                            href={`tel:${inquiry.phone}`}
                                            className="text-sm text-stone-900 hover:text-stone-600"
                                        >
                                            {inquiry.phone}
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <User className="h-4 w-4 text-stone-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-stone-500 mb-1">Client Type</p>
                                        <Badge variant="outline" className="text-xs border-stone-300">
                                            {inquiry.clientType.replace("-", " ")}
                                        </Badge>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Clock className="h-4 w-4 text-stone-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-stone-500 mb-1">Submitted</p>
                                        <p className="text-sm text-stone-900">
                                            {format(inquiry.createdAt, "PPP")}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Specifications */}
                        <Card className="border-stone-200 shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-stone-900">Rug Specifications</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="flex items-start gap-3">
                                        <Ruler className="h-4 w-4 text-stone-400 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-xs text-stone-500 mb-1">Dimensions</p>
                                            <p className="text-sm text-stone-900 font-medium">{formatDimensions()}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <PaletteIcon className="h-4 w-4 text-stone-400 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-xs text-stone-500 mb-1">Colors</p>
                                            <p className="text-sm text-stone-900">{inquiry.colors}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <Clock className="h-4 w-4 text-stone-400 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-xs text-stone-500 mb-1">Timeline</p>
                                            <Badge variant="outline" className="text-xs border-stone-300">
                                                {inquiry.timeline}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Pattern Vision */}
                        <Card className="border-stone-200 shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-stone-900">Pattern Vision</CardTitle>
                                <CardDescription className="text-stone-500">
                                    Client's description of desired design
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="p-4 bg-stone-50 rounded-lg border border-stone-200">
                                    <p className="text-stone-700 leading-relaxed whitespace-pre-wrap">
                                        {inquiry.patternVision}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Inspiration Images */}
                        <Card className="border-stone-200 shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-stone-900 flex items-center gap-2">
                                    <ImageIcon className="h-5 w-5" />
                                    Inspiration Images
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {!inquiry.inspirationImages || inquiry.inspirationImages.length === 0 ? (
                                    <div className="p-8 text-center border-2 border-dashed border-stone-200 rounded-lg">
                                        <ImageIcon className="h-12 w-12 mx-auto text-stone-300 mb-2" />
                                        <p className="text-stone-500 text-sm">No images provided</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {inquiry.inspirationImages.map((imageUrl, index) => (
                                            <div
                                                key={index}
                                                className="relative aspect-square rounded-lg overflow-hidden border border-stone-200 group"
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
                        <Card className="border-stone-200 shadow-sm sticky top-6">
                            <CardHeader>
                                <CardTitle className="text-stone-900">Admin Controls</CardTitle>
                                <CardDescription className="text-stone-500">
                                    Manage inquiry status and pricing
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Status Selector */}
                                <div className="space-y-2">
                                    <Label htmlFor="status" className="text-stone-700">
                                        Status
                                    </Label>
                                    <Select value={status} onValueChange={(value: any) => setStatus(value)}>
                                        <SelectTrigger className="border-stone-200">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="PENDING">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                                    Pending
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="CONTACTED">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                                                    Contacted
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="QUOTED">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-purple-500" />
                                                    Quoted
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="APPROVED">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-teal-500" />
                                                    Approved
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="IN_PRODUCTION">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                                                    In Production
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="COMPLETED">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                                    Completed
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="CANCELLED">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-red-500" />
                                                    Cancelled
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Quoted Price */}
                                <div className="space-y-2">
                                    <Label htmlFor="quotedPrice" className="text-stone-700">
                                        Quoted Price ($)
                                    </Label>
                                    <Input
                                        id="quotedPrice"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="0.00"
                                        value={quotedPrice}
                                        onChange={(e) => setQuotedPrice(e.target.value)}
                                        className="border-stone-200 focus:border-stone-400"
                                    />
                                </div>

                                {/* Admin Notes */}
                                <div className="space-y-2">
                                    <Label htmlFor="adminNotes" className="text-stone-700">
                                        Admin Notes
                                    </Label>
                                    <Textarea
                                        id="adminNotes"
                                        placeholder="Internal notes about this inquiry..."
                                        rows={6}
                                        value={adminNotes}
                                        onChange={(e) => setAdminNotes(e.target.value)}
                                        className="border-stone-200 focus:border-stone-400"
                                    />
                                </div>

                                {/* Save Button */}
                                <Button
                                    onClick={handleSave}
                                    disabled={isPending}
                                    className="w-full bg-stone-900 hover:bg-stone-800 text-white"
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

                                <Separator className="bg-stone-200" />

                                {/* Quick Actions */}
                                <div className="space-y-2">
                                    <p className="text-xs font-medium text-stone-700 uppercase tracking-wider">
                                        Quick Actions
                                    </p>
                                    <div className="flex flex-col gap-2">
                                        <a href={`mailto:${inquiry.email}`} className="w-full">
                                            <Button variant="outline" className="w-full border-stone-300">
                                                <Mail className="mr-2 h-4 w-4" />
                                                Email Client
                                            </Button>
                                        </a>
                                        <a href={`tel:${inquiry.phone}`} className="w-full">
                                            <Button variant="outline" className="w-full border-stone-300">
                                                <Phone className="mr-2 h-4 w-4" />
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
        </div>
    );
}
