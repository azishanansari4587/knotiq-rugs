"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createTradeProject } from "@/actions/trade-portal";
import {
  FolderKanban,
  Plus,
  ArrowRight,
  ExternalLink,
  Share2,
  Calendar,
  Layers,
  Sparkles,
  Loader2,
  X,
} from "lucide-react";

interface ProjectsListClientProps {
  projects: Array<{
    id: string;
    name: string;
    clientName: string | null;
    notes: string | null;
    shareToken: string | null;
    isShareable: boolean;
    itemsCount: number;
    updatedAt: string;
    createdAt: string;
  }>;
}

export function ProjectsListClient({ projects }: ProjectsListClientProps) {
  const router = useRouter();
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [clientName, setClientName] = useState("");
  const [projectNotes, setProjectNotes] = useState("");

  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim()) return;
    setErrorMsg(null);

    startTransition(async () => {
      try {
        const res = await createTradeProject({
          name: projectName.trim(),
          clientName: clientName.trim() || undefined,
          notes: projectNotes.trim() || undefined,
        });
        setIsNewProjectModalOpen(false);
        setProjectName("");
        setClientName("");
        setProjectNotes("");
        router.push(`/trade/portal/projects/${res.id}`);
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to create project folder.");
      }
    });
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 mb-2">
            <FolderKanban className="w-3.5 h-3.5" />
            <span>Design Studio Workspace</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 font-medium">
            Projects & Client Presentations
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 max-w-xl">
            Organize shortlisted rugs by room, annotate finishings, and generate client-safe shareable links (with zero trade or retail prices).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewProjectModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>New Project Folder</span>
        </button>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
          <FolderKanban className="w-12 h-12 text-stone-300 dark:text-stone-600 mx-auto" />
          <div>
            <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100">
              No design projects yet
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-md mx-auto">
              Create dedicated project boards for your interior architecture clients, curate room shortlists, and share white-labeled presentations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsNewProjectModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Project</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((proj) => (
            <Link
              key={proj.id}
              href={`/trade/portal/projects/${proj.id}`}
              className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500/50 hover:shadow-xs transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 flex items-center justify-center">
                    <FolderKanban className="w-4 h-4" />
                  </div>
                  {proj.isShareable && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                      <Share2 className="w-3 h-3" />
                      <span>Client Link Active</span>
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-serif text-base font-semibold text-stone-900 dark:text-stone-100 group-hover:text-amber-600 transition-colors">
                    {proj.name}
                  </h3>
                  {proj.clientName && (
                    <span className="text-xs text-stone-400 block mt-0.5 font-medium">
                      Client: {proj.clientName}
                    </span>
                  )}
                </div>

                {proj.notes && (
                  <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2">
                    {proj.notes}
                  </p>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-400">
                <span>{proj.itemsCount} curated rugs</span>
                <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform text-amber-600 font-medium">
                  <span>Open Folder</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Modal: Create New Project */}
      {isNewProjectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
              <h3 className="font-serif text-lg font-semibold text-stone-900 dark:text-stone-100">
                New Project Board
              </h3>
              <button
                type="button"
                onClick={() => setIsNewProjectModalOpen(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-800 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreateProject} className="space-y-4 text-xs">
              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Emirates Hills Villa - Phase II"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-stone-900 dark:text-stone-100"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Client / Residence Name
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Al-Mansoor Residence"
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-stone-900 dark:text-stone-100"
                />
              </div>

              <div>
                <label className="font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block mb-1">
                  Design Brief & Palette Notes
                </label>
                <textarea
                  rows={3}
                  value={projectNotes}
                  onChange={(e) => setProjectNotes(e.target.value)}
                  placeholder="e.g. Warm neutral palette, low pile wool/silk for living room, organic curved runner for main corridor."
                  className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50/50 dark:bg-stone-800/40 text-stone-900 dark:text-stone-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewProjectModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold uppercase tracking-wider disabled:opacity-50"
                >
                  {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Create Project</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
