"use client";

import { useState, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { User, Calendar, Trash2, Mail } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/admin/ui/PageHeader";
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
import { deleteSubscriber, deleteSubscribers } from "@/actions/newsletter";

interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
}

interface SubscribersClientProps {
  data: Subscriber[];
}

export default function SubscribersClient({ data }: SubscribersClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<Subscriber | null>(null);

  const handleDeleteSingle = (sub: Subscriber) => {
    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append("id", sub.id);
        await deleteSubscriber(formData);
        toast.success(`Removed ${sub.email} from subscribers`);
        setDeleteTarget(null);
        router.refresh();
      } catch (err: any) {
        toast.error(err?.message || "Failed to remove subscriber");
      }
    });
  };

  const columns = useMemo<ColumnDef<Subscriber>[]>(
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
        accessorKey: "email",
        header: "Email Address",
        cell: ({ row }) => (
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-muted-foreground shrink-0">
              <Mail className="h-3.5 w-3.5" />
            </div>
            <a
              href={`mailto:${row.original.email}`}
              className="font-medium text-foreground hover:underline truncate max-w-[280px]"
            >
              {row.original.email}
            </a>
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Joined Date",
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
                label: "Send email",
                onClick: () => {
                  window.location.href = `mailto:${row.original.email}`;
                },
                icon: <Mail className="h-4 w-4 mr-2" />,
              },
              {
                label: "Delete subscriber",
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
    <div className="space-y-6">
      <PageHeader
        title="Newsletter Subscribers"
        description={`Manage active subscribers (${data.length} total)`}
      />

      <DataTable
        columns={columns}
        data={data}
        searchKey="email"
        searchPlaceholder="Search subscribers by email..."
        exportFileName="subscribers.csv"
        bulkActions={[
          {
            label: "Delete Selected",
            variant: "destructive",
            icon: <Trash2 className="h-4 w-4" />,
            requiresConfirmation: true,
            confirmTitle: "Delete Selected Subscribers?",
            confirmDescription:
              "Are you sure you want to permanently delete the selected subscribers? This action cannot be undone.",
            onClick: async (selectedRows) => {
              const ids = selectedRows.map((r) => r.id);
              const res = await deleteSubscribers(ids);
              if (res.success) {
                toast.success(`Deleted ${ids.length} subscribers`);
                router.refresh();
              } else {
                toast.error(res.message || "Failed to delete subscribers");
              }
            },
          },
        ]}
        renderMobileCard={(sub) => (
          <div className="p-4 flex items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="font-medium text-foreground text-sm truncate">
                  {sub.email}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>Joined {sub.createdAt}</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive h-8 w-8 shrink-0"
              onClick={() => setDeleteTarget(sub)}
              aria-label={`Delete ${sub.email}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
      />

      {/* Delete Single Confirmation Dialog */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Subscriber</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <strong className="text-foreground">{deleteTarget?.email}</strong>{" "}
              from the subscriber list? They will no longer receive newsletter updates.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && handleDeleteSingle(deleteTarget)}
              disabled={isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isPending ? "Removing..." : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
