import { notFound } from "next/navigation";

import { db } from "@/lib/db";
import CustomInquiryDetailsClient from "@/components/admin/CustomInquiryDetailsClient";

interface CustomInquiryDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function CustomInquiryDetailsPage({ params }: CustomInquiryDetailsPageProps) {
    // Await params (Next.js 15 standard)
    const { id } = await params;

    const inquiry = await db.customInquiry.findUnique({
        where: {
            id: id,
        },
    });

    if (!inquiry) {
        notFound();
    }

    // Serialize data for client component (handle Decimal and JSON types)
    const serializedInquiry = {
        ...inquiry,
        quotedPrice: inquiry.quotedPrice ? inquiry.quotedPrice.toString() : null,
        inspirationImages: inquiry.inspirationImages
            ? (inquiry.inspirationImages as string[])
            : null,
        customWidth: inquiry.customWidth ? Number(inquiry.customWidth) : null,
        customLength: inquiry.customLength ? Number(inquiry.customLength) : null,
    };

    return <CustomInquiryDetailsClient inquiry={serializedInquiry} />;
}
