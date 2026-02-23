import { db } from "@/lib/db";
import RequestsClient from "@/components/admin/CatalogueRequestsClient";

export default async function CatalogueRequestsPage() {
    const requests = await db.catalogueRequest.findMany({
        include: {
            catalogue: {
                select: {
                    title: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return <RequestsClient requests={requests} />;
}
