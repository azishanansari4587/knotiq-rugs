import { redirect } from "next/navigation";

interface ContactDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function ContactDetailsPageRedirect({
    params,
}: ContactDetailsPageProps) {
    const { id } = await params;
    redirect(`/admin/leads/${id}?type=inquiry`);
}