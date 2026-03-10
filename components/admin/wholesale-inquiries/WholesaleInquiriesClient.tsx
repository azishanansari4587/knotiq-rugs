/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Package, ChevronLeft, ChevronRight } from "lucide-react";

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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface WholesaleInquiry {
    id: string;
    status: string;
    notes: string | null;
    createdAt: string;
    userFirstName: string;
    userLastName: string | null;
    userEmail: string;
    userPhone: string | null;
    items: any;
}

interface WholesaleInquiriesClientProps {
    data: WholesaleInquiry[];
    pendingCount: number;
    quotedCount: number;
}

export default function WholesaleInquiriesClient({ data, pendingCount, quotedCount }: WholesaleInquiriesClientProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const totalPages = Math.ceil(data.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedData = data.slice(startIndex, startIndex + pageSize);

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

    const getTotalItems = (items: any) => {
        if (!items || !Array.isArray(items)) return 0;
        return items.reduce((total: number, item: any) => total + (item.quantity || 0), 0);
    };

    return (
        <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-serif font-medium text-stone-900">
                        Wholesale Inquiries
                    </h2>
                    <p className="text-stone-500 mt-1">
                        Manage B2B quote requests from manufacturers and wholesalers.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                        {pendingCount} Pending
                    </Badge>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                        {quotedCount} Quoted
                    </Badge>
                </div>
            </div>

            {/* Inquiries Table */}
            <div className="rounded-md border border-stone-200 bg-white overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-stone-50">
                        <TableRow>
                            <TableHead className="text-stone-500 font-medium">Customer</TableHead>
                            <TableHead className="text-stone-500 font-medium">Contact</TableHead>
                            <TableHead className="text-stone-500 font-medium">Items</TableHead>
                            <TableHead className="text-stone-500 font-medium">Notes</TableHead>
                            <TableHead className="text-stone-500 font-medium">Date</TableHead>
                            <TableHead className="text-stone-500 font-medium">Status</TableHead>
                            <TableHead className="text-right text-stone-500 font-medium">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paginatedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center text-stone-500">
                                    No wholesale inquiries found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedData.map((inquiry) => {
                                const totalItems = getTotalItems(inquiry.items);

                                return (
                                    <TableRow key={inquiry.id} className="hover:bg-stone-50/50 transition-colors">
                                        <TableCell>
                                            <div className="flex flex-col gap-1">
                                                <span className="font-medium text-stone-900">
                                                    {inquiry.userFirstName} {inquiry.userLastName}
                                                </span>
                                                <span className="text-xs text-stone-500">
                                                    {inquiry.userEmail}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm text-stone-600">
                                            {inquiry.userPhone || "Not provided"}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Package className="h-4 w-4 text-stone-400" />
                                                <span className="font-medium text-stone-900">
                                                    {totalItems} {totalItems === 1 ? "item" : "items"}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="max-w-xs">
                                            {inquiry.notes ? (
                                                <p className="text-sm text-stone-600 line-clamp-2">
                                                    {inquiry.notes}
                                                </p>
                                            ) : (
                                                <span className="text-xs text-stone-400 italic">No notes</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-stone-500 text-sm">
                                            {inquiry.createdAt}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={`text-xs font-medium ${getStatusBadge(inquiry.status)}`}
                                            >
                                                {inquiry.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Link href={`/admin/wholesale-inquiries/${inquiry.id}`}>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                                                >
                                                    <Eye className="h-4 w-4 mr-1.5" />
                                                    Manage
                                                </Button>
                                            </Link>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-stone-500">
                    Showing {data.length > 0 ? startIndex + 1 : 0} to{" "}
                    {Math.min(startIndex + pageSize, data.length)} of{" "}
                    {data.length} inquiries
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto mt-4 sm:mt-0">
                    <div className="flex flex-wrap justify-center items-center gap-2">
                        <span className="text-sm text-stone-500 whitespace-nowrap">Rows per page</span>
                        <Select
                            value={String(pageSize)}
                            onValueChange={(value) => {
                                setPageSize(Number(value));
                                setCurrentPage(1);
                            }}
                        >
                            <SelectTrigger className="w-[70px] h-8 text-sm">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="10">10</SelectItem>
                                <SelectItem value="20">20</SelectItem>
                                <SelectItem value="50">50</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-wrap justify-center items-center gap-2 mt-2 sm:mt-0">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="h-8 px-3 text-stone-600 border-stone-200 hover:bg-stone-50"
                        >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            <span className="hidden sm:inline">Previous</span>
                        </Button>
                        <div className="text-sm text-stone-600 font-medium min-w-[80px] text-center">
                            Page {currentPage} of {totalPages || 1}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage >= totalPages}
                            className="h-8 px-3 text-stone-600 border-stone-200 hover:bg-stone-50"
                        >
                            <span className="hidden sm:inline">Next</span>
                            <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}
