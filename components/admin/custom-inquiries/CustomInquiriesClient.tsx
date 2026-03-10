/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, User, ChevronLeft, ChevronRight } from "lucide-react";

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

interface CustomInquiry {
    id: string;
    name: string;
    clientType: string;
    patternVision: string;
    dimensionType: string;
    standardSize: string | null;
    customWidth: number | null;
    customLength: number | null;
    timeline: string;
    status: string;
    createdAt: string;
}

interface CustomInquiriesClientProps {
    data: CustomInquiry[];
    pendingCount: number;
    inProductionCount: number;
}

export default function CustomInquiriesClient({ data, pendingCount, inProductionCount }: CustomInquiriesClientProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const totalPages = Math.ceil(data.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedData = data.slice(startIndex, startIndex + pageSize);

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
                return "bg-indigo-100 text-indigo-700 border-indigo-200 animate-pulse";
            case "COMPLETED":
                return "bg-green-100 text-green-700 border-green-200";
            case "CANCELLED":
                return "bg-red-100 text-red-700 border-red-200";
            default:
                return "bg-stone-100 text-stone-700 border-stone-200";
        }
    };

    const formatDimensions = (inquiry: CustomInquiry) => {
        if (inquiry.dimensionType === "standard" && inquiry.standardSize) {
            return inquiry.standardSize;
        } else if (inquiry.dimensionType === "custom" && inquiry.customWidth && inquiry.customLength) {
            return `${inquiry.customWidth} x ${inquiry.customLength} ft`;
        }
        return "N/A";
    };

    const getClientTypeBadge = (clientType: string) => {
        switch (clientType) {
            case "interior-designer":
                return "bg-purple-50 text-purple-700 border-purple-200";
            case "architect":
                return "bg-blue-50 text-blue-700 border-blue-200";
            case "private-client":
                return "bg-stone-50 text-stone-700 border-stone-200";
            default:
                return "bg-stone-50 text-stone-700 border-stone-200";
        }
    };

    return (
        <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-serif font-medium text-stone-900">Custom Rug Requests</h2>
                    <p className="text-stone-500 mt-1">Manage custom rug inquiries and quotes.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                        {pendingCount} Pending
                    </Badge>
                    <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                        {inProductionCount} In Production
                    </Badge>
                </div>
            </div>

            {/* Inquiries Table */}
            <div className="rounded-md border border-stone-200 bg-white overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-stone-50">
                        <TableRow>
                            <TableHead className="text-stone-500 font-medium">Client</TableHead>
                            <TableHead className="text-stone-500 font-medium">Vision</TableHead>
                            <TableHead className="text-stone-500 font-medium">Dimensions</TableHead>
                            <TableHead className="text-stone-500 font-medium">Timeline</TableHead>
                            <TableHead className="text-stone-500 font-medium">Date</TableHead>
                            <TableHead className="text-stone-500 font-medium">Status</TableHead>
                            <TableHead className="text-right text-stone-500 font-medium">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paginatedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center text-stone-500">
                                    No custom rug requests found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedData.map((inquiry) => (
                                <TableRow key={inquiry.id} className="hover:bg-stone-50/50 transition-colors">
                                    <TableCell>
                                        <div className="flex flex-col gap-1">
                                            <span className="font-medium text-stone-900 flex items-center gap-1.5">
                                                <User className="h-3.5 w-3.5" />
                                                {inquiry.name}
                                            </span>
                                            <Badge
                                                variant="outline"
                                                className={`text-xs w-fit ${getClientTypeBadge(inquiry.clientType)}`}
                                            >
                                                {inquiry.clientType.replace("-", " ")}
                                            </Badge>
                                        </div>
                                    </TableCell>
                                    <TableCell className="max-w-xs">
                                        <p className="text-sm text-stone-600 line-clamp-2">
                                            {inquiry.patternVision}
                                        </p>
                                    </TableCell>
                                    <TableCell className="text-stone-600 font-medium">
                                        {formatDimensions(inquiry)}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="text-xs border-stone-300 text-stone-600">
                                            {inquiry.timeline}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-stone-500 text-sm">
                                        {inquiry.createdAt}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="outline"
                                            className={`text-xs font-medium ${getStatusBadge(inquiry.status)}`}
                                        >
                                            {inquiry.status.replace("_", " ")}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Link href={`/admin/custom-inquiries/${inquiry.id}`}>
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
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-stone-500">
                    Showing {data.length > 0 ? startIndex + 1 : 0} to{" "}
                    {Math.min(startIndex + pageSize, data.length)} of{" "}
                    {data.length} requests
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
