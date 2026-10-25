import { redirect } from "next/navigation";

interface CustomInquiryDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function CustomInquiryDetailsPageRedirect({
    params,
}: CustomInquiryDetailsPageProps) {
    const { id } = await params;
    redirect(`/admin/leads/${id}?type=custom_order`);
}
