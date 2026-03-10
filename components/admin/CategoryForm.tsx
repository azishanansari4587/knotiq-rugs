"use client";

import { createCategory, updateCategory } from "@/actions/category";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import ImageUpload from "@/components/ui/image-upload";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { Category } from "@prisma/client";
import { Button } from "@/components/ui/button";

interface CategoryFormProps {
    initialData?: Category | null;
}

export default function CategoryForm({ initialData }: CategoryFormProps) {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || "");

    const title = initialData ? "Edit Category" : "Create Category";
    const action = initialData ? "Save changes" : "Create";

    async function handleSubmit(formData: FormData) {
        setIsSubmitting(true);

        // Append image URL to formData manually
        formData.set("imageUrl", imageUrl);

        let result;
        if (initialData) {
            result = await updateCategory(initialData.id, formData);
        } else {
            result = await createCategory(formData);
        }

        if (result.error) {
            toast.error(result.error);
            setIsSubmitting(false);
        } else {
            toast.success(initialData ? "Category updated." : "Category created.");
            setIsOpen(false);
            setIsSubmitting(false);
            if (!initialData) {
                setImageUrl(""); // Reset only on create
            } else {
                router.refresh();
                router.push("/admin/categories");
            }
        }
    }

    // If initialData exists, we render the standard form (Edit Page).
    // If no initialData, we render the Modal trigger + Modal (Create List Page).
    // Ideally this should be split, but per instructions "Modify the existing form...".

    const formContent = (
        <form action={handleSubmit} className="space-y-4">
            {/* Image Upload */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                    Category Image
                </label>
                <ImageUpload
                    value={imageUrl ? [imageUrl] : []}
                    disabled={isSubmitting}
                    onChange={(url) => setImageUrl(url)}
                    onRemove={() => setImageUrl("")}
                />
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="name"
                    className="text-sm font-medium text-gray-700"
                >
                    Name
                </label>
                <input
                    type="text"
                    name="name"
                    id="name"
                    required
                    defaultValue={initialData?.name}
                    placeholder="e.g. Persian Rugs"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black"
                />
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="description"
                    className="text-sm font-medium text-gray-700"
                >
                    Description
                </label>
                <textarea
                    name="description"
                    id="description"
                    rows={3}
                    defaultValue={initialData?.description || ""}
                    placeholder="Optional description"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black resize-none"
                />
            </div>

            <div className="flex justify-end gap-3 pt-4">
                {!initialData && (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsOpen(false)}
                    >
                        Cancel
                    </Button>
                )}

                <Button
                    type="submit"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Processing..." : action}
                </Button>
            </div>
        </form>
    );

    if (initialData) {
        return (
            <div className="max-w-xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                    <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
                </div>
                {formContent}
            </div>
        )
    }

    return (
        <>
            <Button
                onClick={() => setIsOpen(true)}
            >
                <Plus className="mr-2 h-4 w-4" />
                Add New
            </Button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md bg-white rounded-lg shadow-xl overflow-y-auto max-h-[90vh]">
                        <div className="flex items-center justify-between px-6 py-4 border-b">
                            <h2 className="text-lg font-semibold">{title}</h2>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="text-gray-500 hover:text-black transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="p-6">
                            {formContent}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
