"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, X, FolderTree, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Category } from "@prisma/client";

import { createCategory, updateCategory } from "@/actions/category";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import ImageUpload from "@/components/ui/image-upload";
import { StickySaveBar } from "./product-form/StickySaveBar";

interface CategoryFormProps {
  initialData?: Category | null;
}

export default function CategoryForm({ initialData }: CategoryFormProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || "");
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [nameError, setNameError] = useState("");

  const title = initialData ? "Edit Category" : "Create Category";
  const actionLabel = initialData ? "Save changes" : "Create Category";

  const isDirty =
    (initialData?.imageUrl || "") !== imageUrl ||
    (initialData?.name || "") !== name ||
    (initialData?.description || "") !== description;

  // Unsaved changes browser prompt for edit page
  useEffect(() => {
    if (!initialData) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, initialData]);

  const handleDiscard = () => {
    if (confirm("Discard all changes to this category?")) {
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
      setNameError("Category name is required.");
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
          setImageUrl("");
          setName("");
          setDescription("");
        } else {
          router.refresh();
          router.push("/admin/categories");
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while saving category.");
      setIsSubmitting(false);
    }
  }

  const formFields = (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Category Image */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-stone-700">Category Cover Image</Label>
        <ImageUpload
          value={imageUrl ? [imageUrl] : []}
          disabled={isSubmitting}
          onChange={(url) => setImageUrl(url)}
          onRemove={() => setImageUrl("")}
        />
        <p className="text-[11px] text-muted-foreground">
          Recommended: High resolution square or 16:9 lifestyle image.
        </p>
      </div>

      {/* Name */}
      <div className="space-y-1.5">
        <Label htmlFor="category-name" className="text-xs font-semibold text-stone-700">
          Category Name <span className="text-red-500">*</span>
        </Label>
        <Input
          id="category-name"
          name="name"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (e.target.value.trim()) setNameError("");
          }}
          disabled={isSubmitting}
          placeholder="e.g. Persian Heritage Rugs"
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
        <Label htmlFor="category-desc" className="text-xs font-semibold text-stone-700">
          Description
        </Label>
        <Textarea
          id="category-desc"
          name="description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isSubmitting}
          placeholder="A collection of traditional hand-knotted Persian design rugs..."
          className="text-xs leading-relaxed"
        />
      </div>

      {/* Actions for Modal (Create) */}
      {!initialData && (
        <div className="flex justify-end gap-2.5 pt-3 border-t">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsOpen(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting}
            className="bg-stone-900 text-white hover:bg-stone-800"
          >
            {isSubmitting ? "Creating..." : actionLabel}
          </Button>
        </div>
      )}

      {/* Sticky Save Bar for Standalone Edit page */}
      {initialData && (
        <StickySaveBar
          isDirty={isDirty}
          isLoading={isSubmitting}
          onDiscard={handleDiscard}
          actionLabel={actionLabel}
          submitButtonId="category-submit-btn"
        />
      )}
    </form>
  );

  if (initialData) {
    return (
      <div className="max-w-2xl space-y-6">
        <Card className="border-stone-200 shadow-2xs">
          <CardHeader>
            <CardTitle className="text-xl font-serif flex items-center gap-2">
              <FolderTree className="w-5 h-5 text-stone-700" />
              {title}
            </CardTitle>
            <CardDescription>
              Configure taxonomy attributes and storefront landing media for this category.
            </CardDescription>
          </CardHeader>
          <CardContent>{formFields}</CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="bg-stone-900 text-white hover:bg-stone-800"
      >
        <Plus className="mr-2 h-4 w-4" />
        Add Category
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-y-auto max-h-[90vh] border border-stone-200">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h2 className="text-lg font-serif font-semibold text-stone-900">{title}</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 text-stone-500 hover:text-stone-900"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-6">{formFields}</div>
          </div>
        </div>
      )}
    </>
  );
}
