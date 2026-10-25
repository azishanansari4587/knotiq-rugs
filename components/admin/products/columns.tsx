"use client";

import React, { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { CellAction } from "./cell-action";
import { Sparkles, Loader2 } from "lucide-react";
import { toggleNewArrival } from "@/actions/product";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export type ProductColumn = {
    id: string;
    name: string;
    price: string;
    priceValue?: number;
    category: string;
    categoryId?: string;
    collection: string;
    collectionId?: string;
    imageUrl?: string;
    isFeatured: boolean;
    isNewArrival: boolean;
    isArchived: boolean;
    sortOrder?: number;
    createdAt: string;
};

function NewArrivalToggleCell({ data }: { data: ProductColumn }) {
    const [isNew, setIsNew] = useState(Boolean(data.isNewArrival));
    const [loading, setLoading] = useState(false);

    const handleToggle = async (e: React.MouseEvent) => {
        e.stopPropagation();
        setLoading(true);
        const nextState = !isNew;
        try {
            const res = await toggleNewArrival(data.id, nextState);
            if (res.success) {
                setIsNew(nextState);
                toast.success(nextState ? `"${data.name}" added to New Arrivals` : `"${data.name}" removed from New Arrivals`);
            } else {
                toast.error(res.error || "Failed to update status");
            }
        } catch {
            toast.error("Failed to update status");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleToggle}
            disabled={loading}
            title={isNew ? "Click to remove from New Arrivals" : "Click to display in New Arrivals"}
            className={`h-7 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                isNew
                    ? "bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200"
                    : "bg-stone-100 text-stone-500 border border-stone-200 hover:bg-stone-200 hover:text-stone-700"
            }`}
        >
            {loading ? (
                <Loader2 className="w-3 h-3 animate-spin text-amber-700" />
            ) : (
                <Sparkles className={`w-3 h-3 ${isNew ? "text-amber-700 fill-amber-700" : "text-stone-400"}`} />
            )}
            <span>{isNew ? "New Arrival" : "Off"}</span>
        </Button>
    );
}

export const columns: ColumnDef<ProductColumn>[] = [
    {
        accessorKey: "sortOrder",
        header: "# Rank",
        cell: ({ row }) => (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-semibold bg-stone-100 text-stone-700 border border-stone-200">
                #{(row.original.sortOrder ?? row.index) + 1}
            </span>
        ),
    },
    {
        accessorKey: "name",
        header: "Name",
    },
    {
        accessorKey: "isNewArrival",
        header: "New Arrival",
        cell: ({ row }) => <NewArrivalToggleCell data={row.original} />,
    },
    {
        accessorKey: "isFeatured",
        header: "Featured",
    },
    {
        accessorKey: "isArchived",
        header: "Archived",
    },
    {
        accessorKey: "price",
        header: "Price",
    },
    {
        accessorKey: "category",
        header: "Category",
    },
    {
        accessorKey: "collection",
        header: "Collection",
    },
    {
        accessorKey: "createdAt",
        header: "Date",
    },
    {
        id: "actions",
        cell: ({ row }) => <CellAction data={row.original} />,
    },
];
