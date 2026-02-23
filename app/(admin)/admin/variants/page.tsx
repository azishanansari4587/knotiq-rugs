import { format } from "date-fns";

import { db } from "@/lib/db";
import { VariantsClient } from "@/components/admin/variants/client";
import { VariantColumn } from "@/components/admin/variants/columns";

const VariantsPage = async () => {
    const variants = await db.productVariant.findMany({
        include: {
            product: {
                include: {
                    images: true // To get product image
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    const formattedVariants: VariantColumn[] = variants.map((item) => {
        // Attempt to find the main image, or fallback to first
        const mainImage = item.product.images.find(img => img.isMain) || item.product.images[0];

        return {
            id: item.id,
            sku: item.sku,
            productName: item.product.name,
            size: item.size,
            color: item.color,
            colorCode: item.colorCode,
            price: new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
            }).format(Number(item.price)),
            stock: item.stock,
            productImage: mainImage ? mainImage.url : "",
            createdAt: format(item.createdAt, "MMMM do, yyyy"),
        };
    });

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <VariantsClient data={formattedVariants} />
            </div>
        </div>
    );
};

export default VariantsPage;
