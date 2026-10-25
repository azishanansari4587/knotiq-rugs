"use client";

import { useState, useTransition, useMemo } from "react";
import { format } from "date-fns";
import { CheckCircle2, Loader2, Mail, Phone, BookOpen } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";

import { updateRequestStatus } from "@/actions/catalogue";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { DataTable, DataTableRowActions, FacetedFilter, BulkAction } from "@/components/ui/data-table";

export interface CatalogueRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  createdAt: Date;
  catalogue: {
    title: string;
  };
}

interface CatalogueRequestsClientProps {
  initialRequests?: CatalogueRequest[];
  requests?: CatalogueRequest[];
}

export default function CatalogueRequestsClient({
  initialRequests,
  requests: reqProp,
}: CatalogueRequestsClientProps) {
  const items = initialRequests || reqProp || [];
  const [requests, setRequests] = useState<CatalogueRequest[]>(items);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleMarkAsSent = (id: string) => {
    startTransition(async () => {
      const res = await updateRequestStatus(id, "SENT");
      if (res.success) {
        toast.success("Marked request as sent");
        setRequests((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: "SENT" } : r))
        );
        router.refresh();
      } else {
        toast.error((res as any).error || (res as any).message || "Failed to update status");
      }
    });
  };

  const columns = useMemo<ColumnDef<CatalogueRequest>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <span className="font-semibold text-foreground text-sm">
            {row.original.name}
          </span>
        ),
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => (
          <a
            href={`mailto:${row.original.email}`}
            className="text-foreground/80 hover:text-foreground hover:underline flex items-center gap-1.5 transition-colors"
          >
            <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span className="truncate max-w-[180px]">{row.original.email}</span>
          </a>
        ),
      },
      {
        accessorKey: "phone",
        header: "Phone",
        cell: ({ row }) => (
          <a
            href={`tel:${row.original.phone}`}
            className="text-foreground/80 hover:text-foreground hover:underline flex items-center gap-1.5 transition-colors num"
          >
            <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span>{row.original.phone}</span>
          </a>
        ),
      },
      {
        id: "catalogue",
        accessorFn: (row) => row.catalogue.title,
        header: "Requested Catalogue",
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5 text-xs text-foreground/90">
            <BookOpen className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span className="truncate max-w-[200px]">{row.original.catalogue.title}</span>
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Date",
        cell: ({ row }) => (
          <span className="text-muted-foreground text-xs num whitespace-nowrap">
            {format(new Date(row.original.createdAt), "dd MMM yyyy")}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            {row.original.status === "PENDING" && (
              <Button
                onClick={() => handleMarkAsSent(row.original.id)}
                disabled={isPending}
                size="sm"
                variant="outline"
                className="h-8 text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 border-emerald-200"
              >
                {isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                    Mark as Sent
                  </>
                )}
              </Button>
            )}
            <DataTableRowActions
              ariaLabel={`Actions for request from ${row.original.name}`}
              actions={[
                ...(row.original.status === "PENDING"
                  ? [
                      {
                        label: "Mark as Sent",
                        icon: CheckCircle2,
                        onClick: () => handleMarkAsSent(row.original.id),
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        ),
      },
    ],
    [isPending]
  );

  const facetedFilters: FacetedFilter[] = [
    {
      columnId: "status",
      title: "Request Status",
      options: [
        { label: "Pending", value: "PENDING" },
        { label: "Sent", value: "SENT" },
      ],
    },
  ];

  const bulkActions: BulkAction<CatalogueRequest>[] = [
    {
      label: "Mark as Sent",
      icon: CheckCircle2,
      onClick: async (selected) => {
        for (const item of selected) {
          await updateRequestStatus(item.id, "SENT");
        }
        setRequests((prev) =>
          prev.map((r) =>
            selected.some((s) => s.id === r.id) ? { ...r, status: "SENT" } : r
          )
        );
        toast.success(`Marked ${selected.length} requests as sent`);
        router.refresh();
      },
    },
  ];

  const renderMobileCard = (request: CatalogueRequest) => (
    <div className="p-4 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-foreground text-sm">{request.name}</p>
          <p className="text-xs text-muted-foreground">{request.email} · {request.phone}</p>
        </div>
        <StatusBadge status={request.status} />
      </div>

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <BookOpen className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{request.catalogue.title}</span>
      </div>

      <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
        <span className="text-muted-foreground num">{format(new Date(request.createdAt), "dd MMM yyyy")}</span>
        {request.status === "PENDING" && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleMarkAsSent(request.id)}
            disabled={isPending}
            className="h-7 text-xs text-emerald-700 hover:bg-emerald-50 border-emerald-200"
          >
            Mark Sent
          </Button>
        )}
      </div>
    </div>
  );

  const pendingCount = requests.filter((r) => r.status === "PENDING").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Catalogue Requests"
        description="Manage customer catalogue PDF downloads and wholesale brochures."
        primaryAction={
          pendingCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--status-warning-bg)] text-[var(--status-warning)] border border-amber-200/60">
              <span className="num font-semibold">{pendingCount}</span> Pending
            </span>
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={requests}
        searchKey="name"
        searchPlaceholder="Search by requester name or phone..."
        facetedFilters={facetedFilters}
        bulkActions={bulkActions}
        exportFileName="catalogue-requests"
        renderMobileCard={renderMobileCard}
        emptyStateTitle="No catalogue requests yet"
        emptyStateDescription="Requests for PDF brochures submitted on product pages will appear here."
      />
    </div>
  );
}
