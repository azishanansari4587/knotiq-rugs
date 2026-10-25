/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Eye, Package, User } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/admin/ui/StatusBadge";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { DataTable, DataTableRowActions, FacetedFilter } from "@/components/ui/data-table";

export interface WholesaleInquiry {
  id: string;
  status: string;
  notes: string | null;
  createdAt: string;
  userFirstName: string;
  userLastName: string | null;
  userEmail: string;
  userPhone: string | null;
  items: any;
}

interface WholesaleInquiriesClientProps {
  data: WholesaleInquiry[];
  pendingCount: number;
  quotedCount: number;
}

export default function WholesaleInquiriesClient({
  data,
  pendingCount,
  quotedCount,
}: WholesaleInquiriesClientProps) {
  const getTotalItems = (items: any) => {
    if (!items || !Array.isArray(items)) return 0;
    return items.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0);
  };

  const columns = useMemo<ColumnDef<WholesaleInquiry>[]>(
    () => [
      {
        id: "customer",
        accessorFn: (row) => `${row.userFirstName} ${row.userLastName || ""} ${row.userEmail}`,
        header: "Customer",
        cell: ({ row }) => (
          <div className="flex flex-col">
            <Link
              href={`/admin/wholesale-inquiries/${row.original.id}`}
              className="font-medium text-foreground hover:underline flex items-center gap-1.5"
            >
              <User className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span>
                {row.original.userFirstName} {row.original.userLastName || ""}
              </span>
            </Link>
            <span className="text-xs text-muted-foreground">{row.original.userEmail}</span>
          </div>
        ),
      },
      {
        accessorKey: "userPhone",
        header: "Contact",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground num">
            {row.original.userPhone || "Not provided"}
          </span>
        ),
      },
      {
        id: "items",
        header: "Items",
        cell: ({ row }) => {
          const totalItems = getTotalItems(row.original.items);
          return (
            <div className="flex items-center gap-1.5 text-xs text-foreground">
              <Package className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="font-medium num">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "notes",
        header: "Notes",
        cell: ({ row }) => (
          <p className="text-xs text-muted-foreground line-clamp-1 max-w-xs" title={row.original.notes || ""}>
            {row.original.notes || "—"}
          </p>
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
            <Link href={`/admin/wholesale-inquiries/${row.original.id}`}>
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
              ariaLabel={`Actions for wholesale inquiry from ${row.original.userFirstName}`}
              actions={[
                {
                  label: "View inquiry",
                  icon: Eye,
                  href: `/admin/wholesale-inquiries/${row.original.id}`,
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
        { label: "Reviewed", value: "REVIEWED" },
        { label: "Quoted", value: "QUOTED" },
        { label: "Accepted", value: "ACCEPTED" },
        { label: "Rejected", value: "REJECTED" },
      ],
    },
  ];

  const renderMobileCard = (inquiry: WholesaleInquiry) => {
    const totalItems = getTotalItems(inquiry.items);
    return (
      <div className="p-4 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link
              href={`/admin/wholesale-inquiries/${inquiry.id}`}
              className="font-medium text-foreground hover:underline text-sm"
            >
              {inquiry.userFirstName} {inquiry.userLastName || ""}
            </Link>
            <p className="text-xs text-muted-foreground">{inquiry.userEmail}</p>
          </div>
          <StatusBadge status={inquiry.status} />
        </div>

        <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
          <span className="text-muted-foreground num">{totalItems} items</span>
          <span className="text-muted-foreground num">{inquiry.createdAt}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wholesale Inquiries"
        description="Manage B2B quote requests from manufacturers, distributors, and bulk purchasers."
        primaryAction={
          <div className="flex items-center gap-2">
            {pendingCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--status-warning-bg)] text-[var(--status-warning)] border border-amber-200/60">
                <span className="num font-semibold">{pendingCount}</span> Pending
              </span>
            )}
            {quotedCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--status-info-bg)] text-[var(--status-info)] border border-blue-200/60">
                <span className="num font-semibold">{quotedCount}</span> Quoted
              </span>
            )}
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={data}
        searchKey="customer"
        searchPlaceholder="Search by customer name or email..."
        facetedFilters={facetedFilters}
        exportFileName="wholesale-inquiries"
        renderMobileCard={renderMobileCard}
        emptyStateTitle="No wholesale inquiries yet"
        emptyStateDescription="B2B volume purchase requests will appear here."
      />
    </div>
  );
}
