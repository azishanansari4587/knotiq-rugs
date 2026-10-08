"use client";

import React, { useState } from "react";
import { ListFilter, ArrowDownUp } from "lucide-react";
import { CategoryColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import CategoryForm from "@/components/admin/CategoryForm";
import ReorderCategories from "./reorder-categories";

interface CategoryClientProps {
    data: CategoryColumn[];
}

export const CategoryClient: React.FC<CategoryClientProps> = ({ data }) => {
    const [viewMode, setViewMode] = useState<"table" | "reorder">("table");

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-stone-900">
                        Categories ({data.length})
                    </h1>
                    <p className="text-sm text-stone-500">
                        Manage categories and their storefront display sequence
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    {/* View Switcher Toggle */}
                    <div className="inline-flex items-center p-1 bg-stone-100 rounded-lg border border-stone-200 text-xs font-medium">
                        <button
                            type="button"
                            onClick={() => setViewMode("table")}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                                viewMode === "table"
                                    ? "bg-white text-stone-900 shadow-xs font-semibold"
                                    : "text-stone-600 hover:text-stone-900"
                            }`}
                        >
                            <ListFilter className="w-3.5 h-3.5" />
                            <span>Table View</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("reorder")}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                                viewMode === "reorder"
                                    ? "bg-white text-stone-900 shadow-xs font-semibold"
                                    : "text-stone-600 hover:text-stone-900"
                            }`}
                        >
                            <ArrowDownUp className="w-3.5 h-3.5 text-amber-600" />
                            <span>Drag & Drop Reorder</span>
                        </button>
                    </div>

                    <CategoryForm />
                </div>
            </div>

            {viewMode === "reorder" ? (
                <ReorderCategories initialItems={data} />
            ) : (
                <DataTable searchKey="name" columns={columns} data={data} />
            )}
        </div>
    );
};

