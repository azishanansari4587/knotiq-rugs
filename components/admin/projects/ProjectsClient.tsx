"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import ProjectActions from "@/components/admin/ProjectActions";

interface Project {
    id: string;
    title: string;
    slug: string;
    subtitle: string | null;
    location: string | null;
    year: string | null;
    coverImage: string;
    colorTheme: string;
}

interface ProjectsClientProps {
    data: Project[];
}

export default function ProjectsClient({ data }: ProjectsClientProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const totalPages = Math.ceil(data.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedData = data.slice(startIndex, startIndex + pageSize);

    return (
        <>
            {/* Projects Table */}
            <div className="rounded-md border border-stone-200 bg-white overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-stone-50">
                        <TableRow>
                            <TableHead className="text-stone-500 font-medium w-20">Image</TableHead>
                            <TableHead className="text-stone-500 font-medium">Title</TableHead>
                            <TableHead className="text-stone-500 font-medium">Designer Name</TableHead>
                            <TableHead className="text-stone-500 font-medium">Location</TableHead>
                            <TableHead className="text-stone-500 font-medium">Year</TableHead>
                            <TableHead className="text-stone-500 font-medium">Theme</TableHead>
                            <TableHead className="text-stone-500 font-medium text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paginatedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center text-stone-500">
                                    No projects found. Create your first project to get started.
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedData.map((project) => (
                                <TableRow key={project.id} className="hover:bg-stone-50/50 transition-colors">
                                    <TableCell>
                                        <div className="relative w-16 h-16 rounded-md overflow-hidden border border-stone-200">
                                            <Image
                                                src={project.coverImage}
                                                alt={project.title}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium text-stone-900">{project.title}</span>
                                            <span className="text-xs text-stone-500 font-mono">{project.slug}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-stone-600">{project.subtitle}</TableCell>
                                    <TableCell className="text-stone-600">{project.location}</TableCell>
                                    <TableCell className="text-stone-600 font-medium">{project.year}</TableCell>
                                    <TableCell>
                                        <div className={`${project.colorTheme} px-3 py-1.5 rounded text-xs font-medium inline-block`}>
                                            Preview
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <ProjectActions projectId={project.id} />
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
                    {data.length} projects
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
