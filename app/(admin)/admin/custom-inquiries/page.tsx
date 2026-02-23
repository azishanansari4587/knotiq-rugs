import { format } from "date-fns";

import { db } from "@/lib/db";
import CustomInquiriesClient from "@/components/admin/custom-inquiries/CustomInquiriesClient";

export default async function AdminCustomInquiriesPage() {
    const inquiries = await db.customInquiry.findMany({
        orderBy: {
            createdAt: "desc",
        },
    });

    const pendingCount = inquiries.filter((i) => i.status === "PENDING").length;
    const inProductionCount = inquiries.filter((i) => i.status === "IN_PRODUCTION").length;

    const formattedInquiries = inquiries.map((inquiry) => ({
        id: inquiry.id,
        name: inquiry.name,
        clientType: inquiry.clientType,
        patternVision: inquiry.patternVision,
        dimensionType: inquiry.dimensionType,
        standardSize: inquiry.standardSize,
        customWidth: inquiry.customWidth ? Number(inquiry.customWidth) : null,
        customLength: inquiry.customLength ? Number(inquiry.customLength) : null,
        timeline: inquiry.timeline,
        status: inquiry.status,
        createdAt: format(inquiry.createdAt, "dd MMM yyyy"),
    }));

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                <CustomInquiriesClient
                    data={formattedInquiries}
                    pendingCount={pendingCount}
                    inProductionCount={inProductionCount}
                />
            </div>
        </div>
    );
}
