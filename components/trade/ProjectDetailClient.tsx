"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  toggleProjectSharing,
  removeRugFromProject,
} from "@/actions/trade-portal";
import {
  FolderKanban,
  ArrowLeft,
  Share2,
  Copy,
  Check,
  Trash2,
  Plus,
  ExternalLink,
  Layers,
  Sparkles,
  ShieldCheck,
  Eye,
  Loader2,
} from "lucide-react";
import Image from "next/image";

interface ProjectDetailClientProps {
  project: {
    id: string;
    name: string;
    clientName: string | null;
    notes: string | null;
    shareToken: string | null;
    isShareable: boolean;
    items: Array<{
      id: string;
      productId: string;
      variantId: string | null;
      roomLabel: string | null;
      notes: string | null;
      product: {
        name: string;
        slug: string;
        craft: string | null;
        material: string | null;
        imageUrl: string;
        size: string;
        color: string;
        retailPrice: number;
        tradePrice: number;
        stock: number;
      } | null;
    }>;
  };
  currency: string;
}

export function ProjectDetailClient({ project, currency }: ProjectDetailClientProps) {
  const router = useRouter();

  const [isShareable, setIsShareable] = useState(project.isShareable);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  const shareUrl = typeof window !== "undefined"
    ? `${window.location.origin}/trade/share/${project.shareToken}`
    : `/trade/share/${project.shareToken}`;

  const handleToggleShare = (newVal: boolean) => {
    setIsShareable(newVal);
    startTransition(async () => {
      try {
        await toggleProjectSharing({
          projectId: project.id,
          isShareable: newVal,
        });
        router.refresh();
      } catch (err: any) {
        setIsShareable(!newVal);
        alert(err.message || "Failed to update sharing settings.");
      }
    });
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRemove = (itemId: string) => {
    if (!confirm("Remove this rug from the project board?")) return;
    startTransition(async () => {
      try {
        await removeRugFromProject({
          projectId: project.id,
          itemId,
        });
        router.refresh();
      } catch (err: any) {
        alert(err.message || "Failed to remove item.");
      }
    });
  };

  // Group items by room label
  const groupedRooms: { [room: string]: typeof project.items } = {};
  project.items.forEach((item) => {
    const room = item.roomLabel || "General Shortlist";
    if (!groupedRooms[room]) groupedRooms[room] = [];
    groupedRooms[room].push(item);
  });

  return (
    <div className="space-y-8 max-w-5xl pb-12">
      {/* Header & Back Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/trade/portal/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Projects</span>
        </Link>

        <Link
          href="/trade/portal/catalog"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add More Rugs from Catalog</span>
        </Link>
      </div>

      {/* Project Card */}
      <div className="p-8 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-stone-100 dark:border-stone-800 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 mb-2">
              <FolderKanban className="w-3 h-3" />
              <span>Project Presentation Board</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-medium text-stone-900 dark:text-stone-100">
              {project.name}
            </h1>
            {project.clientName && (
              <span className="text-xs font-semibold text-stone-500 dark:text-stone-400 block mt-1">
                Client / Location: {project.clientName}
              </span>
            )}
            {project.notes && (
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 max-w-xl">
                {project.notes}
              </p>
            )}
          </div>

          <div className="text-left md:text-right shrink-0">
            <span className="text-xs font-semibold text-stone-400 block">
              Curated Selection
            </span>
            <span className="font-serif text-xl font-bold text-stone-900 dark:text-stone-100">
              {project.items.length} Rug Designs
            </span>
          </div>
        </div>

        {/* Client-Safe Shareable Presentation Box */}
        <div className="p-5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <Share2 className="w-5 h-5" />
              </div>
              <div>
                <span className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100 block">
                  Client-Safe Presentation Link
                </span>
                <span className="text-xs text-stone-600 dark:text-stone-400 block">
                  Strictly hides all trade and retail prices. Shows only hi-res specs, craftsmanship, and notes.
                </span>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={isShareable}
                onChange={(e) => handleToggleShare(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              <span className="ml-2.5 text-xs font-semibold text-stone-700 dark:text-stone-300">
                {isShareable ? "Enabled" : "Disabled"}
              </span>
            </label>
          </div>

          {isShareable && (
            <div className="pt-3 border-t border-amber-200/60 dark:border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="truncate text-xs font-mono text-stone-600 dark:text-stone-400 max-w-lg">
                {shareUrl}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 text-white text-xs font-medium hover:bg-stone-800 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied" : "Copy Client Link"}</span>
                </button>
                <a
                  href={`/trade/share/${project.shareToken}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 text-stone-700 text-xs font-medium hover:bg-white transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview Client View</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Room Groupings & Shortlisted Rugs */}
        {project.items.length === 0 ? (
          <div className="p-8 text-center text-xs text-stone-500 rounded-2xl bg-stone-50 dark:bg-stone-800/20 border border-dashed border-stone-200">
            No rugs added to this board yet. Browse our trade catalogue and click &quot;Add to Project&quot; on any rug.
          </div>
        ) : (
          <div className="space-y-8 pt-2">
            {Object.entries(groupedRooms).map(([room, items]) => (
              <div key={room} className="space-y-4">
                <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2 pb-2 border-b border-stone-100 dark:border-stone-800">
                  <Layers className="w-4 h-4 text-amber-600" />
                  <span>{room}</span>
                  <span className="text-xs text-stone-400 font-sans font-normal">
                    ({items.length} {items.length === 1 ? "design" : "designs"})
                  </span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {items.map((item) => {
                    const p = item.product;
                    if (!p) return null;
                    return (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-hidden shadow-xs flex flex-col justify-between group"
                      >
                        <div>
                          <div className="relative aspect-[4/3] bg-stone-100">
                            <Image
                              src={p.imageUrl}
                              alt={p.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-2 right-2">
                              <button
                                type="button"
                                onClick={() => handleRemove(item.id)}
                                className="p-1.5 rounded-lg bg-black/60 text-white hover:bg-rose-600 transition-colors"
                                title="Remove from project"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="p-4 space-y-1.5">
                            <h4 className="font-serif text-sm font-semibold text-stone-900 dark:text-stone-100">
                              {p.name}
                            </h4>
                            <p className="text-[11px] text-stone-500">
                              {p.craft} &bull; {p.material}
                            </p>
                            <span className="text-xs text-stone-600 dark:text-stone-300 block font-medium">
                              Dimensions: {p.size}
                            </span>
                            {item.notes && (
                              <p className="text-[11px] text-amber-700 dark:text-amber-300 italic pt-1">
                                &ldquo;{item.notes}&rdquo;
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Trade Price (Only seen by the designer here) */}
                        <div className="p-4 pt-3 border-t border-stone-100 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-800/30 flex items-center justify-between text-xs">
                          <div>
                            <span className="text-[10px] text-stone-400 uppercase tracking-wider block">
                              Your Trade Net
                            </span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                              {currency} {p.tradePrice.toLocaleString()}
                            </span>
                          </div>
                          <Link
                            href={`/trade/portal/quotes?action=new&productId=${item.productId}`}
                            className="px-3 py-1.5 rounded-lg bg-stone-900 text-stone-100 text-[11px] font-semibold uppercase tracking-wider hover:bg-stone-800 transition-colors"
                          >
                            Add to RFQ
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
