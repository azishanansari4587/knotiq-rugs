"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Plus,
  Eye,
  Trash2,
  Copy,
  Sparkles,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  saveNewsletterTemplateAdmin,
  deleteNewsletterTemplateAdmin,
} from "@/actions/admin-newsletter";

export interface TemplateRow {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  isSystem: boolean;
  contentHtml: string;
  createdAt: string;
}

interface Props {
  templates: TemplateRow[];
}

export default function NewsletterTemplatesClient({ templates }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [previewTarget, setPreviewTarget] = useState<TemplateRow | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("LOOKBOOK");
  const [contentHtml, setContentHtml] = useState(
    `<div style="text-align: center; padding: 24px;">\n  <h1 style="font-family: serif; font-size: 28px; color: #1F1B16;">Atelier Collection</h1>\n  <p style="color: #5F574D; font-size: 14px;">Generations of handcrafted wool and silk rugs.</p>\n</div>`
  );

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveNewsletterTemplateAdmin({
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]/g, "-"),
        category,
        contentHtml,
      });

      if (res.success) {
        toast.success(res.message);
        setShowCreateModal(false);
        setName("");
        setSlug("");
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  const handleDelete = (template: TemplateRow) => {
    if (template.isSystem) {
      toast.error("System templates cannot be deleted");
      return;
    }
    if (!confirm(`Are you sure you want to delete "${template.name}"?`)) return;

    startTransition(async () => {
      const res = await deleteNewsletterTemplateAdmin(template.id);
      if (res.success) {
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader
          title="Email Templates"
          description="Reusable responsive luxury email layouts for campaigns and automations"
        />
        <Button
          onClick={() => setShowCreateModal(true)}
          className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5 mr-1.5" /> Create Template
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {templates.map((tpl) => (
          <div
            key={tpl.id}
            className="bg-white rounded-xl border border-[#E2D9CB] p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-[#1B2A41]/40 transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A88A4E]">
                  {tpl.category || "GENERAL"}
                </span>
                {tpl.isSystem ? (
                  <Badge variant="outline" className="text-[10px] text-stone-500 border-stone-300">
                    <ShieldCheck className="w-3 h-3 mr-1 text-[#2C6E49]" /> System
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-[10px]">
                    Custom
                  </Badge>
                )}
              </div>
              <h3 className="font-serif text-lg font-medium text-[#1F1B16]">{tpl.name}</h3>
              <p className="text-xs font-mono text-[#5F574D] truncate">{tpl.slug}</p>
            </div>

            <div className="pt-3 border-t border-[#E2D9CB] flex items-center justify-between">
              <span className="text-[11px] text-stone-400">{tpl.createdAt}</span>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPreviewTarget(tpl)}
                  className="text-xs h-7 text-[#1B2A41]"
                >
                  <Eye className="w-3.5 h-3.5 mr-1" /> Preview
                </Button>
                {!tpl.isSystem && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(tpl)}
                    className="h-7 w-7 text-stone-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Modal */}
      {previewTarget && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#E2D9CB] p-6 max-w-xl w-full space-y-4 shadow-xl text-[#1F1B16]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-medium">{previewTarget.name}</h3>
                <span className="text-xs text-[#5F574D]">Slug: {previewTarget.slug}</span>
              </div>
              <button
                onClick={() => setPreviewTarget(null)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="border border-[#E2D9CB] rounded-lg p-4 bg-[#FAF7F2] max-h-96 overflow-y-auto">
              <div
                dangerouslySetInnerHTML={{
                  __html: previewTarget.contentHtml
                    .replace(/\{\{\s*SUBSCRIBER_NAME\s*\}\}/g, "Eleanor")
                    .replace(/\{\{\s*UNSUBSCRIBE_URL\s*\}\}/g, "#")
                    .replace(/\{\{\s*PREFERENCES_URL\s*\}\}/g, "#"),
                }}
              />
            </div>

            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPreviewTarget(null)}
                className="text-xs"
              >
                Close Preview
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create Template Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateSubmit}
            className="bg-white rounded-xl border border-[#E2D9CB] p-6 max-w-lg w-full space-y-4 shadow-xl text-[#1F1B16]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-medium">Create Email Template</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                Template Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "-"));
                }}
                placeholder="e.g. Artisan Spotlight Story"
                className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none focus:ring-1 focus:ring-[#1B2A41]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                  Unique Slug *
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="artisan-spotlight"
                  className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md focus:outline-none"
                >
                </input>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-xs p-2.5 border border-[#E2D9CB] rounded-md bg-white focus:outline-none"
                >
                  <option value="LOOKBOOK">Lookbook</option>
                  <option value="CARE">Care & Maintenance</option>
                  <option value="ARTISAN">Artisan & Craft</option>
                  <option value="ANNOUNCEMENT">Announcement</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase text-[#5F574D] mb-1">
                HTML Content (Inline CSS) *
              </label>
              <textarea
                required
                rows={8}
                value={contentHtml}
                onChange={(e) => setContentHtml(e.target.value)}
                className="w-full font-mono text-xs p-3 border border-[#E2D9CB] rounded-md bg-[#FAF7F2] focus:outline-none"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowCreateModal(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isPending || !name}
                className="bg-[#1B2A41] text-white hover:bg-[#111C2E] text-xs"
              >
                {isPending ? "Saving..." : "Save Template"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

