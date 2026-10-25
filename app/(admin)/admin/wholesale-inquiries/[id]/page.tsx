import { redirect } from "next/navigation";

interface WholesaleInquiryDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function WholesaleInquiryDetailsPageRedirect({
    params,
}: WholesaleInquiryDetailsPageProps) {
    const { id } = await params;
    redirect(`/admin/leads/${id}?type=wholesale`);
}
