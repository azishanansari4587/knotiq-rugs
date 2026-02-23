import { db } from "@/lib/db";
import CollectionForm from "@/components/admin/CollectionForm";

interface CollectionPageProps {
    params: Promise<{
        collectionId: string;
    }>;
}

export default async function CollectionPage({ params }: CollectionPageProps) {
    const resolvedParams = await params;
    const isNew = resolvedParams.collectionId === "new";

    let collection = null;

    if (!isNew) {
        collection = await db.collection.findUnique({
            where: {
                id: resolvedParams.collectionId,
            },
        });
    }

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <CollectionForm initialData={collection} />
            </div>
        </div>
    );
}
