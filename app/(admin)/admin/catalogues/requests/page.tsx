import { redirect } from "next/navigation";

export default function CatalogueRequestsRedirect() {
    redirect("/admin/leads?type=catalogue_request");
}
