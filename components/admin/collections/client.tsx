"use client";

import React, { useState } from "react";
import { CollectionColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Plus, ListFilter, ArrowDownUp } from "lucide-react";
import { useRouter } from "next/navigation";
import ReorderCollections from "./reorder-collections";
import { PageHeader } from "@/components/admin/ui/PageHeader";

interface CollectionClientProps {
    data: CollectionColumn[];
}

export const CollectionClient: React.FC<CollectionClientProps> = ({ data }) => {
    const router = useRouter();
    const [viewMode, setViewMode] = useState<"table" | "reorder">("table");

    return (
        <div className="space-y-6">
            <PageHeader
                title={`Collections (${data.length})`}
                description="Manage collections and their display position on the store"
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

                        <Button onClick={() => router.push("/admin/collections/new")} className="bg-primary text-primary-foreground hover:bg-primary/90">
                            <Plus className="mr-2 h-4 w-4" />
                            Add New
                        </Button>
                    </div>
                }
            />

            {viewMode === "reorder" ? (
                <ReorderCollections initialItems={data} />
            ) : (
                <DataTable searchKey="name" columns={columns} data={data} />
            )}
        </div>
    );
};

