"use client";

import { useState, useTransition, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Trash2, Eye, MapPin, Calendar, ExternalLink } from "lucide-react";
import { toast } from "sonner";

import { DataTable, DataTableRowActions } from "@/components/ui/data-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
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
import { deleteProject, deleteProjects } from "@/actions/project";

interface Project {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  location: string | null;
  year: string | null;
  coverImage: string;
  colorTheme: string;
}

interface ProjectsClientProps {
  data: Project[];
}

export default function ProjectsClient({ data }: ProjectsClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const handleDeleteSingle = (proj: Project) => {
    startTransition(async () => {
      const res = await deleteProject(proj.id);
      if (res.success) {
        toast.success(`Deleted project "${proj.title}"`);
        setDeleteTarget(null);
        router.refresh();
      } else {
        toast.error(res.message || "Failed to delete project");
      }
    });
  };

  const columns = useMemo<ColumnDef<Project>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "coverImage",
        header: "Cover",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-border bg-muted shrink-0">
            {row.original.coverImage ? (
              <Image
                src={row.original.coverImage}
                alt={row.original.title}
                fill
                className="object-cover"
                sizes="48px"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                No img
              </div>
            )}
          </div>
        ),
      },
      {
        accessorKey: "title",
        header: "Project",
        cell: ({ row }) => (
          <div className="flex flex-col min-w-[180px]">
            <span className="font-semibold text-foreground text-sm leading-tight hover:underline">
              <Link href={`/admin/projects/${row.original.id}/edit`}>
                {row.original.title}
              </Link>
            </span>
            <span className="text-xs text-muted-foreground font-mono">
              /{row.original.slug}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "subtitle",
        header: "Designer / Subtitle",
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground line-clamp-1">
            {row.original.subtitle || "—"}
          </span>
        ),
      },
      {
        accessorKey: "location",
        header: "Location",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap">
            {row.original.location && <MapPin className="h-3.5 w-3.5 text-muted-foreground" />}
            <span>{row.original.location || "—"}</span>
          </div>
        ),
      },
      {
        accessorKey: "year",
        header: "Year",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap">
            {row.original.year && <Calendar className="h-3.5 w-3.5 text-muted-foreground" />}
            <span className="font-medium">{row.original.year || "—"}</span>
          </div>
        ),
      },
      {
        accessorKey: "colorTheme",
        header: "Theme",
        enableSorting: false,
        cell: ({ row }) => (
          <div className={`${row.original.colorTheme || "bg-stone-100 text-stone-700"} px-2.5 py-1 rounded text-[11px] font-medium inline-block border border-border/50`}>
            Preview
          </div>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <DataTableRowActions
            actions={[
              {
                label: "Edit Project",
                onClick: () => router.push(`/admin/projects/${row.original.id}/edit`),
                icon: <Edit className="h-4 w-4 mr-2" />,
              },
              {
                label: "View Live Page",
                onClick: () => window.open(`/projects/${row.original.slug}`, "_blank"),
                icon: <ExternalLink className="h-4 w-4 mr-2" />,
              },
              {
                label: "Delete Project",
                onClick: () => setDeleteTarget(row.original),
                variant: "destructive",
                icon: <Trash2 className="h-4 w-4 mr-2" />,
              },
            ]}
          />
        ),
      },
    ],
    [router]
  );

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={data}
        searchKey="title"
        searchPlaceholder="Search projects by title..."
        exportFileName="projects.csv"
        bulkActions={[
          {
            label: "Delete Selected",
            variant: "destructive",
            icon: <Trash2 className="h-4 w-4" />,
            requiresConfirmation: true,
            confirmTitle: "Delete Selected Projects?",
            confirmDescription:
              "Are you sure you want to permanently delete the selected projects? This action cannot be undone.",
            onClick: async (selectedRows) => {
              const ids = selectedRows.map((r) => r.id);
              const res = await deleteProjects(ids);
              if (res.success) {
                toast.success(res.message);
                router.refresh();
              } else {
                toast.error(res.message || "Failed to delete projects");
              }
            },
          },
        ]}
        renderMobileCard={(proj) => (
          <div className="p-4 flex gap-3 items-start justify-between">
            <div className="flex gap-3 min-w-0">
              <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-border bg-muted shrink-0">
                {proj.coverImage ? (
                  <Image
                    src={proj.coverImage}
                    alt={proj.title}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                ) : null}
              </div>
              <div className="min-w-0 space-y-1">
                <Link
                  href={`/admin/projects/${proj.id}/edit`}
                  className="font-medium text-foreground text-sm hover:underline block truncate"
                >
                  {proj.title}
                </Link>
                {proj.subtitle && (
                  <p className="text-xs text-muted-foreground truncate">{proj.subtitle}</p>
                )}
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  {proj.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {proj.location}
                    </span>
                  )}
                  {proj.year && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {proj.year}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Link href={`/admin/projects/${proj.id}/edit`}>
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Edit ${proj.title}`}>
                  <Edit className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:bg-destructive/10"
                onClick={() => setDeleteTarget(proj)}
                aria-label={`Delete ${proj.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong className="text-foreground">"{deleteTarget?.title}"</strong>?
              This will permanently remove the project and its portfolio showcase.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && handleDeleteSingle(deleteTarget)}
              disabled={isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
