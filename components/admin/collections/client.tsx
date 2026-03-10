"use client";

import { CollectionColumn, columns } from "./columns";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

interface CollectionClientProps {
    data: CollectionColumn[];
}

export const CollectionClient: React.FC<CollectionClientProps> = ({ data }) => {
    const router = useRouter();

    return (
        <>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Collections ({data.length})
                    </h1>
                    <p className="text-sm text-gray-500">
                        Manage product collections
                    </p>
                </div>
                <Button onClick={() => router.push("/admin/collections/new")}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add New
                </Button>
            </div>

            <DataTable searchKey="name" columns={columns} data={data} />
        </>
    );
};
