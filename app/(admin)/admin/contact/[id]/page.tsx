import { notFound } from "next/navigation";
import ContactDetailsClient from "@/components/admin/ContactDetailsClient";
import { db } from "@/lib/db";

// ✅ Type update kiya: Params ab Promise hai
interface ContactDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function ContactDetailsPage({ params }: ContactDetailsPageProps) {
    // ✅ FIX: Pehle params ko await karo
    const { id } = await params;

    const inquiry = await db.contactInquiry.findUnique({
        where: {
            id: id, // Ab ye sahi string value hai
        },
    });

    if (!inquiry) {
        notFound();
    }

    return <ContactDetailsClient inquiry={inquiry} />;
}