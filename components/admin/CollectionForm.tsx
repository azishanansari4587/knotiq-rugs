"use client";

import { createCollection, updateCollection } from "@/actions/collection";
import { useState } from "react";
import ImageUpload from "@/components/ui/image-upload";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { Collection } from "@prisma/client";
import { Button } from "@/components/ui/button";

interface CollectionFormProps {
    initialData?: Collection | null;
}

export default function CollectionForm({ initialData }: CollectionFormProps) {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || "");

    const title = initialData ? "Edit Collection" : "Create Collection";
    const action = initialData ? "Save changes" : "Create";

    async function handleSubmit(formData: FormData) {
        setIsSubmitting(true);

        // Append image URL to formData manually
        formData.set("imageUrl", imageUrl);

        let result;
        if (initialData) {
            result = await updateCollection(initialData.id, formData);
        } else {
            result = await createCollection(formData);
        }

        if (result.error) {
            toast.error(result.error);
            setIsSubmitting(false);
        } else {
            toast.success(initialData ? "Collection updated." : "Collection created.");
            setIsSubmitting(false);
            router.refresh();
            router.push("/admin/collections");
        }
    }

    return (
        <form action={handleSubmit} className="space-y-4 max-w-xl">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
            </div>
            {/* Image Upload */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                    Collection Image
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
                    placeholder="e.g. Winter Collection"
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
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push("/admin/collections")}
                >
                    Cancel
                </Button>

                <Button
                    type="submit"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Processing..." : action}
                </Button>
            </div>
        </form>
    );
}
