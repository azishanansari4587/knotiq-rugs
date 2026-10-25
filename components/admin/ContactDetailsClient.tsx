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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Link href="/admin/contact">
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-foreground">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Inquiry Details</h1>
                        <p className="text-sm text-muted-foreground mt-1">
                            From {inquiry.firstName} {inquiry.lastName}
                        </p>
                    </div>
                </div>
                <StatusBadge status={currentStatus} />
            </div>

            <Separator className="bg-border" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Message Card */}
                    <Card className="border-border bg-card rounded-[var(--radius-card,0.5rem)] shadow-none">
                        <CardHeader>
                            <CardTitle className="text-foreground flex items-center gap-2 text-base">
                                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                                Message
                            </CardTitle>
                            <CardDescription className="text-muted-foreground text-xs">
                                Inquiry Type: {inquiry.inquiryType}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="p-4 bg-muted/20 rounded-md border border-border">
                                <p className="text-foreground/90 text-sm leading-relaxed whitespace-pre-wrap">
                                    {inquiry.message}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Status Management */}
                    <Card className="border-border bg-card rounded-[var(--radius-card,0.5rem)] shadow-none">
                        <CardHeader>
                            <CardTitle className="text-foreground text-base">Update Status</CardTitle>
                            <CardDescription className="text-muted-foreground text-xs">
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
                                    <SelectTrigger className="w-48 border-border bg-card h-9 rounded-md text-sm">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="UNREAD">Unread</SelectItem>
                                        <SelectItem value="READ">Read</SelectItem>
                                        <SelectItem value="REPLIED">Replied</SelectItem>
                                    </SelectContent>
                                </Select>

                                {isPending && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                                <a href={`mailto:${inquiry.email}`}>
                                    <Button className="bg-primary hover:bg-primary/90 text-primary-foreground h-9 text-xs rounded-md">
                                        <Mail className="mr-2 h-3.5 w-3.5" />
                                        Reply via Email
                                    </Button>
                                </a>
                                {inquiry.phone && (
                                    <a href={`tel:${inquiry.phone}`}>
                                        <Button variant="outline" className="border-border text-foreground hover:bg-muted/50 h-9 text-xs rounded-md">
                                            <Phone className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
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
                    <Card className="border-border bg-card rounded-[var(--radius-card,0.5rem)] shadow-none">
                        <CardHeader>
                            <CardTitle className="text-foreground text-base">Contact Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-xs text-muted-foreground mb-1">Email</p>
                                    <a
                                        href={`mailto:${inquiry.email}`}
                                        className="text-sm text-foreground/90 hover:underline transition-colors"
                                    >
                                        {inquiry.email}
                                    </a>
                                </div>
                            </div>

                            {inquiry.phone && (
                                <div className="flex items-start gap-3">
                                    <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-muted-foreground mb-1">Phone</p>
                                        <a
                                            href={`tel:${inquiry.phone}`}
                                            className="text-sm text-foreground/90 hover:underline transition-colors num"
                                        >
                                            {inquiry.phone}
                                        </a>
                                    </div>
                                </div>
                            )}

                            {inquiry.companyName && (
                                <div className="flex items-start gap-3">
                                    <Building2 className="h-4 w-4 text-muted-foreground mt-0.5" />
                                    <div className="flex-1">
                                        <p className="text-xs text-muted-foreground mb-1">Company</p>
                                        <p className="text-sm text-foreground">{inquiry.companyName}</p>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-start gap-3">
                                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-xs text-muted-foreground mb-1">Location</p>
                                    <p className="text-sm text-foreground">
                                        {inquiry.city}, {inquiry.state}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-xs text-muted-foreground mb-1">Submitted</p>
                                    <p className="text-sm text-muted-foreground num">
                                        {format(inquiry.createdAt, "PPP 'at' p")}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Additional Info */}
                    {inquiry.hearAboutUs && (
                        <Card className="border-border bg-card rounded-[var(--radius-card,0.5rem)] shadow-none">
                            <CardHeader>
                                <CardTitle className="text-foreground text-base">How They Found Us</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">{inquiry.hearAboutUs}</p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
