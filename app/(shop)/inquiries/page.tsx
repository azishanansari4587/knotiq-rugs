import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth-session";
import {
    getMyCustomInquiries,
    getMyWholesaleInquiries,
    getMyCustomSizeRequests,
} from "@/actions/profile";
import InquiriesClient from "@/components/inquiries/InquiriesClient";

export default async function InquiriesPage() {
    // Check authentication via cryptographically signed session
    const session = await getCurrentSession();

    if (!session?.userId) {
        redirect("/login?redirect=/inquiries");
    }

    // Fetch all inquiry types
    const [customInquiries, wholesaleInquiries, customSizeRequests] = await Promise.all([
        getMyCustomInquiries(),
        getMyWholesaleInquiries(),
        getMyCustomSizeRequests(),
    ]);

    // Serialize data for client component (convert Decimal to number)
    const serializedCustomSizeRequests = customSizeRequests.map((request: any) => ({
        ...request,
        product: request.product
            ? {
                ...request.product,
                basePrice: Number(request.product.basePrice),
            }
            : null,
    }));

    const serializedWholesaleInquiries = wholesaleInquiries.map((inquiry: any) => ({
        ...inquiry,
        items: inquiry.items.map((item: any) => ({
            ...item,
            basePrice: Number(item.basePrice),
        })),
    }));

    return (
        <InquiriesClient
            customInquiries={customInquiries}
            wholesaleInquiries={serializedWholesaleInquiries}
            customSizeRequests={serializedCustomSizeRequests}
        />
    );
}
