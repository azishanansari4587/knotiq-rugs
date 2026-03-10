"use client";

import { FileUp, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Separator } from "@/components/ui/separator";
import { ProductColumn, columns } from "./columns";
import Link from "next/link";

interface ProductClientProps {
    data: ProductColumn[];
}

export const ProductClient: React.FC<ProductClientProps> = ({ data }) => {
    const router = useRouter();

    return (
        <>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Products ({data.length})</h2>
                    <p className="text-sm text-muted-foreground">
                        Manage products for your store
                    </p>
                </div>
                <div className="flex items-center gap-3">

                    {/* ✅ Button 1: Bulk Import (Secondary Style) */}
                    <Link
                        href="/admin/products/bulk"
                        className="flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-200 text-stone-600 text-sm font-medium rounded-lg hover:bg-stone-50 hover:text-stone-900 transition-colors shadow-sm"
                    >
                        <FileUp className="w-4 h-4" />
                        <span>Bulk Import</span>
                    </Link>

                    {/* ✅ Button 2: Add New (Primary Style) */}
                    <Link
                        href="/admin/products/new" // Ya jo bhi tera add link hai
                        className="flex items-center gap-2 px-4 py-2.5 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-stone-800 transition-all shadow-md active:scale-95"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Add Product</span>
                    </Link>

                </div>
                {/* <Button onClick={() => router.push(`/admin/products/new`)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add New
                </Button> */}
            </div>
            <Separator />
            <DataTable searchKey="name" columns={columns} data={data} />
        </>
    );
};
