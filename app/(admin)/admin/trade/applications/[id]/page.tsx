import { redirect } from "next/navigation";

interface TradeAppDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

export default async function TradeAppDetailsPageRedirect({
    params,
}: TradeAppDetailsPageProps) {
    const { id } = await params;
    redirect(`/admin/leads/${id}?type=trade_application`);
}
