"use client"

import { ColumnDef } from "@tanstack/react-table"
import Image from "next/image"
import { CellAction } from "./cell-action"

export type CollectionColumn = {
    id: string
    name: string
    slug: string
    description: string
    imageUrl: string
    sortOrder?: number
    createdAt: string
}

export const columns: ColumnDef<CollectionColumn>[] = [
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
        accessorKey: "imageUrl",
        header: "Image",
        cell: ({ row }) => (
            <div className="relative h-12 w-12 rounded-sm overflow-hidden bg-gray-100">
                {row.original.imageUrl ? (
                    <Image
                        src={row.original.imageUrl}
                        alt={row.original.name}
                        fill
                        className="object-cover"
                    />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                        No Img
                    </div>
                )}
            </div>
        ),
    },
    {
        accessorKey: "name",
        header: "Name",
    },
    {
        accessorKey: "slug",
        header: "Slug",
        cell: ({ row }) => <span className="font-mono text-xs text-gray-500">{row.original.slug}</span>
    },
    {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => <span className="text-gray-500 max-w-xs truncate block">{row.original.description || "-"}</span>
    },
    {
        accessorKey: "createdAt",
        header: "Date",
    },
    {
        id: "actions",
        cell: ({ row }) => <CellAction data={row.original} />,
    },
]
