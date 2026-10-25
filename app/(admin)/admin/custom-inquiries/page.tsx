import { redirect } from "next/navigation";

export default function CustomInquiriesRedirect() {
    redirect("/admin/leads?type=custom_order");
}
