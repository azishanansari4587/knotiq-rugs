"use client";

import { useState, useTransition, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Trash2, Eye, Award, MapPin, ExternalLink, User } from "lucide-react";
import { toast } from "sonner";

import { DataTable, DataTableRowActions } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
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
import { deleteArtisan, deleteArtisans } from "@/actions/artisan";

export interface ArtisanListItem {
  id: string;
  name: string;
  slug: string;
  title: string | null;
  experience: string | null;
  location: string | null;
  bio: string | null;
  imageUrl: string | null;
  isActive: boolean;
  productCount: number;
}

interface ArtisansClientProps {
  data: ArtisanListItem[];
}

export default function ArtisansClient({ data }: ArtisansClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<ArtisanListItem | null>(null);

  const handleDeleteSingle = (artisan: ArtisanListItem) => {
    startTransition(async () => {
      const res = await deleteArtisan(artisan.id);
      if (res.success) {
        toast.success(`Removed master artisan "${artisan.name}"`);
        setDeleteTarget(null);
        router.refresh();
      } else {
        toast.error(res.error || "Failed to remove artisan");
      }
    });
  };

  const columns = useMemo<ColumnDef<ArtisanListItem>[]>(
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
        accessorKey: "imageUrl",
        header: "Profile",
        enableSorting: false,
        cell: ({ row }) => {
          const artisan = row.original;
          return (
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-border bg-muted shrink-0">
              {artisan.imageUrl ? (
                <Image
                  src={artisan.imageUrl}
                  alt={artisan.name}
                  fill
                  className="object-cover"
                  sizes="40px"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs font-bold text-muted-foreground">
                  {artisan.name.charAt(0)}
                </div>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "name",
        header: "Artisan",
        cell: ({ row }) => (
          <div className="flex flex-col min-w-[180px]">
            <Link
              href={`/admin/artisans/${row.original.id}/edit`}
              className="font-semibold text-foreground text-sm hover:underline leading-tight"
            >
              {row.original.name}
            </Link>
            <span className="text-xs text-muted-foreground truncate max-w-[240px]">
              {row.original.title || "Master Weaver"}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "experience",
        header: "Experience",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap">
            <Award className="h-3.5 w-3.5 text-amber-500" />
            <span>{row.original.experience || "—"}</span>
          </div>
        ),
      },
      {
        accessorKey: "location",
        header: "Location",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap">
            <MapPin className="h-3.5 w-3.5 text-rose-500" />
            <span>{row.original.location || "—"}</span>
          </div>
        ),
      },
      {
        accessorKey: "isActive",
        header: "Status",
        cell: ({ row }) => (
          <StatusBadge status={row.original.isActive ? "ACTIVE" : "INACTIVE"} />
        ),
        filterFn: (row, id, value) => {
          const statusStr = row.original.isActive ? "ACTIVE" : "INACTIVE";
          return value.includes(statusStr);
        },
      },
      {
        accessorKey: "productCount",
        header: () => <div className="text-right">Assigned Rugs</div>,
        cell: ({ row }) => (
          <div className="text-right num font-semibold text-sm text-foreground">
            {row.original.productCount}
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
                label: "Edit artisan",
                onClick: () => router.push(`/admin/artisans/${row.original.id}/edit`),
                icon: Edit,
              },
              {
                label: "View public profile",
                onClick: () => window.open(`/artisans/${row.original.slug}`, "_blank"),
                icon: ExternalLink,
              },
              {
                label: "Delete artisan",
                onClick: () => setDeleteTarget(row.original),
                variant: "destructive",
                icon: Trash2,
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
        searchKey="name"
        searchPlaceholder="Search artisans by name..."
        exportFileName="artisans.csv"
        facetedFilters={[
          {
            columnId: "isActive",
            title: "Status",
            options: [
              { label: "Active", value: "ACTIVE" },
              { label: "Inactive", value: "INACTIVE" },
            ],
          },
        ]}
        bulkActions={[
          {
            label: "Delete Selected",
            variant: "destructive",
            icon: <Trash2 className="h-4 w-4" />,
            requiresConfirmation: true,
            confirmTitle: "Delete Selected Artisans?",
            confirmDescription:
              "Are you sure you want to permanently delete the selected artisans? Their assigned rugs will remain in catalog.",
            onClick: async (selectedRows) => {
              const ids = selectedRows.map((r) => r.id);
              const res = await deleteArtisans(ids);
              if (res.success) {
                toast.success(res.message);
                router.refresh();
              } else {
                toast.error(res.error || "Failed to delete artisans");
              }
            },
          },
        ]}
        renderMobileCard={(artisan) => (
          <div className="p-4 flex gap-3 items-start justify-between">
            <div className="flex gap-3 min-w-0">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border border-border bg-muted shrink-0">
                {artisan.imageUrl ? (
                  <Image
                    src={artisan.imageUrl}
                    alt={artisan.name}
                    fill
                    className="object-cover"
                    sizes="48px"
                    unoptimized
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-muted-foreground">
                    {artisan.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <Link
                  href={`/admin/artisans/${artisan.id}/edit`}
                  className="font-semibold text-foreground text-sm hover:underline block truncate"
                >
                  {artisan.name}
                </Link>
                <p className="text-xs text-muted-foreground truncate">
                  {artisan.title || "Master Weaver"}
                </p>
                <div className="flex items-center gap-2 pt-0.5">
                  <StatusBadge status={artisan.isActive ? "ACTIVE" : "INACTIVE"} />
                  <span className="text-xs text-muted-foreground num">
                    {artisan.productCount} {artisan.productCount === 1 ? "rug" : "rugs"}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Link href={`/admin/artisans/${artisan.id}/edit`}>
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`Edit ${artisan.name}`}>
                  <Edit className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:bg-destructive/10"
                onClick={() => setDeleteTarget(artisan)}
                aria-label={`Delete ${artisan.name}`}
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
            <AlertDialogTitle>Delete Master Artisan</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong className="text-foreground">"{deleteTarget?.name}"</strong>?
              This will remove their profile and craftsmanship attribution from storefront rug pages.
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
