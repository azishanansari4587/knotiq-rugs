"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import {
    ArrowLeft,
    Mail,
    Phone,
    Building2,
    MapPin,
    Calendar,
    MessageSquare,
    Loader2,
    CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

import { updateContactStatus } from "@/actions/updateContactStatus";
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

interface ContactInquiry {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    companyName: string | null;
    phone: string | null;
    inquiryType: string;
    city: string;
    state: string;
    message: string;
    hearAboutUs: string | null;
    status: "UNREAD" | "READ" | "REPLIED";
    createdAt: Date;
    updatedAt: Date;
}

interface ContactDetailsClientProps {
    inquiry: ContactInquiry;
}

export default function ContactDetailsClient({ inquiry }: ContactDetailsClientProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [currentStatus, setCurrentStatus] = useState(inquiry.status);

    const handleStatusChange = (newStatus: "UNREAD" | "READ" | "REPLIED") => {
        setCurrentStatus(newStatus);

        startTransition(async () => {
            const result = await updateContactStatus(inquiry.id, newStatus);

            if (result.success) {
                toast.success(result.message);
                router.refresh();
            } else {
                toast.error(result.message);
                setCurrentStatus(inquiry.status); // Revert on error
            }
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "UNREAD":
                return "bg-red-100 text-red-700 border-red-200";
            case "READ":
                return "bg-blue-100 text-blue-700 border-blue-200";
            case "REPLIED":
                return "bg-green-100 text-green-700 border-green-200";
            default:
                return "bg-stone-100 text-stone-700 border-stone-200";
        }
    };

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-6 p-8 pt-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/admin/contact">
                        <Button variant="outline" size="icon" className="border-stone-300">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h2 className="text-3xl font-serif font-medium text-stone-900">Inquiry Details</h2>
                        <p className="text-stone-500 mt-1">
                            From {inquiry.firstName} {inquiry.lastName}
                        </p>
                    </div>
                    <Badge variant="outline" className={`text-sm font-medium ${getStatusBadge(currentStatus)}`}>
                        {currentStatus}
                    </Badge>
                </div>

                <Separator className="bg-stone-200" />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Message Card */}
                        <Card className="border-stone-200 shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-stone-900 flex items-center gap-2">
                                    <MessageSquare className="h-5 w-5" />
                                    Message
                                </CardTitle>
                                <CardDescription className="text-stone-500">
                                    Inquiry Type: {inquiry.inquiryType}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="p-4 bg-stone-50 rounded-lg border border-stone-200">
                                    <p className="text-stone-700 leading-relaxed whitespace-pre-wrap">
                                        {inquiry.message}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Status Management */}
                        <Card className="border-stone-200 shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-stone-900">Update Status</CardTitle>
                                <CardDescription className="text-stone-500">
                                    Change the inquiry status to track your response progress.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <Select
                                        value={currentStatus}
                                        onValueChange={(value) => handleStatusChange(value as "UNREAD" | "READ" | "REPLIED")}
                                        disabled={isPending}
                                    >
                                        <SelectTrigger className="w-48 border-stone-200">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="UNREAD">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-red-500" />
                                                    Unread
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="READ">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                                                    Read
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="REPLIED">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                                    Replied
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>

                                    {isPending && <Loader2 className="h-4 w-4 animate-spin text-stone-400" />}
                                </div>

                                <div className="flex items-center gap-4 pt-2">
                                    <a href={`mailto:${inquiry.email}`}>
                                        <Button className="bg-stone-900 hover:bg-stone-800 text-white">
                                            <Mail className="mr-2 h-4 w-4" />
                                            Reply via Email
                                        </Button>
                                    </a>
                                    {inquiry.phone && (
                                        <a href={`tel:${inquiry.phone}`}>
                                            <Button variant="outline" className="border-stone-300">
                                                <Phone className="mr-2 h-4 w-4" />
                                                Call
                                            </Button>
                                        </a>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar - Contact Information */}
                    <div className="space-y-6">
                        {/* Contact Details */}
                        <Card className="border-stone-200 shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-stone-900 text-lg">Contact Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <Mail className="h-4 w-4 text-stone-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-stone-500 mb-1">Email</p>
                                        <a
                                            href={`mailto:${inquiry.email}`}
                                            className="text-sm text-stone-900 hover:text-stone-600 transition-colors"
                                        >
                                            {inquiry.email}
                                        </a>
                                    </div>
                                </div>

                                {inquiry.phone && (
                                    <div className="flex items-start gap-3">
                                        <Phone className="h-4 w-4 text-stone-400 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-xs text-stone-500 mb-1">Phone</p>
                                            <a
                                                href={`tel:${inquiry.phone}`}
                                                className="text-sm text-stone-900 hover:text-stone-600 transition-colors"
                                            >
                                                {inquiry.phone}
                                            </a>
                                        </div>
                                    </div>
                                )}

                                {inquiry.companyName && (
                                    <div className="flex items-start gap-3">
                                        <Building2 className="h-4 w-4 text-stone-400 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="text-xs text-stone-500 mb-1">Company</p>
                                            <p className="text-sm text-stone-900">{inquiry.companyName}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-start gap-3">
                                    <MapPin className="h-4 w-4 text-stone-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-stone-500 mb-1">Location</p>
                                        <p className="text-sm text-stone-900">
                                            {inquiry.city}, {inquiry.state}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Calendar className="h-4 w-4 text-stone-400 mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-stone-500 mb-1">Submitted</p>
                                        <p className="text-sm text-stone-900">
                                            {format(inquiry.createdAt, "PPP 'at' p")}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Additional Info */}
                        {inquiry.hearAboutUs && (
                            <Card className="border-stone-200 shadow-sm">
                                <CardHeader>
                                    <CardTitle className="text-stone-900 text-lg">How They Found Us</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-stone-600">{inquiry.hearAboutUs}</p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
