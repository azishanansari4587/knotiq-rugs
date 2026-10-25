"use client";

import React, { useState } from "react";
import { ListFilter, ArrowDownUp } from "lucide-react";
import { CategoryColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import CategoryForm from "@/components/admin/CategoryForm";
import ReorderCategories from "./reorder-categories";
import { PageHeader } from "@/components/admin/ui/PageHeader";

interface CategoryClientProps {
    data: CategoryColumn[];
}

export const CategoryClient: React.FC<CategoryClientProps> = ({ data }) => {
    const [viewMode, setViewMode] = useState<"table" | "reorder">("table");

    return (
        <div className="space-y-6">
            <PageHeader
                title={`Categories (${data.length})`}
                description="Manage categories and their storefront display sequence"
                primaryAction={
                    <div className="flex items-center gap-2.5">
                        {/* View Switcher Toggle */}
                        <div className="inline-flex items-center p-1 bg-muted rounded-md border border-border text-xs font-medium">
                            <button
                                type="button"
                                onClick={() => setViewMode("table")}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-all cursor-pointer ${
                                    viewMode === "table"
                                        ? "bg-card text-foreground shadow-2xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <ListFilter className="w-3.5 h-3.5" />
                                <span>Table View</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("reorder")}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm transition-all cursor-pointer ${
                                    viewMode === "reorder"
                                        ? "bg-card text-foreground shadow-2xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <ArrowDownUp className="w-3.5 h-3.5 text-amber-600" />
                                <span>Drag & Drop Reorder</span>
                            </button>
                        </div>

                        <CategoryForm />
                    </div>
                }
            />

            {viewMode === "reorder" ? (
                <ReorderCategories initialItems={data} />
            ) : (
                <DataTable searchKey="name" columns={columns} data={data} />
            )}
        </div>
    );
};

