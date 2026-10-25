"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Edit,
  Trash2,
  FolderTree,
  ArrowUpDown,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Save,
  Check,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  createBlogCategory,
  updateBlogCategory,
  deleteBlogCategory,
  reorderBlogCategories,
} from "@/actions/admin-blog";

export interface BlogCategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  sortOrder: number;
  metaTitle?: string | null;
  metaDesc?: string | null;
  _count?: { posts: number };
}

interface CategoriesClientProps {
  categories: BlogCategoryItem[];
}

export default function CategoriesClient({ categories: initialCategories }: CategoriesClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [categories, setCategories] = useState(initialCategories);
  const [viewMode, setViewMode] = useState<"list" | "reorder">("list");

  // Form modal state
  const [isOpen, setIsOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<BlogCategoryItem | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDesc, setMetaDesc] = useState("");

  // Delete state
  const [catToDelete, setCatToDelete] = useState<BlogCategoryItem | null>(null);

  // Sync state if initial changes
  React.useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setName("");
    setSlug("");
    setDescription("");
    setSortOrder(categories.length);
    setMetaTitle("");
    setMetaDesc("");
    setIsOpen(true);
  };

  const handleOpenEdit = (c: BlogCategoryItem) => {
    setEditingCategory(c);
    setName(c.name);
    setSlug(c.slug);
    setDescription(c.description || "");
    setSortOrder(c.sortOrder);
    setMetaTitle(c.metaTitle || "");
    setMetaDesc(c.metaDesc || "");
    setIsOpen(true);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingCategory) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) {
      toast.error("Please enter a category name and slug.");
      return;
    }

    startTransition(async () => {
      try {
        if (editingCategory) {
          const res = await updateBlogCategory(editingCategory.id, {
            name: name.trim(),
            slug: slug.trim(),
            description: description.trim() || null,
            sortOrder,
            metaTitle: metaTitle.trim() || null,
            metaDesc: metaDesc.trim() || null,
          });
          if (res.success) {
            toast.success("Category updated.");
            setIsOpen(false);
            router.refresh();
          }
        } else {
          const res = await createBlogCategory({
            name: name.trim(),
            slug: slug.trim(),
            description: description.trim() || null,
            sortOrder,
            metaTitle: metaTitle.trim() || null,
            metaDesc: metaDesc.trim() || null,
          });
          if (res.success) {
            toast.success("Category created.");
            setIsOpen(false);
            router.refresh();
          }
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to save category.");
      }
    });
  };

  const handleDelete = () => {
    if (!catToDelete) return;
    startTransition(async () => {
      try {
        const res = await deleteBlogCategory(catToDelete.id);
        if (res.success) {
          toast.success("Category deleted.");
          setCatToDelete(null);
          router.refresh();
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to delete category.");
      }
    });
  };

  // Reorder helpers
  const moveItem = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;

    const updated = [...categories];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setCategories(updated);
  };

  const saveOrder = () => {
    startTransition(async () => {
      try {
        const payload = categories.map((c, i) => ({ id: c.id, sortOrder: i }));
        await reorderBlogCategories(payload);
        toast.success("Category sort order saved!");
        setViewMode("list");
        router.refresh();
      } catch {
        toast.error("Failed to save order.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-stone-900">Blog Categories</h1>
          <p className="text-xs text-stone-500 mt-1">
            Taxonomy pillars for the Knotiq Journal. Organizes guides, craft narratives, and styling articles.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {viewMode === "list" ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewMode("reorder")}
              className="text-xs"
            >
              <ArrowUpDown className="w-3.5 h-3.5 mr-1" /> Reorder
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={saveOrder}
              disabled={isPending}
              className="text-xs bg-stone-900 text-white"
            >
              <Save className="w-3.5 h-3.5 mr-1" /> Save Order
            </Button>
          )}

          <Button
            size="sm"
            onClick={handleOpenCreate}
            className="text-xs bg-stone-900 text-white hover:bg-stone-800"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Add Category
          </Button>
        </div>
      </div>

      {/* Reorder View */}
      {viewMode === "reorder" ? (
        <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-2 max-w-xl mx-auto">
          <p className="text-xs text-stone-500 mb-3">
            Use the arrows to reorder categories as they appear in the journal header and filter pills:
          </p>
          {categories.map((c, index) => (
            <div
              key={c.id}
              className="flex items-center justify-between p-3 rounded-lg border border-stone-200 bg-stone-50 text-xs"
            >
              <div className="flex items-center gap-3">
                <GripVertical className="w-4 h-4 text-stone-400" />
                <span className="font-semibold text-stone-900">{c.name}</span>
                <span className="text-[11px] text-stone-400">(/blog/category/{c.slug})</span>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={index === 0}
                  onClick={() => moveItem(index, "up")}
                  className="h-7 w-7 p-0"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={index === categories.length - 1}
                  onClick={() => moveItem(index, "down")}
                  className="h-7 w-7 p-0"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
          <div className="pt-3 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setViewMode("list")} className="text-xs">
              Cancel
            </Button>
            <Button size="sm" onClick={saveOrder} disabled={isPending} className="text-xs bg-stone-900 text-white">
              Save Order
            </Button>
          </div>
        </div>
      ) : (
        /* List View */
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-semibold text-[11px]">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Slug</th>
                <th className="p-4">Description</th>
                <th className="p-4">Articles</th>
                <th className="p-4">Sort</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-stone-50">
                  <td className="p-4 font-semibold text-stone-900">{c.name}</td>
                  <td className="p-4 font-mono text-stone-500">/blog/category/{c.slug}</td>
                  <td className="p-4 text-stone-500 max-w-xs truncate">{c.description || "—"}</td>
                  <td className="p-4 font-medium text-stone-800">{c._count?.posts || 0}</td>
                  <td className="p-4 text-stone-500">{c.sortOrder}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenEdit(c)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setCatToDelete(c)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-stone-500">
                    No blog categories created yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingCategory ? "Edit Category" : "New Blog Category"}</DialogTitle>
              <DialogDescription>
                Define the category name, URL slug, and archive page SEO metadata.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3.5 py-3">
              <div className="space-y-1">
                <Label htmlFor="catName" className="text-xs">Category Name *</Label>
                <Input
                  id="catName"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Master Weaving Traditions"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="catSlug" className="text-xs">URL Slug *</Label>
                <Input
                  id="catSlug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="master-weaving-traditions"
                  className="text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="catDesc" className="text-xs">Description</Label>
                <Textarea
                  id="catDesc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief summary displayed at the top of the category archive..."
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="catMetaT" className="text-xs">Meta Title (Archive Page)</Label>
                <Input
                  id="catMetaT"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="e.g. Master Weaving Traditions | Knotiq Journal"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="catMetaD" className="text-xs">Meta Description (Archive Page)</Label>
                <Textarea
                  id="catMetaD"
                  rows={2}
                  value={metaDesc}
                  onChange={(e) => setMetaDesc(e.target.value)}
                  placeholder="SEO description for search engines..."
                  className="text-xs"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)} className="text-xs">
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="text-xs bg-stone-900 text-white">
                {editingCategory ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!catToDelete} onOpenChange={() => setCatToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{catToDelete?.name}&quot;? Articles assigned to this category will become uncategorized.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 text-white">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
