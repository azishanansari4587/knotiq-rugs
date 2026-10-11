import Sidebar from "@/components/admin/Sidebar";
import { ToastProvider } from "@/components/providers/toast-provider";
import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth-session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
    title: "Knotiq Rugs Admin",
    description: "Knotiq Rugs Administration Dashboard",
    robots: {
        index: false,
        follow: false,
    },
    icons: {
        icon: [
            { url: "/favicon.ico" },
            { url: "/icon.png", sizes: "192x192", type: "image/png" },
        ],
        apple: [
            { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
        ],
    },
};

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getCurrentSession();

    if (!session || session.role !== "ADMIN") {
        redirect("/login?callbackUrl=/admin/dashboard");
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <ToastProvider />
            <Sidebar />
            <main className="md:pl-64 min-h-screen transition-all duration-200">
                <div className="p-4 md:p-8 lg:p-12 mt-10 md:mt-0">{children}</div>
            </main>
        </div>
    );
}

