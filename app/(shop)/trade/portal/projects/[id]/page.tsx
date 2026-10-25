import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireTradeApproved } from "@/lib/trade-auth";
import { getTradeProjectById } from "@/actions/trade-portal";
import { ProjectDetailClient } from "@/components/trade/ProjectDetailClient";

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  return {
    title: `Project Board #${params.id.slice(0, 8)}`,
  };
}

export default async function ProjectDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireTradeApproved("/trade/portal/projects");
  const account = session.tradeAccount!;
  const params = await props.params;

  let project: any = null;
  try {
    project = await getTradeProjectById(params.id);
  } catch (err) {
    notFound();
  }

  return (
    <ProjectDetailClient
      project={{
        ...project,
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
        items: project.items.map((it: any) => ({
          ...it,
          createdAt: it.createdAt.toISOString(),
        })),
      }}
      currency={account.currency || "USD"}
    />
  );
}
