import { format } from "date-fns";

import { getWholesaleInquiries } from "@/actions/wholesale-inquiry";
import WholesaleInquiriesClient from "@/components/admin/wholesale-inquiries/WholesaleInquiriesClient";

export default async function WholesaleInquiriesPage() {
    const inquiries = await getWholesaleInquiries();

    const pendingCount = inquiries.filter((i) => i.status === "PENDING").length;
    const quotedCount = inquiries.filter((i) => i.status === "QUOTED").length;

    const formattedInquiries = inquiries.map((inquiry) => ({
        id: inquiry.id,
        status: inquiry.status,
        notes: inquiry.notes,
        createdAt: format(inquiry.createdAt, "dd MMM yyyy"),
        userFirstName: inquiry.user.firstName,
        userLastName: inquiry.user.lastName,
        userEmail: inquiry.user.email,
        userPhone: inquiry.user.phone,
        items: inquiry.items,
    }));

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <WholesaleInquiriesClient
                    data={formattedInquiries}
                    pendingCount={pendingCount}
                    quotedCount={quotedCount}
                />
            </div>
        </div>
    );
}
