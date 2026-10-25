import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-session";
import { getLeadDetails } from "@/actions/leads";
import { LeadDetailsClient } from "@/components/admin/leads/LeadDetailsClient";
import { LeadType } from "@/types/leads";

export const metadata: Metadata = {
    title: "Lead Details | Knotiq Rugs Admin",
    robots: {
        index: false,
        follow: false,
    },
};

interface LeadDetailPageProps {
    params: Promise<{
        id: string;
    }>;
    searchParams: Promise<{
        type?: string;
    }>;
}

export default async function LeadDetailPage({
    params,
    searchParams,
}: LeadDetailPageProps) {
    await requireAdmin();
    const { id } = await params;
    const { type } = await searchParams;

    let leadData = null;

    if (type) {
        leadData = await getLeadDetails(id, type as LeadType);
    } else {
        // Fallback: iterate candidate types to find the lead
        const candidateTypes: LeadType[] = [
            "inquiry",
            "custom_order",
            "wholesale",
            "trade_application",
            "catalogue_request",
        ];

        for (const candidate of candidateTypes) {
            leadData = await getLeadDetails(id, candidate);
            if (leadData) break;
        }
    }

    if (!leadData) {
        notFound();
    }

    return (
        <LeadDetailsClient
            initialLead={leadData.lead}
            initialActivities={leadData.activities}
            initialNotes={leadData.notes}
        />
    );
}
