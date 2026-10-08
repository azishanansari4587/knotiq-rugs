"use client";

import React, { useState } from "react";
import { CollectionColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Plus, ListFilter, ArrowDownUp } from "lucide-react";
import { useRouter } from "next/navigation";
import ReorderCollections from "./reorder-collections";

interface CollectionClientProps {
    data: CollectionColumn[];
}

export const CollectionClient: React.FC<CollectionClientProps> = ({ data }) => {
    const router = useRouter();
    const [viewMode, setViewMode] = useState<"table" | "reorder">("table");

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-stone-900">
                        Collections ({data.length})
                    </h1>
                    <p className="text-sm text-stone-500">
                        Manage collections and their display position on the store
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

                    <Button onClick={() => router.push("/admin/collections/new")} className="bg-stone-900 text-white hover:bg-stone-800">
                        <Plus className="mr-2 h-4 w-4" />
                        Add New
                    </Button>
                </div>
            </div>

            {viewMode === "reorder" ? (
                <ReorderCollections initialItems={data} />
            ) : (
                <DataTable searchKey="name" columns={columns} data={data} />
            )}
        </div>
    );
};

