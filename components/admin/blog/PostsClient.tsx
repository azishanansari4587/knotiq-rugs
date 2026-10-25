"use client";

import React, { useState, useMemo, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Plus,
  Search,
  RotateCcw,
  MoreHorizontal,
  Edit,
  Eye,
  Copy,
  Trash2,
  Calendar,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
  Archive,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  deleteBlogPost,
  duplicateBlogPost,
  bulkUpdateBlogPostsStatus,
  bulkDeleteBlogPosts,
} from "@/actions/admin-blog";

export interface BlogItem {
  id: string;
  title: string;
  slug: string;
  coverImage?: string | null;
  coverImageAlt?: string | null;
  status: "DRAFT" | "IN_REVIEW" | "SCHEDULED" | "PUBLISHED" | "ARCHIVED";
  category?: { id: string; name: string } | null;
  authorRef?: { id: string; name: string } | null;
  author: string;
  wordCount: number;
  readingTimeMin: number;
  seoScore?: number | null;
  isPublished: boolean;
  publishedAt: string;
  scheduledAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PostsClientProps {
  data: BlogItem[];
  categories: Array<{ id: string; name: string }>;
  authors: Array<{ id: string; name: string }>;
}

export default function PostsClient({ data, categories, authors }: PostsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedAuthor, setSelectedAuthor] = useState("all");

  // Selection for Bulk Actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Delete modal state
  const [postToDelete, setPostToDelete] = useState<BlogItem | null>(null);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  // Filter Data
  const filteredData = useMemo(() => {
    let result = [...data];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          (p.category?.name && p.category.name.toLowerCase().includes(q))
      );
    }

