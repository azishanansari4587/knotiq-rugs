"use client";

import React, { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Edit, Trash2, UserCheck, ShieldCheck, Globe, User } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import { Badge } from "@/components/ui/badge";

import { createBlogAuthor, updateBlogAuthor, deleteBlogAuthor } from "@/actions/admin-blog";

export interface BlogAuthorItem {
  id: string;
  name: string;
  slug: string;
  role?: string | null;
  bio?: string | null;
  avatar?: string | null;
  credentials?: string | null;
  links?: any;
  isPublic: boolean;
  _count?: { posts: number };
}

interface AuthorsClientProps {
  authors: BlogAuthorItem[];
}

export default function AuthorsClient({ authors }: AuthorsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [isOpen, setIsOpen] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<BlogAuthorItem | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [credentials, setCredentials] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const [authorToDelete, setAuthorToDelete] = useState<BlogAuthorItem | null>(null);

  const handleOpenCreate = () => {
    setEditingAuthor(null);
    setName("");
    setSlug("");
    setRole("");
    setBio("");
    setAvatar("");
    setCredentials("");
    setLinkedinUrl("");
    setInstagramUrl("");
    setIsPublic(true);
    setIsOpen(true);
  };

  const handleOpenEdit = (a: BlogAuthorItem) => {
    setEditingAuthor(a);
    setName(a.name);
    setSlug(a.slug);
    setRole(a.role || "");
    setBio(a.bio || "");
    setAvatar(a.avatar || "");
    setCredentials(a.credentials || "");
    setLinkedinUrl(a.links?.linkedin || "");
    setInstagramUrl(a.links?.instagram || "");
    setIsPublic(a.isPublic);
    setIsOpen(true);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingAuthor) {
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
      toast.error("Please enter author name and slug.");
      return;
    }

    const links = {
      ...(linkedinUrl.trim() ? { linkedin: linkedinUrl.trim() } : {}),
      ...(instagramUrl.trim() ? { instagram: instagramUrl.trim() } : {}),
    };

    startTransition(async () => {
      try {
        if (editingAuthor) {
          const res = await updateBlogAuthor(editingAuthor.id, {
            name: name.trim(),
            slug: slug.trim(),
            role: role.trim() || null,
            bio: bio.trim() || null,
            avatar: avatar.trim() || null,
            credentials: credentials.trim() || null,
            links,
            isPublic,
          });
          if (res.success) {
            toast.success("Author updated.");
            setIsOpen(false);
            router.refresh();
          }
        } else {
          const res = await createBlogAuthor({
            name: name.trim(),
            slug: slug.trim(),
            role: role.trim() || null,
            bio: bio.trim() || null,
            avatar: avatar.trim() || null,
            credentials: credentials.trim() || null,
            links,
            isPublic,
          });
          if (res.success) {
            toast.success("Author created.");
            setIsOpen(false);
            router.refresh();
          }
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to save author.");
      }
    });
  };

  const handleDelete = () => {
    if (!authorToDelete) return;
    startTransition(async () => {
      try {
        const res = await deleteBlogAuthor(authorToDelete.id);
        if (res.success) {
          toast.success("Author deleted.");
          setAuthorToDelete(null);
          router.refresh();
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to delete author.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-stone-900">Blog Authors (E-E-A-T)</h1>
          <p className="text-xs text-stone-500 mt-1">
            Author profiles with expertise, credentials, and social links to satisfy Google E-E-A-T guidelines.
          </p>
        </div>
        <Button
          size="sm"
          onClick={handleOpenCreate}
          className="text-xs bg-stone-900 text-white hover:bg-stone-800"
        >
          <Plus className="w-4 h-4 mr-1.5" /> Add Author
        </Button>
      </div>

      {/* Authors Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-semibold text-[11px]">
            <tr>
              <th className="p-4">Author</th>
              <th className="p-4">Role / Title</th>
              <th className="p-4">Credentials (E-E-A-T)</th>
              <th className="p-4">Articles</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-stone-700">
            {authors.map((a) => (
              <tr key={a.id} className="hover:bg-stone-50">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-stone-100 border border-stone-200 overflow-hidden relative shrink-0">
                      {a.avatar ? (
                        <Image src={a.avatar} alt={a.name} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-stone-400">
                          <User className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                    <div>
                      <span className="font-semibold text-stone-900 block">{a.name}</span>
                      <span className="text-[11px] text-stone-400 font-mono">/blog/author/{a.slug}</span>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-stone-600">{a.role || "—"}</td>
                <td className="p-4 text-stone-500 max-w-xs truncate">
                  {a.credentials ? (
                    <span className="flex items-center gap-1 text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span className="truncate">{a.credentials}</span>
                    </span>
                  ) : (
                    <span className="text-amber-600 italic">No credentials linked</span>
                  )}
                </td>
                <td className="p-4 font-medium text-stone-800">{a._count?.posts || 0}</td>
                <td className="p-4">
                  <Badge variant={a.isPublic ? "default" : "outline"} className="text-[10px]">
                    {a.isPublic ? "Public" : "Internal Only"}
                  </Badge>
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleOpenEdit(a)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setAuthorToDelete(a)}
                      className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {authors.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-stone-500">
                  No authors found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{editingAuthor ? "Edit Author" : "New Blog Author"}</DialogTitle>
              <DialogDescription>
                Author credentials, biography, and social profiles linked in JSON-LD structured data.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3.5 py-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="authName" className="text-xs">Author Name *</Label>
                  <Input
                    id="authName"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Master Weaver Irfan"
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="authSlug" className="text-xs">URL Slug *</Label>
                  <Input
                    id="authSlug"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="master-weaver-irfan"
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="authRole" className="text-xs">Role / Title</Label>
                <Input
                  id="authRole"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Senior Loom Curator &amp; Master Finisher"
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="authAvatar" className="text-xs">Avatar URL</Label>
                <Input
                  id="authAvatar"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://res.cloudinary.com/..."
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="authBio" className="text-xs">Biography</Label>
                <Textarea
                  id="authBio"
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Author biography and craft background..."
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="authCred" className="text-xs font-medium text-emerald-800">
                  Expertise &amp; Trade Credentials (E-E-A-T)
                </Label>
                <Textarea
                  id="authCred"
                  rows={2}
                  value={credentials}
                  onChange={(e) => setCredentials(e.target.value)}
                  placeholder="e.g. 30+ years master weaver in Bhadohi carpet belt; heritage wool grading specialist..."
                  className="text-xs bg-emerald-50/20 border-emerald-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="authLi" className="text-xs">LinkedIn URL</Label>
                  <Input
                    id="authLi"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="authIg" className="text-xs">Instagram URL</Label>
                  <Input
                    id="authIg"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    placeholder="https://instagram.com/..."
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div>
                  <Label className="text-xs font-medium">Public Author Profile</Label>
                  <p className="text-[11px] text-stone-500">Show author card and archive on public blog</p>
                </div>
                <Switch checked={isPublic} onCheckedChange={setIsPublic} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsOpen(false)} className="text-xs">
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="text-xs bg-stone-900 text-white">
                {editingAuthor ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!authorToDelete} onOpenChange={() => setAuthorToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Author</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete author &quot;{authorToDelete?.name}&quot;? Articles written by this author will revert to the default editorial desk.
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
