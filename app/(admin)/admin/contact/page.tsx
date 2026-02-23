import { format } from "date-fns";

import { db } from "@/lib/db";
import ContactClient from "@/components/admin/contact/ContactClient";

export default async function AdminContactPage() {
    const inquiries = await db.contactInquiry.findMany({
        orderBy: {
            createdAt: "desc",
        },
    });

    const unreadCount = inquiries.filter((i) => i.status === "UNREAD").length;

    const formattedInquiries = inquiries.map((inquiry) => ({
        id: inquiry.id,
        firstName: inquiry.firstName,
        lastName: inquiry.lastName,
        companyName: inquiry.companyName,
        email: inquiry.email,
        inquiryType: inquiry.inquiryType,
        status: inquiry.status,
        createdAt: format(inquiry.createdAt, "dd MMM yyyy"),
    }));

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <ContactClient data={formattedInquiries} unreadCount={unreadCount} />
            </div>
        </div>
    );
}
