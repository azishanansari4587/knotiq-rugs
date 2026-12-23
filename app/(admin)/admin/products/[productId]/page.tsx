import { db } from "@/lib/db";
import ProductForm from "@/components/admin/ProductForm";

interface ProductPageProps {
    params: Promise<{
        productId: string;
    }>;
    searchParams?: Promise<{ copyFrom?: string }>;
}

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
    const resolvedParams = await params;
    const copyFromId = (await searchParams)?.copyFrom;

    // Fetch dependencies for dropdowns
    const categories = await db.category.findMany();
    const collections = await db.collection.findMany();

    const isNew = resolvedParams.productId === "new";
    // Product number for new SKUs (AOMR-101 for product 1, AOMR-201 for product 2, ...)
    const nextSerial = isNew ? (await db.product.count()) + 1 : undefined;
    let product = null;
    let copyFrom = null;

    // "Duplicate": /admin/products/new?copyFrom=<id> opens the create form pre-filled from that product
    const sourceId = isNew ? copyFromId : resolvedParams.productId;

    if (sourceId) {
        const rawProduct = await db.product.findUnique({
            where: {
                id: sourceId,
            },
            include: {
                // same order the storefront uses, so the saved photo order survives re-opening the form
                images: { orderBy: [{ createdAt: "asc" }, { isMain: "desc" }] },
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
                    sourceId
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

    if (isNew && product) {
        const { id: _id, slug: _slug, createdAt: _c, updatedAt: _u, ...rest } = product as any;
        copyFrom = {
            ...rest,
            name: `${product.name} (Copy)`,
            // these point at the original product
            canonicalUrl: "",
            externalListings: null,
            // new SKUs are generated on save (SKUs must be unique)
            variants: product.variants.map((v: any) => ({ ...v, sku: "" })),
            specs: (product.specs || []).map(({ id: _sid, productId: _pid, ...spec }: any) => spec),
        };
        product = null;
    }

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <ProductForm
                    initialData={product}
                    copyFrom={copyFrom}
                    categories={categories}
                    collections={collections}
                    nextSerial={nextSerial}
                />
            </div>
        </div>
    );
}
