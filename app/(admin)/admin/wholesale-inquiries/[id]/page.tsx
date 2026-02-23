import { notFound } from "next/navigation";

import { getWholesaleInquiryById } from "@/actions/wholesale-inquiry";
import WholesaleInquiryDetailsClient from "@/components/admin/WholesaleInquiryDetailsClient";

interface WholesaleInquiryDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function WholesaleInquiryDetailsPage({ params }: WholesaleInquiryDetailsPageProps) {
    // Await params (Next.js 15 standard)
    const { id } = await params;

    const inquiry = await getWholesaleInquiryById(id);

    if (!inquiry) {
        notFound();
    }

    // Serialize data for client component
    const serializedInquiry = {
        ...inquiry,
        items: inquiry.items as any,
        userInfo: inquiry.userInfo as any,
        user: {
            ...inquiry.user,
            lastName: inquiry.user.lastName || "",
            phone: inquiry.user.phone || "",
        }
    };

    return <WholesaleInquiryDetailsClient inquiry={serializedInquiry} />;
}
