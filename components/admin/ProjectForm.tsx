"use client";

import { useState, useTransition, useEffect } from "react";
import { Loader2, Image as ImageIcon, Palette, Save } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { createProject, updateProject } from "@/actions/project";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ImageUpload from "@/components/ui/image-upload";
import { Project } from "@prisma/client";

interface ProjectFormProps {
    initialData?: Project;
}

export default function ProjectForm({ initialData }: ProjectFormProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [colorTheme, setColorTheme] = useState(initialData?.colorTheme || "bg-[#1c1917] text-stone-100");

    // Images State
    const [coverImage, setCoverImage] = useState(initialData?.coverImage || "");
    const [gallery, setGallery] = useState<string[]>(initialData?.gallery ? (initialData.gallery as string[]) : []);

    const isEdit = !!initialData;
    const actionLabel = isEdit ? "Save Changes" : "Create Project";
    const descriptionLabel = isEdit ? "Update project details." : "Create a new portfolio project with images and details.";
    const titleLabel = isEdit ? "Edit Project" : "Add New Project";

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!coverImage) {
            toast.error("Please upload a cover image");
            return;
        }

        const formData = new FormData(e.currentTarget);

        // Add ID if editing
        if (initialData) {
            formData.append("id", initialData.id);
        }

        startTransition(async () => {
            const result = isEdit
                ? await updateProject(formData)
                : await createProject(formData);

            if (result.success) {
                toast.success(result.message);
                router.push("/admin/projects");
                router.refresh();
            } else {
                toast.error(result.message);
            }
        });
    };

    return (
        <Card className="border-stone-200 shadow-sm">
            <CardHeader>
                <CardTitle className="text-stone-900 flex items-center gap-2">
                    <ImageIcon className="h-5 w-5" />
                    {titleLabel}
                </CardTitle>
                <CardDescription className="text-stone-500">
                    {descriptionLabel}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* --- Title & Slug --- */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Project Title <span className="text-red-500">*</span></Label>
                            <Input
                                id="title"
                                name="title"
                                defaultValue={initialData?.title}
                                placeholder="Luxury Villa Interior"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="slug">Slug <span className="text-red-500">*</span></Label>
                            <Input
                                id="slug"
                                name="slug"
                                defaultValue={initialData?.slug}
                                placeholder="luxury-villa-interior"
                                required
                            />
                        </div>
                    </div>

                    {/* --- Designer Name --- */}
                    <div className="space-y-2">
                        <Label htmlFor="subtitle">Designer Name <span className="text-red-500">*</span></Label>
                        <Input
                            id="subtitle"
                            name="subtitle"
                            defaultValue={initialData?.subtitle}
                            placeholder="Jane Doe Interiors"
                            required
                        />
                    </div>

                    {/* --- Location & Year --- */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="location">Location <span className="text-red-500">*</span></Label>
                            <Input
                                id="location"
                                name="location"
                                defaultValue={initialData?.location}
                                placeholder="Mumbai, India"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="year">Year <span className="text-red-500">*</span></Label>
                            <Input
                                id="year"
                                name="year"
                                defaultValue={initialData?.year}
                                placeholder="2024"
                                required
                            />
                        </div>
                    </div>

                    {/* --- Description --- */}
                    <div className="space-y-2">
                        <Label htmlFor="description">Description <span className="text-red-500">*</span></Label>
                        <Textarea
                            id="description"
                            name="description"
                            defaultValue={initialData?.description}
                            placeholder="Project details..."
                            rows={5}
                            required
                        />
                    </div>

                    {/* ======================================================== */}
                    {/* 👇 IMAGE UPLOAD SECTION */}
                    {/* ======================================================== */}

                    {/* 1. COVER IMAGE */}
                    <div className="space-y-4 border p-4 rounded-md bg-stone-50/50">
                        <Label className="text-stone-900 font-semibold">Cover Image <span className="text-red-500">*</span></Label>
                        <p className="text-xs text-stone-500 mb-2">Upload the main image for the card.</p>

                        <ImageUpload
                            value={coverImage ? [coverImage] : []}
                            disabled={isPending}
                            onChange={(url) => setCoverImage(url)}
                            onRemove={() => setCoverImage("")}
                        />
                        <input type="hidden" name="coverImage" value={coverImage} />
                    </div>

                    {/* 2. GALLERY IMAGES */}
                    <div className="space-y-4 border p-4 rounded-md bg-stone-50/50">
                        <Label className="text-stone-900 font-semibold">Gallery Images</Label>
                        <p className="text-xs text-stone-500 mb-2">Upload multiple shots for the project page.</p>

                        <ImageUpload
                            value={gallery}
                            disabled={isPending}
                            onChange={(url) => setGallery((prev) => [...prev, url])}
                            onRemove={(url) => setGallery((prev) => prev.filter((item) => item !== url))}
                        />
                        <input type="hidden" name="gallery" value={gallery.join(",")} />
                    </div>

                    {/* --- Color Theme --- */}
                    <div className="space-y-2">
                        <Label htmlFor="colorTheme" className="flex items-center gap-2">
                            <Palette className="h-4 w-4" /> Card Color Theme <span className="text-red-500">*</span>
                        </Label>
                        <Select name="colorTheme" value={colorTheme} onValueChange={setColorTheme} required>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a color theme" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="bg-[#1c1917] text-stone-100">
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[#1c1917] border border-stone-300" /><span>Dark Charcoal</span></div>
                                </SelectItem>
                                <SelectItem value="bg-[#f5f5f4] text-stone-900">
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[#f5f5f4] border border-stone-300" /><span>Light Stone</span></div>
                                </SelectItem>
                                <SelectItem value="bg-[#0f172a] text-blue-50">
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[#0f172a] border border-stone-300" /><span>Midnight Navy</span></div>
                                </SelectItem>
                                <SelectItem value="bg-[#2c3328] text-[#e8e8e3]">
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[#2c3328] border border-stone-300" /><span>Olive Drab</span></div>
                                </SelectItem>
                                <SelectItem value="bg-[#450a0a] text-stone-100">
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[#450a0a] border border-stone-300" /><span>Royal Burgundy</span></div>
                                </SelectItem>
                                <SelectItem value="bg-[#57534e] text-[#f5f5f4]">
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[#57534e] border border-stone-300" /><span>Warm Taupe</span></div>
                                </SelectItem>
                                <SelectItem value="bg-[#134e4a] text-teal-50">
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[#134e4a] border border-stone-300" /><span>Deep Teal</span></div>
                                </SelectItem>
                                <SelectItem value="bg-[#7c2d12] text-orange-50">
                                    <div className="flex items-center gap-2"><div className="w-4 h-4 rounded bg-[#7c2d12] border border-stone-300" /><span>Burnt Sienna</span></div>
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Preview */}
                    <div className="p-4 bg-stone-50 rounded-lg border border-stone-200">
                        <p className="text-xs font-medium text-stone-700 mb-2">Theme Preview:</p>
                        <div className={`${colorTheme} p-4 rounded-md transition-colors shadow-sm`}>
                            <p className="font-serif text-lg">Project Title</p>
                            <p className="text-sm opacity-80">Designer Name</p>
                        </div>
                    </div>

                    <Button type="submit" disabled={isPending} className="w-full bg-stone-900 hover:bg-stone-800 text-white">
                        {isPending ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {isEdit ? "Saving..." : "Creating..."}</>
                        ) : (
                            isEdit ? "Save Changes" : "Create Project"
                        )}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
