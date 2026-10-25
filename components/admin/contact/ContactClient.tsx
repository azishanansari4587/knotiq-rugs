"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Eye, Mail } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/admin/ui/StatusBadge";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { DataTable, DataTableRowActions, FacetedFilter } from "@/components/ui/data-table";

export interface ContactInquiry {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  companyName: string | null;
  phone?: string | null;
  inquiryType: string;
  city?: string | null;
  state?: string | null;
  message?: string | null;
  hearAboutUs?: string | null;
  status: string;
  createdAt: string;
}

interface ContactClientProps {
  data: ContactInquiry[];
  unreadCount?: number;
}

export default function ContactClient({ data, unreadCount: passedUnread }: ContactClientProps) {
  const unreadCount = passedUnread !== undefined ? passedUnread : data.filter((i) => i.status === "UNREAD").length;

  const columns = useMemo<ColumnDef<ContactInquiry>[]>(
    () => [
      {
        id: "name",
        accessorFn: (row) => `${row.firstName} ${row.lastName} ${row.companyName || ""}`,
        header: "Name",
        cell: ({ row }) => (
          <div className="flex flex-col">
            <Link
              href={`/admin/contact/${row.original.id}`}
              className="font-medium text-foreground hover:underline"
            >
              {row.original.firstName} {row.original.lastName}
            </Link>
            {row.original.companyName && (
              <span className="text-xs text-muted-foreground">{row.original.companyName}</span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => (
          <a
            href={`mailto:${row.original.email}`}
            className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate max-w-[180px]">{row.original.email}</span>
          </a>
        ),
      },
      {
        accessorKey: "inquiryType",
        header: "Subject / Type",
        cell: ({ row }) => (
          <span className="text-xs text-foreground/80">{row.original.inquiryType}</span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Date",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground num">{row.original.createdAt}</span>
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
            <Link href={`/admin/contact/${row.original.id}`}>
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
              ariaLabel={`Actions for inquiry from ${row.original.firstName}`}
              actions={[
                {
                  label: "View inquiry",
                  icon: Eye,
                  href: `/admin/contact/${row.original.id}`,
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
        { label: "Unread", value: "UNREAD" },
        { label: "Read", value: "READ" },
        { label: "Resolved", value: "RESOLVED" },
        { label: "Archived", value: "ARCHIVED" },
      ],
    },
  ];

  const renderMobileCard = (inquiry: ContactInquiry) => (
    <div className="p-4 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/admin/contact/${inquiry.id}`}
            className="font-medium text-foreground hover:underline text-sm"
          >
            {inquiry.firstName} {inquiry.lastName}
          </Link>
          <p className="text-xs text-muted-foreground">{inquiry.email}</p>
        </div>
        <StatusBadge status={inquiry.status} />
      </div>

      <div className="pt-2 border-t border-border flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{inquiry.inquiryType}</span>
        <span className="text-muted-foreground num">{inquiry.createdAt}</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contact Inquiries"
        description="Manage and respond to customer inquiries and trade notes."
        primaryAction={
          unreadCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--status-danger-bg)] text-[var(--status-danger)] border border-rose-200/60">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-danger)] shrink-0" />
              <span className="num font-semibold">{unreadCount}</span> Unread
            </span>
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={data}
        searchKey="name"
        searchPlaceholder="Search by name or company..."
        facetedFilters={facetedFilters}
        exportFileName="inquiries"
        renderMobileCard={renderMobileCard}
        emptyStateTitle="No inquiries received yet"
        emptyStateDescription="Customer questions submitted via the contact form will appear here."
      />
    </div>
  );
}
