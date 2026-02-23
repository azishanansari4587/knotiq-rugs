/* eslint-disable @typescript-eslint/no-unused-vars */
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getUserProfileWithAddresses } from "@/actions/profile";
import ProfileClient from "@/components/profile/ProfileClient";

export default async function ProfilePage() {
    // Check authentication
    const cookieStore = await cookies();
    const userId = cookieStore.get("userId")?.value;

    if (!userId) {
        redirect("/login?redirect=/profile");
    }

    // Fetch user profile with addresses
    const result = await getUserProfileWithAddresses();

    if (!result.success || !result.data) {
        redirect("/login");
    }

    return (
        <ProfileClient profile={result.data} />
    );
}
