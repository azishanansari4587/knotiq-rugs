import { format } from "date-fns";

import { getCollections } from "@/actions/collection";
import { CollectionClient } from "@/components/admin/collections/client";
import { CollectionColumn } from "@/components/admin/collections/columns";

export default async function CollectionsPage() {
    const collections = await getCollections();

    const formattedCollections: CollectionColumn[] = (collections as any[]).map((item: any) => ({
        id: item.id,
        name: item.name,
        slug: item.slug,
        description: item.description || "",
        imageUrl: item.imageUrl || "",
        sortOrder: item.sortOrder ?? 0,
        createdAt: format(item.createdAt, "MMMM do, yyyy"),
    }));

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <CollectionClient data={formattedCollections} />
            </div>
        </div>
    );
}
