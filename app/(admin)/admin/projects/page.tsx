import { Plus } from "lucide-react";
import Link from "next/link";

import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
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
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-serif font-medium text-stone-900">Projects</h2>
                        <p className="text-stone-500 mt-1">Manage your portfolio projects and case studies.</p>
                    </div>
                    <Link href="/admin/projects/new">
                        <Button className="bg-stone-900 hover:bg-stone-800 text-white">
                            <Plus className="mr-2 h-4 w-4" />
                            Add New Project
                        </Button>
                    </Link>
                </div>

                <ProjectsClient data={formattedProjects} />
            </div>
        </div>
    );
}
