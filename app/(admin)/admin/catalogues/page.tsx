import { format } from "date-fns";
import Link from "next/link";
import { Plus } from "lucide-react";

import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import CataloguesClient from "@/components/admin/catalogues/CataloguesClient";

export default async function AdminCataloguesPage() {
    const catalogues = await db.catalogue.findMany({
        include: {
            _count: {
                select: {
                    requests: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    const formattedCatalogues = catalogues.map((catalogue) => ({
        id: catalogue.id,
        title: catalogue.title,
        description: catalogue.description,
        coverImage: catalogue.coverImage,
        pdfUrl: catalogue.pdfUrl,
        status: catalogue.status,
        requestCount: catalogue._count.requests,
        createdAt: format(catalogue.createdAt, "dd MMM yyyy"),
    }));

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-serif font-medium text-stone-900">Catalogues</h2>
                        <p className="text-stone-500 mt-1">Manage product catalogues and PDFs.</p>
                    </div>
                    <Link href="/admin/catalogues/new">
                        <Button className="bg-stone-900 hover:bg-stone-800 text-white">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Catalogue
                        </Button>
                    </Link>
                </div>

                <CataloguesClient data={formattedCatalogues} />
            </div>
        </div>
    );
}
