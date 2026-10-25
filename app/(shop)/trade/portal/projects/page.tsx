import React from "react";
import type { Metadata } from "next";
import { requireTradeApproved } from "@/lib/trade-auth";
import { getTradeProjects } from "@/actions/trade-portal";
import { ProjectsListClient } from "@/components/trade/ProjectsListClient";

export const metadata: Metadata = {
  title: "Projects & Client Boards",
};

export default async function ProjectsPage() {
  const session = await requireTradeApproved("/trade/portal/projects");
  const projects = await getTradeProjects();

  return (
    <ProjectsListClient
      projects={projects.map((p: any) => ({
        ...p,
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
      }))}
    />
  );
}
