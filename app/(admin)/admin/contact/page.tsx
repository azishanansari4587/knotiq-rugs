import { redirect } from "next/navigation";

export default function ContactPageRedirect() {
    redirect("/admin/leads?type=inquiry");
}
