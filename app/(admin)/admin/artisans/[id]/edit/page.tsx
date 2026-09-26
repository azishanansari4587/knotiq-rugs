import React from "react";
import { notFound } from "next/navigation";
import { getArtisanById } from "@/actions/artisan";
import ArtisanForm from "@/components/admin/ArtisanForm";

interface EditArtisanPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditArtisanPage({ params }: EditArtisanPageProps) {
  const { id } = await params;
  const artisan = await getArtisanById(id);

  if (!artisan) return notFound();

  return (
    <div className="p-6">
      <ArtisanForm initialData={artisan} />
    </div>
  );
}
