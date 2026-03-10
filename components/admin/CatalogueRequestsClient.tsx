"use client";

import { useTransition } from "react";
import { format } from "date-fns";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import { updateRequestStatus } from "@/actions/catalogue";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface CatalogueRequest {
    id: string;
    name: string;
    email: string;
    phone: string;
    status: string;
    createdAt: Date;
    catalogue: {
        title: string;
    };
}

interface RequestsClientProps {
    requests: CatalogueRequest[];
}

export default function RequestsClient({ requests }: RequestsClientProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const handleMarkAsSent = (requestId: string) => {
        startTransition(async () => {
            const result = await updateRequestStatus(requestId, "SENT");

            if (result.success) {
                toast.success(result.message);
                router.refresh();
            } else {
                toast.error(result.message);
            }
        });
    };

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-3xl font-serif font-medium text-stone-900">Catalogue Requests</h2>
                        <p className="text-stone-500 mt-1">Manage customer catalogue requests and leads.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                            {requests.filter((r) => r.status === "PENDING").length} Pending
                        </Badge>
                    </div>
                </div>

                {/* Requests Table */}
                <div className="rounded-md border border-stone-200 bg-white overflow-hidden shadow-sm">
                    <Table>
                        <TableHeader className="bg-stone-50">
                            <TableRow>
                                <TableHead className="text-stone-500 font-medium">Name</TableHead>
                                <TableHead className="text-stone-500 font-medium">Email</TableHead>
                                <TableHead className="text-stone-500 font-medium">Phone</TableHead>
                                <TableHead className="text-stone-500 font-medium">Requested Catalogue</TableHead>
                                <TableHead className="text-stone-500 font-medium">Date</TableHead>
                                <TableHead className="text-stone-500 font-medium">Status</TableHead>
                                <TableHead className="text-right text-stone-500 font-medium">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {requests.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="h-24 text-center text-stone-500">
                                        No catalogue requests found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                requests.map((request) => (
                                    <TableRow key={request.id} className="hover:bg-stone-50/50 transition-colors">
                                        <TableCell className="font-medium text-stone-900">{request.name}</TableCell>
                                        <TableCell>
                                            <a
                                                href={`mailto:${request.email}`}
                                                className="text-stone-600 hover:text-stone-900 transition-colors"
                                            >
                                                {request.email}
                                            </a>
                                        </TableCell>
                                        <TableCell>
                                            <a
                                                href={`tel:${request.phone}`}
                                                className="text-stone-600 hover:text-stone-900 transition-colors"
                                            >
                                                {request.phone}
                                            </a>
                                        </TableCell>
                                        <TableCell className="text-stone-600">{request.catalogue.title}</TableCell>
                                        <TableCell className="text-stone-500 text-sm">
                                            {format(request.createdAt, "dd MMM yyyy")}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={`text-xs font-medium ${request.status === "SENT"
                                                    ? "bg-green-100 text-green-700 border-green-200"
                                                    : "bg-yellow-100 text-yellow-700 border-yellow-200"
                                                    }`}
                                            >
                                                {request.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {request.status === "PENDING" && (
                                                <Button
                                                    onClick={() => handleMarkAsSent(request.id)}
                                                    disabled={isPending}
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                                >
                                                    {isPending ? (
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                    ) : (
                                                        <>
                                                            <CheckCircle2 className="h-4 w-4 mr-1.5" />
                                                            Mark as Sent
                                                        </>
                                                    )}
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                {requests.length > 0 && (
                    <div className="text-xs text-stone-400 text-right px-1">
                        Showing {requests.length} request{requests.length !== 1 ? "s" : ""}
                    </div>
                )}
            </div>
        </div>
    );
}
