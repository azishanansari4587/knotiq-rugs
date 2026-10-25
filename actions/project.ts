"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";

interface CreateProjectData {
    title: string;
    slug: string;
    subtitle: string; // Designer Name
    description: string;
    location: string;
    year: string;
    coverImage: string;
    gallery: string; // Comma-separated URLs
    colorTheme: string;
}

export async function createProject(formData: FormData) {
    try {
        await requireAdmin();
        // Extract form data
        const title = formData.get("title") as string;
        const slug = formData.get("slug") as string;
        const subtitle = formData.get("subtitle") as string;
        const description = formData.get("description") as string;
        const location = formData.get("location") as string;
        const year = formData.get("year") as string;
        const coverImage = formData.get("coverImage") as string;
        const galleryInput = formData.get("gallery") as string;
        const colorTheme = formData.get("colorTheme") as string;

        // Validate required fields
        if (!title || !slug || !subtitle || !description || !location || !year || !coverImage) {
            return {
                success: false,
                message: "All required fields must be filled",
            };
        }

        // Convert comma-separated gallery URLs to JSON array
        const galleryArray = galleryInput
            ? galleryInput
                .split(",")
                .map((url) => url.trim())
                .filter((url) => url.length > 0)
            : [];

        // Check if slug already exists
        const existingProject = await db.project.findUnique({
            where: { slug },
        });

        if (existingProject) {
            return {
                success: false,
                message: "A project with this slug already exists",
            };
        }

        // Create the project
        await db.project.create({
            data: {
                title,
                slug,
                subtitle,
                description,
                location,
                year,
                coverImage,
                gallery: galleryArray,
                colorTheme,
            },
        });

        // Revalidate the projects page
        revalidatePath("/projects");

        return {
            success: true,
            message: "Project created successfully",
        };
    } catch (error) {
        console.error("Error creating project:", error);
        return {
            success: false,
            message: error instanceof Error ? error.message : "Failed to create project",
        };
    }
}
// Update an existing project
export async function updateProject(formData: FormData) {
    try {
        await requireAdmin();
        const id = formData.get("id") as string;
        const title = formData.get("title") as string;
        const slug = formData.get("slug") as string;
        const subtitle = formData.get("subtitle") as string;
        const description = formData.get("description") as string;
        const location = formData.get("location") as string;
        const year = formData.get("year") as string;
        // Cover Image can be null if not updating
        const coverImage = formData.get("coverImage") as string;
        const galleryInput = formData.get("gallery") as string;
        const colorTheme = formData.get("colorTheme") as string;

        if (!id || !title || !slug || !subtitle) {
            return {
                success: false,
                message: "Missing required fields",
            };
        }

        // Convert comma-separated gallery URLs to JSON array
        const galleryArray = galleryInput
            ? galleryInput
                .split(",")
                .map((url) => url.trim())
                .filter((url) => url.length > 0)
            : [];

        // Prepare update data
        const updateData: any = {
            title,
            slug,
            subtitle,
            description,
            location,
            year,
            gallery: galleryArray,
            colorTheme,
        };

        // Only update cover image if provided
        if (coverImage) {
            updateData.coverImage = coverImage;
        }

        await db.project.update({
            where: { id },
            data: updateData,
        });

        revalidatePath("/admin/projects");
        revalidatePath("/projects");

        return {
            success: true,
            message: "Project updated successfully",
        };
    } catch (error) {
        console.error("Error updating project:", error);
        return {
            success: false,
            message: "Failed to update project",
        };
    }
}

// Delete a project
export async function deleteProject(id: string) {
    try {
        await requireAdmin();
        await db.project.delete({
            where: { id },
        });

        revalidatePath("/admin/projects");
        revalidatePath("/projects");

        return {
            success: true,
            message: "Project deleted successfully",
        };
    } catch (error) {
        console.error("Error deleting project:", error);
        return {
            success: false,
            message: "Failed to delete project",
        };
    }
}

export async function deleteProjects(ids: string[]) {
    try {
        await requireAdmin();
        if (!ids || ids.length === 0) {
            return { success: false, message: "No projects selected" };
        }
        await db.project.deleteMany({
            where: { id: { in: ids } },
        });

        revalidatePath("/admin/projects");
        revalidatePath("/projects");

        return {
            success: true,
            message: `Deleted ${ids.length} projects successfully`,
        };
    } catch (error) {
        console.error("Error bulk deleting projects:", error);
        return {
            success: false,
            message: "Failed to delete projects",
        };
    }
}
