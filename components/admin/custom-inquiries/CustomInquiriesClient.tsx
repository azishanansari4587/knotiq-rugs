/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Eye, User } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/admin/ui/StatusBadge";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { DataTable, DataTableRowActions, FacetedFilter } from "@/components/ui/data-table";

export interface CustomInquiry {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  clientType: string;
  dimensionType: string;
  standardSize: string | null;
  customWidth: number | null;
  customLength: number | null;
  colors?: string;
  patternVision: string;
  timeline: string;
  inspirationImages?: any;
  status: string;
  createdAt: string;
}

interface CustomInquiriesClientProps {
  data: CustomInquiry[];
  pendingCount?: number;
  inProductionCount?: number;
}

export default function CustomInquiriesClient({
  data,
  pendingCount: passedPending,
  inProductionCount: passedInProd,
}: CustomInquiriesClientProps) {
  const pendingCount =
    passedPending !== undefined
      ? passedPending
      : data.filter((i) => i.status === "PENDING").length;
  const inProductionCount =
    passedInProd !== undefined
      ? passedInProd
      : data.filter((i) => i.status === "IN_PRODUCTION").length;

  const formatDimensions = (inquiry: CustomInquiry) => {
    if (inquiry.dimensionType === "standard") {
      return inquiry.standardSize ? inquiry.standardSize.replace("-", " ") : "N/A";
    }
    if (inquiry.customWidth && inquiry.customLength) {
      return `${inquiry.customWidth} × ${inquiry.customLength} ft`;
    }
    return "N/A";
  };

  const columns = useMemo<ColumnDef<CustomInquiry>[]>(
    () => [
      {
        id: "client",
        accessorFn: (row) => `${row.name} ${row.email} ${row.phone}`,
        header: "Client",
        cell: ({ row }) => (
          <div className="flex flex-col">
            <Link
              href={`/admin/custom-inquiries/${row.original.id}`}
              className="font-medium text-foreground hover:underline flex items-center gap-1.5"
            >
              <User className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span>{row.original.name}</span>
            </Link>
            <span className="text-[11px] text-muted-foreground capitalize">
              {row.original.clientType.replace("-", " ")}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "patternVision",
        header: "Vision",
        cell: ({ row }) => (
          <p className="text-xs text-muted-foreground line-clamp-2 max-w-xs" title={row.original.patternVision}>
            {row.original.patternVision}
          </p>
        ),
      },
      {
        id: "dimensions",
        header: "Dimensions",
        cell: ({ row }) => (
          <span className="text-foreground text-xs font-medium num whitespace-nowrap">
            {formatDimensions(row.original)}
          </span>
        ),
      },
      {
        accessorKey: "timeline",
        header: "Timeline",
        cell: ({ row }) => (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-muted text-muted-foreground border border-border capitalize">
            {row.original.timeline}
          </span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Date",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground num whitespace-nowrap">
            {row.original.createdAt}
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
            <Link href={`/admin/custom-inquiries/${row.original.id}`}>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <Eye className="h-3.5 w-3.5 mr-1.5" />
                View
              </Button>
            </Link>
            <DataTableRowActions
              ariaLabel={`Actions for custom rug inquiry from ${row.original.name}`}
              actions={[
                {
                  label: "View details",
                  icon: Eye,
                  href: `/admin/custom-inquiries/${row.original.id}`,
                },
              ]}
            />
          </div>
        ),
      },
    ],
    []
  );

  const facetedFilters: FacetedFilter[] = [
    {
      columnId: "status",
      title: "Inquiry Status",
      options: [
        { label: "Pending", value: "PENDING" },
        { label: "Contacted", value: "CONTACTED" },
        { label: "In Production", value: "IN_PRODUCTION" },
        { label: "Completed", value: "COMPLETED" },
        { label: "Cancelled", value: "CANCELLED" },
      ],
    },
  ];

  const renderMobileCard = (inquiry: CustomInquiry) => (
    <div className="p-4 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/admin/custom-inquiries/${inquiry.id}`}
            className="font-medium text-foreground hover:underline text-sm"
          >
            {inquiry.name}
          </Link>
          <p className="text-xs text-muted-foreground">{inquiry.email}</p>
        </div>
        <StatusBadge status={inquiry.status} />
      </div>

      <p className="text-xs text-muted-foreground line-clamp-2 italic">
        &ldquo;{inquiry.patternVision}&rdquo;
      </p>

      <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
        <span className="font-medium text-foreground num">{formatDimensions(inquiry)}</span>
        <span className="text-muted-foreground num">{inquiry.createdAt}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Custom Rug Requests"
        description="Manage bespoke atelier rug inquiries, dimensions, and production progress."
        primaryAction={
          <div className="flex items-center gap-2">
            {pendingCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--status-warning-bg)] text-[var(--status-warning)] border border-amber-200/60">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-warning)] shrink-0" />
                <span className="num font-semibold">{pendingCount}</span> Pending
              </span>
            )}
            {inProductionCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--status-info-bg)] text-[var(--status-info)] border border-blue-200/60">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-info)] shrink-0" />
                <span className="num font-semibold">{inProductionCount}</span> In Production
              </span>
            )}
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={data}
        searchKey="client"
        searchPlaceholder="Search by client name, email, or phone..."
        facetedFilters={facetedFilters}
        exportFileName="custom-rug-requests"
        renderMobileCard={renderMobileCard}
        emptyStateTitle="No custom rug requests yet"
        emptyStateDescription="Bespoke custom rug requests submitted via the customizer will appear here."
      />
    </div>
  );
}
