import { db } from "@/lib/db";
import CataloguesClient from "@/components/CataloguesClient";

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
