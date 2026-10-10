import { db } from "@/lib/db";
import CataloguesClient from "@/components/CataloguesClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Download Rug Catalogues | Luxury Lookbooks | Knotiq Rugs",
  description:
    "Download exclusive Knotiq Rugs design catalogues and trade lookbooks. Explore our latest hand-knotted patterns, material specs, and price guides.",
  alternates: {
    canonical: "https://www.knotiqrugs.com/catalogues",
  },
};

export default async function CataloguesPage() {
    // Fetch only published catalogues for public view
    const catalogues = await db.catalogue.findMany({
        where: {
            status: "PUBLISHED",
        },
        orderBy: {
            createdAt: "desc",
        },
        select: {
            id: true,
            title: true,
            description: true,
            coverImage: true,
            pdfUrl: true,
        },
    });

    return <CataloguesClient catalogues={catalogues} />;
}
