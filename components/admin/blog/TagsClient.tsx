"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit, Trash2, Hash } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

import { createBlogTag, updateBlogTag, deleteBlogTag } from "@/actions/admin-blog";

export interface BlogTagItem {
  id: string;
  name: string;
  slug: string;
  _count?: { posts: number };
}

interface TagsClientProps {
  tags: BlogTagItem[];
}

export default function TagsClient({ tags }: TagsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [isOpen, setIsOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<BlogTagItem | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  const [tagToDelete, setTagToDelete] = useState<BlogTagItem | null>(null);

  const handleOpenCreate = () => {
    setEditingTag(null);
    setName("");
    setSlug("");
    setIsOpen(true);
  };

  const handleOpenEdit = (t: BlogTagItem) => {
    setEditingTag(t);
    setName(t.name);
    setSlug(t.slug);
    setIsOpen(true);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingTag) {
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
      toast.error("Please enter a tag name and slug.");
      return;
    }

    startTransition(async () => {
      try {
        if (editingTag) {
          const res = await updateBlogTag(editingTag.id, {
            name: name.trim(),
            slug: slug.trim(),
          });
          if (res.success) {
            toast.success("Tag updated.");
            setIsOpen(false);
            router.refresh();
          }
        } else {
          const res = await createBlogTag({
            name: name.trim(),
            slug: slug.trim(),
          });
          if (res.success) {
            toast.success("Tag created.");
            setIsOpen(false);
            router.refresh();
          }
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to save tag.");
      }
    });
  };

  const handleDelete = () => {
    if (!tagToDelete) return;
    startTransition(async () => {
      try {
        const res = await deleteBlogTag(tagToDelete.id);
        if (res.success) {
          toast.success("Tag deleted.");
          setTagToDelete(null);
          router.refresh();
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to delete tag.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-stone-900">Article Tags</h1>
          <p className="text-xs text-stone-500 mt-1">
            Topic keywords and material labels for cross-indexing blog posts.
          </p>
        </div>
        <Button
          size="sm"
          onClick={handleOpenCreate}
          className="text-xs bg-stone-900 text-white hover:bg-stone-800"
        >
          <Plus className="w-4 h-4 mr-1.5" /> Add Tag
        </Button>
      </div>

      {/* Tags Grid / Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-semibold text-[11px]">
            <tr>
              <th className="p-4">Tag</th>
              <th className="p-4">Slug</th>
              <th className="p-4">Tagged Articles</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-stone-700">
            {tags.map((t) => (
              <tr key={t.id} className="hover:bg-stone-50">
                <td className="p-4 font-semibold text-stone-900 flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5 text-[#8a5a2b]" />
                  {t.name}
                </td>
                <td className="p-4 font-mono text-stone-500">/blog/tag/{t.slug}</td>
                <td className="p-4 font-medium text-stone-800">{t._count?.posts || 0}</td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEdit(t)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setTagToDelete(t)}
                      className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {tags.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-stone-500">
                  No tags created yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingTag ? "Edit Tag" : "New Tag"}</DialogTitle>
              <DialogDescription>
                Define the keyword name and unique URL slug.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3.5 py-3">
              <div className="space-y-1">
                <Label htmlFor="tagName" className="text-xs">Tag Name *</Label>
                <Input
                  id="tagName"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. New Zealand Wool"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="tagSlug" className="text-xs">URL Slug *</Label>
                <Input
                  id="tagSlug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="new-zealand-wool"
                  className="text-xs font-mono"
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)} className="text-xs">
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="text-xs bg-stone-900 text-white">
                {editingTag ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!tagToDelete} onOpenChange={() => setTagToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Tag</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete tag &quot;{tagToDelete?.name}&quot;? Articles with this tag will simply lose the tag reference.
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
