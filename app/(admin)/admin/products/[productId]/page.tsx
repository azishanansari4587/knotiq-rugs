import { db } from "@/lib/db";
import ProductForm from "@/components/admin/ProductForm";

interface ProductPageProps {
    params: Promise<{
        productId: string;
    }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
    const resolvedParams = await params;

    // Fetch dependencies for dropdowns
    const categories = await db.category.findMany();
    const collections = await db.collection.findMany();

    const isNew = resolvedParams.productId === "new";
    // Product number for new SKUs (AOMR-101 for product 1, AOMR-201 for product 2, ...)
    const nextSerial = isNew ? (await db.product.count()) + 1 : undefined;
    let product = null;

    if (!isNew) {
        const rawProduct = await db.product.findUnique({
            where: {
                id: resolvedParams.productId,
            },
            include: {
                images: true,
                variants: true,
                specs: true,
            },
        });

        // 👇 YAHAN SERIALIZATION FIX ADD KIYA HAI 👇
        if (rawProduct) {
            let isNewArrival = Boolean((rawProduct as any).isNewArrival);
            try {
                const rows: any = await db.$queryRawUnsafe(
                    `SELECT isNewArrival FROM \`Product\` WHERE id = ? LIMIT 1`,
                    resolvedParams.productId
                );
                if (Array.isArray(rows) && rows.length > 0) {
                    isNewArrival = Boolean(rows[0].isNewArrival);
                }
            } catch {
                // ignore
            }

            product = {
                ...rawProduct,
                isNewArrival,
                // Prisma Decimal ko plain JavaScript Number me convert karo
                basePrice: Number(rawProduct.basePrice),
                
                // Variants ke andar ki price ko bhi convert karna zaroori hai
                variants: rawProduct.variants.map((variant) => ({
                    ...variant,
                    price: Number(variant.price),
                })),
                
                // Dates ko string bana lena best practice hai (optional but recommended)
                createdAt: rawProduct.createdAt.toISOString(),
                updatedAt: rawProduct.updatedAt.toISOString(),
            };
        }
    }

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <ProductForm
                    initialData={product}
                    categories={categories}
                    collections={collections}
                    nextSerial={nextSerial}
                />
            </div>
        </div>
    );
}
