import { redirect } from "next/navigation";

export default function WholesaleInquiriesRedirect() {
    redirect("/admin/leads?type=wholesale");
}
