import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import ProjectForm from "@/components/admin/ProjectForm";

interface EditProjectPageProps {
    params: {
        id: string;
    };
}

export default async function EditProjectPage({ params }: EditProjectPageProps) {
    const { id } = await params;

    const project = await db.project.findUnique({
        where: { id },
    });

    if (!project) {
        notFound();
    }

    return (
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                {/* Header Section */}
                <div className="flex items-center gap-4">
                    <Link href="/admin/projects">
                        <Button variant="outline" size="icon" className="border-stone-300">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h2 className="text-3xl font-serif font-medium text-stone-900">Edit Project</h2>
                        <p className="text-stone-500 mt-1">Update project details and images.</p>
                    </div>
                </div>

                <Separator className="bg-stone-200" />

                {/* Form Component Call */}
                <div className="max-w-7xl">
                    <ProjectForm initialData={project} />
                </div>
            </div>
        </div>
    );
}
