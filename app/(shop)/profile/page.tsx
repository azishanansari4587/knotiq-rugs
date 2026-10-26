import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth-session";
import { getUserProfileWithAddresses } from "@/actions/profile";
import ProfileClient from "@/components/profile/ProfileClient";

export default async function ProfilePage() {
    // Check authentication via cryptographically signed session
    const session = await getCurrentSession();

    if (!session?.userId) {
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
