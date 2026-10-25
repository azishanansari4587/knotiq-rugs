"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export type VariantColumn = {
    id: string;
    sku: string;
    productName: string;
    size: string;
    color: string;
    colorCode: string | null;
    price: string; // Formatted price
    stock: number;
    productImage: string;
    createdAt: string;
};

export const columns: ColumnDef<VariantColumn>[] = [
    {
        accessorKey: "sku",
        header: "SKU",
    },
    {
        accessorKey: "productName",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Product
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            );
        },
        cell: ({ row }) => (
            <div className="flex items-center gap-x-2">
                {row.original.productImage && (
                    <Image
                        src={row.original.productImage}
                        alt={row.original.productName}
                        width={32}
                        height={32}
                        className="w-8 h-8 rounded-md object-cover"
                        unoptimized
                    />
                )}
                <span>{row.original.productName}</span>
            </div>
        ),
    },
    {
        accessorKey: "size",
        header: "Size",
    },
    {
        accessorKey: "color",
        header: "Color",
        cell: ({ row }) => (
            <div className="flex items-center gap-x-2">
                <div
                    className="h-4 w-4 rounded-full border shadow-sm"
                    style={{ backgroundColor: row.original.colorCode || row.original.color }}
                    title={row.original.color}
                />
                {row.original.color}
            </div>
        ),
    },
    {
        accessorKey: "price",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Price
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            );
        },
    },
    {
        accessorKey: "stock",
        header: ({ column }) => {
            return (
                <Button
                    variant="ghost"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Stock
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            );
        },
    },
    {
        accessorKey: "createdAt",
        header: "Date Created",
    },
];
