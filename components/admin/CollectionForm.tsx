"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Collection } from "@prisma/client";
import { Library, AlertCircle } from "lucide-react";

import { createCollection, updateCollection } from "@/actions/collection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import ImageUpload from "@/components/ui/image-upload";
import { StickySaveBar } from "./product-form/StickySaveBar";

interface CollectionFormProps {
  initialData?: Collection | null;
}

export default function CollectionForm({ initialData }: CollectionFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || "");
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [nameError, setNameError] = useState("");

  const title = initialData ? "Edit Collection" : "Create Collection";
  const actionLabel = initialData ? "Save changes" : "Create Collection";

  const isDirty =
    (initialData?.imageUrl || "") !== imageUrl ||
    (initialData?.name || "") !== name ||
    (initialData?.description || "") !== description;

  // Unsaved changes browser prompt
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handleDiscard = () => {
    if (confirm("Discard all changes to this collection?")) {
      setImageUrl(initialData?.imageUrl || "");
      setName(initialData?.name || "");
      setDescription(initialData?.description || "");
      setNameError("");
      toast.info("Changes discarded.");
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setNameError("Collection name is required.");
      return;
    }
    setNameError("");

    setIsSubmitting(true);
    const formData = new FormData();
    formData.set("name", name.trim());
    formData.set("description", description.trim());
    formData.set("imageUrl", imageUrl);

    try {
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
    } catch (err) {
      console.error(err);
      toast.error("Failed to save collection.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6 pb-20">
      <Card className="border-stone-200 shadow-2xs">
        <CardHeader>
          <CardTitle className="text-xl font-serif flex items-center gap-2">
            <Library className="w-5 h-5 text-stone-700" />
            {title}
          </CardTitle>
          <CardDescription>
            Curate thematic rug groupings with seasonal banners and design narratives.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Image Upload */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-stone-700">Collection Hero Banner</Label>
              <ImageUpload
                value={imageUrl ? [imageUrl] : []}
                disabled={isSubmitting}
                onChange={(url) => setImageUrl(url)}
                onRemove={() => setImageUrl("")}
              />
              <p className="text-[11px] text-muted-foreground">
                High-resolution architectural or room setting image for the collection showcase.
              </p>
            </div>

            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="collection-name" className="text-xs font-semibold text-stone-700">
                Collection Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="collection-name"
                name="name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (e.target.value.trim()) setNameError("");
                }}
                disabled={isSubmitting}
                placeholder="e.g. Vintage Oushak Reimagined"
                className={nameError ? "border-red-400 focus-visible:ring-red-400" : ""}
              />
              {nameError && (
                <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {nameError}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="collection-desc" className="text-xs font-semibold text-stone-700">
                Editorial Description
              </Label>
              <Textarea
                id="collection-desc"
                name="description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isSubmitting}
                placeholder="The narrative theme, palette inspiration, and artistic philosophy behind this collection..."
                className="text-xs leading-relaxed"
              />
            </div>

            {/* Sticky Save Bar */}
            <StickySaveBar
              isDirty={isDirty}
              isLoading={isSubmitting}
              onDiscard={handleDiscard}
              actionLabel={actionLabel}
              submitButtonId="collection-submit-btn"
            />
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
