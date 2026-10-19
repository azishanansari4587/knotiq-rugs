import { format } from "date-fns";
import { db } from "@/lib/db";
import { ProductClient } from "@/components/admin/products/client";
import { ProductColumn } from "@/components/admin/products/columns";

// Format price helper
const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

export default async function ProductsPage() {
    const products = await (db.product as any).findMany({
        include: {
            category: true,
            collection: true,
            images: {
                take: 1,
                select: {
                    url: true,
                },
            },
        },
        orderBy: [
            { sortOrder: "asc" },
            { createdAt: "desc" },
        ],
    });

    const newArrivalMap = new Map<string, boolean>();
    try {
        const rows: any = await db.$queryRawUnsafe(`SELECT id, isNewArrival FROM \`Product\``);
        if (Array.isArray(rows)) {
            rows.forEach((r: any) => newArrivalMap.set(r.id, Boolean(r.isNewArrival)));
        }
    } catch {
        // Fallback to item.isNewArrival if raw query fails
    }

    const formattedProducts: ProductColumn[] = products.map((item: any) => ({
        id: item.id,
        name: item.name,
        isFeatured: item.isFeatured,
        isNewArrival: newArrivalMap.has(item.id) ? Boolean(newArrivalMap.get(item.id)) : Boolean(item.isNewArrival),
        isArchived: item.isArchived,
        price: formatter.format(item.basePrice.toNumber()), // Use basePrice for list
        priceValue: item.basePrice.toNumber(),
        category: item.category?.name || "Uncategorized",
        categoryId: item.categoryId || "",
        collection: item.collection?.name || "None",
        collectionId: item.collectionId || "",
        imageUrl: item.images?.[0]?.url || "",
        sortOrder: item.sortOrder ?? 0,
        createdAt: format(item.createdAt, "MMMM do, yyyy"),
    }));

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <ProductClient data={formattedProducts} />
            </div>
        </div>
    );
}
