"use client";

import { useState, useTransition, useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Trash2, FileText, Calendar } from "lucide-react";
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
import { deleteCatalogue, deleteCatalogues } from "@/actions/catalogue";

interface CatalogueItem {
  id: string;
  title: string;
  description: string | null;
  coverImage: string;
  pdfUrl: string;
  status: string;
  requestCount: number;
  createdAt: string;
}

interface CataloguesClientProps {
  data: CatalogueItem[];
}

export default function CataloguesClient({ data }: CataloguesClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<CatalogueItem | null>(null);

  const handleDeleteSingle = (item: CatalogueItem) => {
    startTransition(async () => {
      const res = await deleteCatalogue(item.id);
      if (res.success) {
        toast.success(`Deleted catalogue "${item.title}"`);
        setDeleteTarget(null);
        router.refresh();
      } else {
        toast.error(res.message || "Failed to delete catalogue");
      }
    });
  };

  const columns = useMemo<ColumnDef<CatalogueItem>[]>(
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
          <div className="relative w-12 h-14 rounded-md overflow-hidden border border-border bg-muted shrink-0">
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
                <FileText className="h-4 w-4" />
              </div>
            )}
          </div>
        ),
      },
      {
        accessorKey: "title",
        header: "Catalogue",
        cell: ({ row }) => (
          <div className="flex flex-col min-w-[200px]">
            <span className="font-semibold text-foreground text-sm">
              {row.original.title}
            </span>
            {row.original.description && (
              <span className="text-xs text-muted-foreground line-clamp-1 max-w-[320px]">
                {row.original.description}
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id));
        },
      },
      {
        accessorKey: "requestCount",
        header: () => <div className="text-right">Requests</div>,
        cell: ({ row }) => (
          <div className="text-right num font-semibold text-sm text-foreground">
            {row.original.requestCount}
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground whitespace-nowrap">
            <Calendar className="h-3.5 w-3.5" />
            <span>{row.original.createdAt}</span>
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
                label: "View PDF",
                onClick: () => window.open(row.original.pdfUrl, "_blank"),
                icon: <Eye className="h-4 w-4 mr-2" />,
              },
              {
                label: "Delete catalogue",
                onClick: () => setDeleteTarget(row.original),
                variant: "destructive",
                icon: <Trash2 className="h-4 w-4 mr-2" />,
              },
            ]}
          />
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={data}
        searchKey="title"
        searchPlaceholder="Search catalogues..."
        exportFileName="catalogues.csv"
        facetedFilters={[
          {
            columnId: "status",
            title: "Status",
            options: [
              { label: "Published", value: "PUBLISHED" },
              { label: "Draft", value: "DRAFT" },
              { label: "Archived", value: "ARCHIVED" },
            ],
          },
        ]}
        bulkActions={[
          {
            label: "Delete Selected",
            variant: "destructive",
            icon: <Trash2 className="h-4 w-4" />,
            requiresConfirmation: true,
            confirmTitle: "Delete Selected Catalogues?",
            confirmDescription:
              "Are you sure you want to permanently delete the selected catalogues? This action cannot be undone.",
            onClick: async (selectedRows) => {
              const ids = selectedRows.map((r) => r.id);
              const res = await deleteCatalogues(ids);
              if (res.success) {
                toast.success(res.message);
                router.refresh();
              } else {
                toast.error(res.message || "Failed to delete catalogues");
              }
            },
          },
        ]}
        renderMobileCard={(cat) => (
          <div className="p-4 flex gap-3 items-start justify-between">
            <div className="flex gap-3 min-w-0">
              <div className="relative w-12 h-14 rounded-md overflow-hidden border border-border bg-muted shrink-0">
                {cat.coverImage ? (
                  <Image
                    src={cat.coverImage}
                    alt={cat.title}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <FileText className="h-4 w-4" />
                  </div>
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <p className="font-semibold text-foreground text-sm truncate">
                  {cat.title}
                </p>
                <div className="flex items-center gap-2">
                  <StatusBadge status={cat.status} />
                  <span className="text-xs text-muted-foreground num">
                    {cat.requestCount} requests
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Created {cat.createdAt}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => window.open(cat.pdfUrl, "_blank")}
                aria-label={`View PDF for ${cat.title}`}
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:bg-destructive/10"
                onClick={() => setDeleteTarget(cat)}
                aria-label={`Delete ${cat.title}`}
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
            <AlertDialogTitle>Delete Catalogue</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong className="text-foreground">"{deleteTarget?.title}"</strong>?
              This will permanently remove the catalogue and its download links.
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
