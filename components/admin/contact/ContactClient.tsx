"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Mail, ChevronLeft, ChevronRight } from "lucide-react";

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

interface ContactInquiry {
    id: string;
    firstName: string;
    lastName: string;
    companyName: string | null;
    email: string;
    inquiryType: string;
    status: string;
    createdAt: string;
}

interface ContactClientProps {
    data: ContactInquiry[];
    unreadCount: number;
}

export default function ContactClient({ data, unreadCount }: ContactClientProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const totalPages = Math.ceil(data.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedData = data.slice(startIndex, startIndex + pageSize);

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
        <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-serif font-medium text-stone-900">Contact Inquiries</h2>
                    <p className="text-stone-500 mt-1">Manage and respond to customer inquiries.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                        {unreadCount} Unread
                    </Badge>
                </div>
            </div>

            {/* Inquiries Table */}
            <div className="rounded-md border border-stone-200 bg-white overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-stone-50">
                        <TableRow>
                            <TableHead className="text-stone-500 font-medium">Name</TableHead>
                            <TableHead className="text-stone-500 font-medium">Email</TableHead>
                            <TableHead className="text-stone-500 font-medium">Subject/Type</TableHead>
                            <TableHead className="text-stone-500 font-medium">Date</TableHead>
                            <TableHead className="text-stone-500 font-medium">Status</TableHead>
                            <TableHead className="text-right text-stone-500 font-medium">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paginatedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-stone-500">
                                    No inquiries found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedData.map((inquiry) => (
                                <TableRow key={inquiry.id} className="hover:bg-stone-50/50 transition-colors">
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium text-stone-900">
                                                {inquiry.firstName} {inquiry.lastName}
                                            </span>
                                            {inquiry.companyName && (
                                                <span className="text-xs text-stone-500">{inquiry.companyName}</span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <a
                                            href={`mailto:${inquiry.email}`}
                                            className="text-stone-600 hover:text-stone-900 flex items-center gap-1.5 transition-colors"
                                        >
                                            <Mail className="h-3.5 w-3.5" />
                                            {inquiry.email}
                                        </a>
                                    </TableCell>
                                    <TableCell className="text-stone-600">{inquiry.inquiryType}</TableCell>
                                    <TableCell className="text-stone-500 text-sm">
                                        {inquiry.createdAt}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={`text-xs font-medium ${getStatusBadge(inquiry.status)}`}>
                                            {inquiry.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Link href={`/admin/contact/${inquiry.id}`}>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                                            >
                                                <Eye className="h-4 w-4 mr-1.5" />
                                                View Details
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
