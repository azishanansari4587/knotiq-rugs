import React from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth-session";
import { getUnifiedLeads } from "@/actions/leads";
import { LeadsInboxClient } from "@/components/admin/leads/LeadsInboxClient";

export const metadata: Metadata = {
    title: "Leads CRM & Inquiries Inbox | Knotiq Rugs Admin",
    robots: {
        index: false,
        follow: false,
    },
};

interface LeadsPageProps {
    searchParams: Promise<{
        type?: string;
        stage?: string;
        sla?: string;
        search?: string;
    }>;
}

export default async function LeadsPage({ searchParams }: LeadsPageProps) {
    await requireAdmin();
    const resolvedParams = await searchParams;

    const { leads, stats } = await getUnifiedLeads({
        type: resolvedParams.type,
        stage: resolvedParams.stage,
        sla: resolvedParams.sla,
        search: resolvedParams.search,
    });

    return <LeadsInboxClient initialLeads={leads} initialStats={stats} />;
}
