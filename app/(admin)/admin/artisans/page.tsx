import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getArtisans } from "@/actions/artisan";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import ArtisansClient from "@/components/admin/artisans/ArtisansClient";

export const revalidate = 0;

export default async function ArtisansAdminPage() {
  const artisans = await getArtisans();

  const formattedArtisans = artisans.map((artisan) => ({
    id: artisan.id,
    name: artisan.name,
    slug: artisan.slug,
    title: artisan.title,
    experience: artisan.experience,
    location: artisan.location,
    bio: artisan.bio,
    imageUrl: artisan.imageUrl,
    isActive: Boolean(artisan.isActive),
    productCount: artisan.productCount || 0,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Master Artisans & Weavers"
        description="Manage craftspeople profiles displayed on rug details and storefront directory."
        primaryAction={
          <Button asChild className="gap-2">
            <Link href="/admin/artisans/new">
              <Plus className="w-4 h-4" /> Add Master Artisan
            </Link>
          </Button>
        }
      />

      <ArtisansClient data={formattedArtisans} />
    </div>
  );
}
