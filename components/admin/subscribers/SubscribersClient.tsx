"use client";

import { useState } from "react";
import { Calendar, User, Trash2, Mail, ChevronLeft, ChevronRight } from "lucide-react";

import { deleteSubscriber } from "@/actions/newsletter";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

interface Subscriber {
    id: string;
    email: string;
    createdAt: string;
}

interface SubscribersClientProps {
    data: Subscriber[];
}

export default function SubscribersClient({ data }: SubscribersClientProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const totalPages = Math.ceil(data.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedData = data.slice(startIndex, startIndex + pageSize);

    return (
        <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-serif font-medium text-stone-900 flex items-center gap-3">
                        <Mail className="h-8 w-8 text-stone-600" />
                        Newsletter Subscribers
                    </h1>
                    <p className="text-stone-500 mt-1">
                        Total Active Subscribers: <span className="font-bold text-stone-900">{data.length}</span>
                    </p>
                </div>
            </div>

            {/* Table Card */}
            <div className="border border-stone-200 rounded-xl shadow-sm bg-white overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wider font-medium border-b border-stone-200">
                        <tr>
                            <th className="p-4 pl-6">Email Address</th>
                            <th className="p-4">Joined Date</th>
                            <th className="p-4 text-right pr-6">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                        {paginatedData.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="p-8 text-center text-stone-400">
                                    No subscribers yet.
                                </td>
                            </tr>
                        ) : (
                            paginatedData.map((sub) => (
                                <tr key={sub.id} className="hover:bg-stone-50/50 transition-colors">
                                    {/* Email */}
                                    <td className="p-4 pl-6">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500">
                                                <User className="h-4 w-4" />
                                            </div>
                                            <span className="text-stone-700 font-medium">{sub.email}</span>
                                        </div>
                                    </td>

                                    {/* Date */}
                                    <td className="p-4 text-stone-500 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="h-3 w-3" />
                                            {sub.createdAt}
                                        </div>
                                    </td>

                                    {/* Action (Delete) */}
                                    <td className="p-4 text-right pr-6">
                                        <form action={deleteSubscriber}>
                                            <input type="hidden" name="id" value={sub.id} />
                                            <button
                                                type="submit"
                                                className="text-stone-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-md transition-all"
                                                title="Delete Subscriber"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </form>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
                <div className="text-sm text-stone-500">
                    Showing {data.length > 0 ? startIndex + 1 : 0} to{" "}
                    {Math.min(startIndex + pageSize, data.length)} of{" "}
                    {data.length} subscribers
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
