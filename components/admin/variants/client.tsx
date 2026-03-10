"use client";

import { DataTable } from "@/components/ui/data-table";
import { Separator } from "@/components/ui/separator";
import { VariantColumn, columns } from "./columns";

interface VariantsClientProps {
    data: VariantColumn[];
}

export const VariantsClient: React.FC<VariantsClientProps> = ({ data }) => {
    return (
        <>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Product Variants ({data.length})</h2>
                    <p className="text-sm text-muted-foreground">
                        Manage inventory and variants across all products
                    </p>
                </div>
            </div>
            <Separator />
            <DataTable searchKey="productName" columns={columns} data={data} />
        </>
    );
};
