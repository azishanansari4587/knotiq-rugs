import { format } from "date-fns";
import Link from "next/link";
import { Plus } from "lucide-react";

import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import CataloguesClient from "@/components/admin/catalogues/CataloguesClient";

export default async function AdminCataloguesPage() {
  const catalogues = await db.catalogue.findMany({
    include: {
      _count: {
        select: {
          requests: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const formattedCatalogues = catalogues.map((catalogue) => ({
    id: catalogue.id,
    title: catalogue.title,
    description: catalogue.description,
    coverImage: catalogue.coverImage,
    pdfUrl: catalogue.pdfUrl,
    status: catalogue.status,
    requestCount: catalogue._count.requests,
    createdAt: format(catalogue.createdAt, "dd MMM yyyy"),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Catalogues"
        description="Manage downloadable digital catalogues and lookbooks."
        primaryAction={
          <Button asChild>
            <Link href="/admin/catalogues/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Catalogue
            </Link>
          </Button>
        }
      />

      <CataloguesClient data={formattedCatalogues} />
    </div>
  );
}
