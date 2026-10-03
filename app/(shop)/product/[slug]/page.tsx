import { Metadata } from "next";
import { db } from "@/lib/db";
import ProductView from "@/components/frontend/ProductView";
import { notFound } from "next/navigation";
import { isInWishlist } from "@/actions/wishlist";
import { getGlobalSettings } from "@/actions/global-settings";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// 👇 Generate dynamic metadata for SEO
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const cleanSlug = decodeURIComponent(slug).trim();

  const product = await db.product.findUnique({
    where: { slug: cleanSlug },
    select: {
      name: true,
      description: true,
      shortDesc: true,
      metaTitle: true,
      metaDesc: true,
      basePrice: true,
      images: { select: { url: true, altText: true }, take: 1 },
      category: { select: { name: true } },
    },
  });

  if (!product) {
    return {
      title: 'Product Not Found',
      description: 'The requested product could not be found.',
    };
  }

  const title = product.metaTitle || product.name;
  const description = product.metaDesc || product.shortDesc || product.description.slice(0, 160);
  const imageUrl = product.images[0]?.url || '/placeholder.jpg';
  const imageAlt = product.images[0]?.altText || product.name;

  return {
    title,
    description,
    keywords: [
      product.name,
      product.category.name,
      'luxury rug',
      'handmade carpet',
      'premium home decor',
    ],
    openGraph: {
      title,
      description,
      type: 'website',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  // 1. Slug ko saaf karo (URL decoding)
  const cleanSlug = decodeURIComponent(slug).trim();

  const product = await db.product.findUnique({
    where: {
      slug: cleanSlug,
    },
    include: {
      images: true,
      variants: true,
      specs: true,
      category: true,
      collection: true,
      artisan: true,
    },
  });

  if (!product) return notFound();

  // If no specific artisan assigned to product, fetch default master artisan (e.g. Mohammed Arif)
  let productArtisan = product.artisan;
  if (!productArtisan) {
    productArtisan = await db.artisan.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });
  }

  // Fetch other color variants (same product, different color options)
  // Group variants by color and create "virtual" color products
  const uniqueColorVariants = Array.from(
    new Map(
      product.variants
        .filter(v => v.color && v.stock > 0) // Only in-stock variants with colors
        .map(v => [v.color, v]) // Group by color, keep first variant of each color
    ).values()
  );

  // Create simplified product objects for each color variant
  const otherColorProducts = uniqueColorVariants.slice(1).map(variant => ({
    ...product,
    id: `${product.id}-${variant.color}`, // Virtual ID for React key
    slug: product.slug,
    images: product.images.filter(img =>
      img.color === variant.color || (!img.color && img.isMain)
    ),
    variants: [variant],
  }));

  // Fetch similar products (same category or collection, exclude current)
  const similarProducts = await db.product.findMany({
    where: {
      OR: [
        { categoryId: product.categoryId },
        { collectionId: product.collectionId || undefined },
      ],
      id: { not: product.id },
      isArchived: false,
    },
    include: {
      images: { take: 1 }, // Just take the first image, regardless of isMain
      variants: { take: 1 },
    },
    take: 4,
  });

  // Fetch global settings for price visibility
  const settings = await getGlobalSettings();
  const isPriceVisible = settings.isPriceVisible;

  // Serialize product data - Convert Decimal to number for Client Component
  const serializedProduct = {
    ...product,
    basePrice: Number(product.basePrice),
    variants: product.variants.map(variant => ({
      ...variant,
      price: Number(variant.price),
    })),
  };

  // Serialize other colors
  const serializedOtherColors = otherColorProducts.map(p => ({
    ...p,
    basePrice: Number(p.basePrice),
    variants: p.variants.map(v => ({ ...v, price: Number(v.price) })),
  }));

  // Serialize similar products
  const serializedSimilarProducts = similarProducts.map(p => ({
    ...p,
    basePrice: Number(p.basePrice),
    variants: p.variants.map(v => ({ ...v, price: Number(v.price) })),
  }));

  // Check if product is in wishlist
  const productInWishlist = await isInWishlist(product.id);

  return (
    <ProductView
      product={serializedProduct}
      otherColors={serializedOtherColors}
      similarProducts={serializedSimilarProducts}
      isInWishlist={productInWishlist}
      isPriceVisible={isPriceVisible}
      // artisan={productArtisan}
      supportPhone={settings.supportPhone}
    />
  );
}