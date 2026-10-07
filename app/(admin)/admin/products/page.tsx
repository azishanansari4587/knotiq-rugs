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
    const products = await db.product.findMany({
        include: {
            category: true,
            collection: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    const formattedProducts: ProductColumn[] = products.map((item) => ({
        id: item.id,
        name: item.name,
        isFeatured: item.isFeatured,
        isArchived: item.isArchived,
        price: formatter.format(item.basePrice.toNumber()), // Use basePrice for list
        priceValue: item.basePrice.toNumber(),
        category: item.category.name,
        collection: item.collection?.name || "None",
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
