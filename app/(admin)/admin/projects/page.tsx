import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import ProjectsClient from "@/components/admin/projects/ProjectsClient";

export default async function AdminProjectsPage() {
  const projects = await db.project.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  const formattedProjects = projects.map((project) => ({
    id: project.id,
    title: project.title,
    slug: project.slug,
    subtitle: project.subtitle,
    location: project.location,
    year: project.year,
    coverImage: project.coverImage,
    colorTheme: project.colorTheme,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Manage your portfolio projects and architectural case studies."
        primaryAction={
          <Button asChild>
            <Link href="/admin/projects/new">
              <Plus className="mr-2 h-4 w-4" />
              Add New Project
            </Link>
          </Button>
        }
      />

      <ProjectsClient data={formattedProjects} />
    </div>
  );
}