    if (selectedStatus !== "all") {
      result = result.filter((p) => p.status === selectedStatus);
    }

    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category?.id === selectedCategory);
    }

    if (selectedAuthor !== "all") {
      result = result.filter((p) => p.authorRef?.id === selectedAuthor);
    }

    return result;
  }, [data, searchQuery, selectedStatus, selectedCategory, selectedAuthor]);

  const isFiltered =
    searchQuery.trim() !== "" ||
    selectedStatus !== "all" ||
    selectedCategory !== "all" ||
    selectedAuthor !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedStatus("all");
    setSelectedCategory("all");
    setSelectedAuthor("all");
  };

  // Toggle selection
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredData.map((d) => d.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleRow = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Duplicate Single Post
  const handleDuplicate = (id: string) => {
    startTransition(async () => {
      try {
        const res = await duplicateBlogPost(id);
        if (res.success) {
          toast.success("Article duplicated as draft!");
          router.refresh();
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to duplicate article.");
      }
    });
  };

  // Delete Single Post
  const handleDeleteConfirm = () => {
    if (!postToDelete) return;
    startTransition(async () => {
      try {
        const res = await deleteBlogPost(postToDelete.id);
        if (res.success) {
          toast.success("Article deleted.");
          setPostToDelete(null);
          router.refresh();
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to delete article.");
      }
    });
  };

  // Bulk Actions
  const handleBulkStatus = (newStatus: "PUBLISHED" | "DRAFT" | "ARCHIVED") => {
    if (!selectedIds.length) return;
    startTransition(async () => {
      try {
        const res = await bulkUpdateBlogPostsStatus(selectedIds, newStatus);
        if (res.success) {
          toast.success(`Updated ${res.count} articles to ${newStatus}.`);
          setSelectedIds([]);
          router.refresh();
        }
      } catch (err: any) {
        toast.error(err.message || "Bulk update failed.");
      }
    });
  };

  const handleBulkDelete = () => {
    if (!selectedIds.length) return;
    startTransition(async () => {
      try {
        const res = await bulkDeleteBlogPosts(selectedIds);
        if (res.success) {
          toast.success(`Deleted ${res.count} articles.`);
          setSelectedIds([]);
          setIsBulkDeleteOpen(false);
          router.refresh();
        }
      } catch (err: any) {
        toast.error(err.message || "Bulk delete failed.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-stone-900">
            Journal Articles
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Manage rug guides, master weaver stories, interior styling narratives, and SEO content.
          </p>
        </div>
        <Link href="/admin/blog/new">
          <Button className="bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold px-4 py-2">
            <Plus className="w-4 h-4 mr-1.5" />
            Write New Article
          </Button>
        </Link>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-stone-200 rounded-xl p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
            <Input
              placeholder="Search by title, keyword, or slug..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-xs"
            />
          </div>

          {/* Status Filter */}
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="text-xs">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="PUBLISHED">Published</SelectItem>
              <SelectItem value="SCHEDULED">Scheduled</SelectItem>
              <SelectItem value="IN_REVIEW">In Review</SelectItem>
              <SelectItem value="DRAFT">Draft</SelectItem>
              <SelectItem value="ARCHIVED">Archived</SelectItem>
            </SelectContent>
          </Select>

          {/* Category Filter */}
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="text-xs">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Author Filter */}
          <Select value={selectedAuthor} onValueChange={setSelectedAuthor}>
            <SelectTrigger className="text-xs">
              <SelectValue placeholder="All Authors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Authors</SelectItem>
              {authors.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isFiltered && (
          <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-xs">
            <span className="text-stone-500">
              Showing {filteredData.length} of {data.length} articles
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-7 text-xs text-[#8a5a2b]"
            >
              <RotateCcw className="w-3 h-3 mr-1" /> Reset Filters
            </Button>
          </div>
        )}
      </div>

      {/* Bulk Actions Floating Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-stone-900 text-white rounded-xl p-3 px-4 flex flex-wrap items-center justify-between gap-3 shadow-md animate-in fade-in duration-150">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-5 h-5 rounded-full bg-stone-700 flex items-center justify-center font-bold">
              {selectedIds.length}
            </span>
            <span>articles selected</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleBulkStatus("PUBLISHED")}
              disabled={isPending}
              className="h-8 text-xs bg-stone-800 text-white border-stone-700 hover:bg-stone-700"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-400" />
              Publish
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleBulkStatus("DRAFT")}
              disabled={isPending}
              className="h-8 text-xs bg-stone-800 text-white border-stone-700 hover:bg-stone-700"
            >
              Unpublish (Draft)
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => handleBulkStatus("ARCHIVED")}
              disabled={isPending}
              className="h-8 text-xs bg-stone-800 text-white border-stone-700 hover:bg-stone-700"
            >
              <Archive className="w-3.5 h-3.5 mr-1 text-stone-400" />
              Archive
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => setIsBulkDeleteOpen(true)}
              disabled={isPending}
              className="h-8 text-xs"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" />
              Delete Selected
            </Button>
          </div>
        </div>
      )}

      {/* Posts Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 uppercase font-semibold tracking-wider text-[11px]">
              <tr>
                <th className="p-4 w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.length > 0 && selectedIds.length === filteredData.length}
                    onChange={handleSelectAll}
                    className="rounded border-stone-300 text-[#8a5a2b] focus:ring-[#8a5a2b]"
                  />
                </th>
                <th className="p-4 min-w-[260px]">Article</th>
                <th className="p-4">Status</th>
                <th className="p-4">Category</th>
                <th className="p-4">Author</th>
                <th className="p-4">SEO / Metrics</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-700">
              {filteredData.map((post) => {
                const isSelected = selectedIds.includes(post.id);
                return (
                  <tr
                    key={post.id}
                    className={`hover:bg-stone-50/80 transition-colors ${
                      isSelected ? "bg-amber-50/40" : ""
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleRow(post.id)}
                        className="rounded border-stone-300 text-[#8a5a2b] focus:ring-[#8a5a2b]"
                      />
                    </td>

                    {/* Article Thumbnail + Title */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-10 rounded-md bg-stone-100 overflow-hidden relative shrink-0 border border-stone-200">
                          {post.coverImage ? (
                            <Image
                              src={post.coverImage}
                              alt={post.title}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-stone-400">
                              <BookOpen className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <div className="truncate">
                          <Link
                            href={`/admin/blog/${post.id}`}
                            className="font-serif text-sm font-semibold text-stone-900 hover:text-[#8a5a2b] transition-colors block truncate"
                          >
                            {post.title}
                          </Link>
                          <span className="text-[11px] text-stone-400 font-mono block truncate">
                            /blog/{post.slug}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="p-4">
                      <Badge
                        variant="outline"
                        className={`text-[10px] uppercase font-semibold ${
                          post.status === "PUBLISHED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                            : post.status === "SCHEDULED"
                            ? "bg-blue-50 text-blue-700 border-blue-300"
                            : post.status === "IN_REVIEW"
                            ? "bg-amber-50 text-amber-700 border-amber-300"
                            : "bg-stone-100 text-stone-700 border-stone-300"
                        }`}
                      >
                        {post.status}
                      </Badge>
                    </td>

                    {/* Category */}
                    <td className="p-4 text-stone-600 font-medium">
                      {post.category?.name || "Uncategorized"}
                    </td>

                    {/* Author */}
                    <td className="p-4 text-stone-600">
                      {post.authorRef?.name || post.author || "Editorial"}
                    </td>

                    {/* SEO / Metrics */}
                    <td className="p-4">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-stone-800 font-medium">
                            {post.wordCount || 0}w • {post.readingTimeMin || 1}m
                          </span>
                        </div>
                        {post.seoScore !== null && post.seoScore !== undefined && (
                          <div className="flex items-center gap-1 text-[11px]">
                            <Sparkles className="w-3 h-3 text-amber-600" />
                            <span
                              className={
                                post.seoScore >= 80
                                  ? "text-emerald-700 font-semibold"
                                  : post.seoScore >= 50
                                  ? "text-amber-700 font-semibold"
                                  : "text-stone-500"
                              }
                            >
                              SEO: {post.seoScore}/100
                            </span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Date */}
                    <td className="p-4 text-stone-500">
                      {post.status === "SCHEDULED" && post.scheduledAt ? (
                        <div className="flex items-center gap-1 text-blue-700 font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          <span>
                            {new Date(post.scheduledAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      ) : (
                        <span>
                          {new Date(post.publishedAt || post.createdAt).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric", year: "numeric" }
                          )}
                        </span>
                      )}
                    </td>

                    {/* Actions Menu */}
                    <td className="p-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="text-xs">
                          <Link href={`/admin/blog/${post.id}`}>
                            <DropdownMenuItem className="cursor-pointer">
                              <Edit className="w-3.5 h-3.5 mr-2" /> Edit Article
                            </DropdownMenuItem>
                          </Link>
                          {post.status === "PUBLISHED" && (
                            <Link href={`/blog/${post.slug}`} target="_blank">
                              <DropdownMenuItem className="cursor-pointer">
                                <ExternalLink className="w-3.5 h-3.5 mr-2" /> View on Site
                              </DropdownMenuItem>
                            </Link>
                          )}
                          <DropdownMenuItem
                            onClick={() => handleDuplicate(post.id)}
                            className="cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5 mr-2" /> Duplicate Draft
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => setPostToDelete(post)}
                            className="cursor-pointer text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete Article
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredData.length === 0 && (
            <div className="p-12 text-center text-stone-500">
              <BookOpen className="w-10 h-10 mx-auto text-stone-300 mb-3" />
              <p className="font-serif text-lg font-medium text-stone-800 mb-1">
                No articles found
              </p>
              <p className="text-xs text-stone-500 max-w-sm mx-auto mb-4">
                {isFiltered
                  ? "Try resetting your search or status filters."
                  : "Begin crafting your master weaver chronicles, wool care guides, or interior architectural narratives."}
              </p>
              <Link href="/admin/blog/new">
                <Button size="sm" className="bg-stone-900 text-white text-xs">
                  <Plus className="w-4 h-4 mr-1.5" /> Write First Article
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Delete Single Post Dialog */}
      <AlertDialog open={!!postToDelete} onOpenChange={() => setPostToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Article</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete &quot;{postToDelete?.title}&quot;? This action will remove the article, associated tags, and revisions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Dialog */}
      <AlertDialog open={isBulkDeleteOpen} onOpenChange={setIsBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Selected Articles</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete {selectedIds.length} articles? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete All Selected
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
