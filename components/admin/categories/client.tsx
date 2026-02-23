"use client";

import { CategoryColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import CategoryForm from "@/components/admin/CategoryForm";

interface CategoryClientProps {
    data: CategoryColumn[];
}

export const CategoryClient: React.FC<CategoryClientProps> = ({ data }) => {
    return (
        <>
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Categories ({data.length})
                    </h1>
                    <p className="text-sm text-gray-500">
                        Manage categories for your store
                    </p>
                </div>
                <CategoryForm />
            </div>

            <DataTable searchKey="name" columns={columns} data={data} />
        </>
    );
};
