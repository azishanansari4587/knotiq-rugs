"use client";

import { useState } from "react";
import Image from "next/image";
import { Eye, ChevronLeft, ChevronRight } from "lucide-react";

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

interface CatalogueItem {
    id: string;
    title: string;
    description: string | null;
    coverImage: string;
    pdfUrl: string;
    status: string;
    requestCount: number;
    createdAt: string;
}

interface CataloguesClientProps {
    data: CatalogueItem[];
}

export default function CataloguesClient({ data }: CataloguesClientProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const totalPages = Math.ceil(data.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedData = data.slice(startIndex, startIndex + pageSize);

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "PUBLISHED":
                return "bg-green-100 text-green-700 border-green-200";
            case "DRAFT":
                return "bg-yellow-100 text-yellow-700 border-yellow-200";
            case "ARCHIVED":
                return "bg-stone-100 text-stone-700 border-stone-200";
            default:
                return "bg-stone-100 text-stone-700 border-stone-200";
        }
    };

    return (
        <>
            <div className="rounded-md border border-stone-200 bg-white overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-stone-50">
                        <TableRow>
                            <TableHead className="text-stone-500 font-medium w-20">Cover</TableHead>
                            <TableHead className="text-stone-500 font-medium">Title</TableHead>
                            <TableHead className="text-stone-500 font-medium">Status</TableHead>
                            <TableHead className="text-stone-500 font-medium">Requests</TableHead>
                            <TableHead className="text-stone-500 font-medium">Created</TableHead>
                            <TableHead className="text-right text-stone-500 font-medium">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paginatedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center text-stone-500">
                                    No catalogues found. Create your first catalogue to get started.
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedData.map((catalogue) => (
                                <TableRow key={catalogue.id} className="hover:bg-stone-50/50 transition-colors">
                                    <TableCell>
                                        <div className="relative w-16 h-16 rounded-md overflow-hidden border border-stone-200">
                                            <Image
                                                src={catalogue.coverImage}
                                                alt={catalogue.title}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium text-stone-900">{catalogue.title}</span>
                                            <span className="text-xs text-stone-500 line-clamp-1">
                                                {catalogue.description}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="outline"
                                            className={`text-xs font-medium ${getStatusBadge(catalogue.status)}`}
                                        >
                                            {catalogue.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="text-xs border-stone-300 text-stone-600">
                                            {catalogue.requestCount} requests
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-stone-500 text-sm">
                                        {catalogue.createdAt}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <a href={catalogue.pdfUrl} target="_blank" rel="noopener noreferrer">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                                            >
                                                <Eye className="h-4 w-4 mr-1.5" />
                                                View PDF
                                            </Button>
                                        </a>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <div className="text-sm text-stone-500">
                    Showing {data.length > 0 ? startIndex + 1 : 0} to{" "}
                    {Math.min(startIndex + pageSize, data.length)} of{" "}
                    {data.length} catalogues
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
