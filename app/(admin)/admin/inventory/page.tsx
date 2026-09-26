import { db } from "@/lib/db";
import { InventoryTable, InventoryItem } from "@/components/admin/InventoryTable";

const InventoryPage = async () => {
    // Fetch all product variants with product details
    const variants = await db.productVariant.findMany({
        include: {
            product: {
                include: {
                    images: {
                        orderBy: {
                            createdAt: "asc",
                        },
                    },
                },
            },
        },
        orderBy: [
            { stock: "asc" }, // Show low stock items first
            { createdAt: "desc" },
        ],
    });

    // Format data for the table
    const inventoryData: InventoryItem[] = variants.map((variant) => {
        // Get main image or first available
        const mainImage = variant.product.images.find((img) => img.isMain) || variant.product.images[0];

        return {
            id: variant.id,
            sku: variant.sku,
            productName: variant.product.name,
            productImage: mainImage ? mainImage.url : "",
            size: variant.size,
            color: variant.color,
            colorCode: variant.colorCode,
            price: new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
            }).format(Number(variant.price)),
            stock: variant.stock,
            fulfillmentType: variant.fulfillmentType || (variant.product as any).fulfillmentType || "Ready to ship",
            deliveryProcess: variant.deliveryProcess || (variant.product as any).deliveryProcess || "",
        };
    });

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <InventoryTable data={inventoryData} />
            </div>
        </div>
    );
};

export default InventoryPage;
