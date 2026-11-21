import { ToastProvider } from "@/components/providers/toast-provider";
import type { Metadata } from "next";
import { getCurrentSession } from "@/lib/auth-session";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { AdminShell } from "@/components/admin/AdminShell";
import "../globals.css";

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
    const headerList = await headers();
    const pathname = headerList.get("x-pathname") || "";
    const isLoginPage = pathname === "/admin/login";

    if (isLoginPage) {
        return (
            <html lang="en" suppressHydrationWarning>
                <body className="font-sans antialiased" suppressHydrationWarning>
                    <div className="min-h-screen bg-background text-foreground font-sans flex items-center justify-center p-4">
                        <ToastProvider />
                        {children}
                    </div>
                </body>
            </html>
        );
    }

    const session = await getCurrentSession();

    if (!session || session.role !== "ADMIN") {
        redirect("/admin/login?callbackUrl=/admin/dashboard");
    }

    return (
        <html lang="en" suppressHydrationWarning>
            <body className="font-sans antialiased" suppressHydrationWarning>
                <ToastProvider />
                <AdminShell user={session}>{children}</AdminShell>
            </body>
        </html>
    );
}
