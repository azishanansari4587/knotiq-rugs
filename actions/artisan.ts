/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-session";

export interface ArtisanInput {
  name: string;
  title?: string;
  experience?: string;
  location?: string;
  bio?: string;
  imageUrl?: string;
  signature?: string;
  isActive?: boolean;
}

// Helper slugify
function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

// Sample initial master artisans for instant trust building
const DEFAULT_ARTISANS = [
  {
    name: "Mohammed Arif",
    slug: "mohammed-arif",
    title: "Master Silk & Wool Weaver",
    experience: "22 Years",
    location: "Bhadohi, India",
    bio: "Mohammed Arif is a 3rd generation master artisan from Bhadohi, India's renowned carpet weaving hub. Specializing in intricate hand-knotted silk-wool blends with over 600 knots per square inch, his craftsmanship embodies generations of heritage, patience, and meticulous detail.",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=600&auto=format&fit=crop",
    signature: "Every knot carries a story of patience, passion, and perfection.",
    isActive: true,
  },
  {
    name: "Rajesh Kumar",
    slug: "rajesh-kumar",
    title: "Senior Dye Master & Artisan",
    experience: "18 Years",
    location: "Mirzapur, India",
    bio: "Rajesh is a master of natural organic dye formulations. Using traditional botanical extracts like madder root, indigo, and pomegranate peel, he produces vibrant, fade-resistant yarn colors that age gracefully over decades.",
    imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=600&auto=format&fit=crop",
    signature: "True beauty in a rug starts with pure, natural colors created by hand.",
    isActive: true,
  },
  {
    name: "Fatima Ansari",
    slug: "fatima-ansari",
    title: "Vintage Pattern Specialist",
    experience: "15 Years",
    location: "Varanasi, India",
    bio: "Fatima preserves ancient Persian and Mughal loom designs. Her keen eye for geometrical symmetry and custom color combinations ensures that every rug she oversees is a museum-quality masterpiece.",
    imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=600&auto=format&fit=crop",
    signature: "Weaving is the art of turning raw wool into timeless family heirlooms.",
    isActive: true,
  },
];

// Seed default artisans if table is empty
async function ensureDefaultArtisans() {
  try {
    const count = await db.artisan.count();
    if (count === 0) {
      for (const artisan of DEFAULT_ARTISANS) {
        await db.artisan.create({ data: artisan });
      }
    }
  } catch (err) {
    console.error("Failed to seed default artisans:", err);
  }
}

// Fetch all artisans (for admin & storefront)
export async function getArtisans() {
  try {
    await ensureDefaultArtisans();
    const artisans = await db.artisan.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return artisans.map((a) => ({
      ...a,
      productCount: a._count.products,
    }));
  } catch (error) {
    console.error("Error fetching artisans:", error);
    return [];
  }
}

// Fetch active artisans for public pages
export async function getActiveArtisans() {
  try {
    await ensureDefaultArtisans();
    return await db.artisan.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });
  } catch (error) {
    console.error("Error fetching active artisans:", error);
    return [];
  }
}

// Fetch single artisan by slug (with associated products)
export async function getArtisanBySlug(slug: string) {
  try {
    await ensureDefaultArtisans();
    const cleanSlug = decodeURIComponent(slug).trim();
    const artisan = await db.artisan.findUnique({
      where: { slug: cleanSlug },
      include: {
        products: {
          where: { isArchived: false },
          include: {
            images: { take: 1 },
            variants: { take: 1 },
          },
        },
      },
    });

    if (!artisan) return null;

    return {
      ...artisan,
      products: artisan.products.map((p) => ({
        ...p,
        basePrice: Number(p.basePrice),
        variants: p.variants.map((v) => ({
          ...v,
          price: Number(v.price),
        })),
      })),
    };
  } catch (error) {
    console.error("Error fetching artisan by slug:", error);
    return null;
  }
}

// Fetch single artisan by ID for admin edit
export async function getArtisanById(id: string) {
  try {
    await requireAdmin();
    return await db.artisan.findUnique({
      where: { id },
    });
  } catch (error) {
    console.error("Error fetching artisan by id:", error);
    return null;
  }
}

// Create new artisan
export async function createArtisan(data: ArtisanInput) {
  try {
    await requireAdmin();
    let slug = slugify(data.name);
    // Check if slug exists
    const existing = await db.artisan.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const artisan = await db.artisan.create({
      data: {
        name: data.name,
        slug,
        title: data.title || "Master Artisan",
        experience: data.experience || "15+ Years",
        location: data.location || "Bhadohi, India",
        bio: data.bio || "",
        imageUrl: data.imageUrl || null,
        signature: data.signature || null,
        isActive: data.isActive !== undefined ? data.isActive : true,
      },
    });

    revalidatePath("/admin/artisans");
    revalidatePath("/artisans");
    return { success: true, artisan };
  } catch (error: any) {
    console.error("Error creating artisan:", error);
    return { success: false, error: error.message || "Failed to create artisan" };
  }
}

// Update existing artisan
export async function updateArtisan(id: string, data: ArtisanInput) {
  try {
    await requireAdmin();
    const existing = await db.artisan.findUnique({ where: { id } });
    if (!existing) return { success: false, error: "Artisan not found" };

    let slug = existing.slug;
    if (data.name && data.name !== existing.name) {
      slug = slugify(data.name);
      const duplicate = await db.artisan.findFirst({
        where: { slug, id: { not: id } },
      });
      if (duplicate) {
        slug = `${slug}-${Date.now().toString().slice(-4)}`;
      }
    }

    const updated = await db.artisan.update({
      where: { id },
      data: {
        name: data.name,
        slug,
        title: data.title,
        experience: data.experience,
        location: data.location,
        bio: data.bio,
        imageUrl: data.imageUrl,
        signature: data.signature,
        isActive: data.isActive,
      },
    });

    revalidatePath("/admin/artisans");
    revalidatePath(`/admin/artisans/${id}`);
    revalidatePath("/artisans");
    revalidatePath(`/artisans/${updated.slug}`);
    return { success: true, artisan: updated };
  } catch (error: any) {
    console.error("Error updating artisan:", error);
    return { success: false, error: error.message || "Failed to update artisan" };
  }
}

// Delete artisan
export async function deleteArtisan(id: string) {
  try {
    await requireAdmin();
    await db.artisan.delete({ where: { id } });
    revalidatePath("/admin/artisans");
    revalidatePath("/artisans");
    return { success: true };
  } catch (error: any) {
    console.error("Error deleting artisan:", error);
    return { success: false, error: error.message || "Failed to delete artisan" };
  }
}

// Bulk delete artisans
export async function deleteArtisans(ids: string[]) {
  try {
    await requireAdmin();
    if (!ids || ids.length === 0) return { success: false, error: "No artisans selected" };
    await db.artisan.deleteMany({
      where: { id: { in: ids } },
    });
    revalidatePath("/admin/artisans");
    revalidatePath("/artisans");
    return { success: true, message: `Deleted ${ids.length} artisans successfully` };
  } catch (error: any) {
    console.error("Error deleting artisans:", error);
    return { success: false, error: error.message || "Failed to delete artisans" };
  }
}
