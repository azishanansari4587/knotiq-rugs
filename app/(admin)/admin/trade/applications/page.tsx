import { redirect } from "next/navigation";

export default function TradeApplicationsRedirect() {
    redirect("/admin/leads?type=trade_application");
}
