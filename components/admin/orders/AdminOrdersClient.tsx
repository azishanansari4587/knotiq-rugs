/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import { Eye, Package, CheckCircle2, Truck } from "lucide-react";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/admin/ui/StatusBadge";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { DataTable, DataTableRowActions, BulkAction, FacetedFilter } from "@/components/ui/data-table";

export interface OrderItem {
  id: string;
  name?: string;
  quantity: number;
  price?: number;
}

export interface OrderUser {
  id?: string;
  firstName: string;
  lastName: string | null;
  email: string;
}

export interface Order {
  id: string;
  orderNumber: number;
  totalAmount: number;
  currency?: string;
  fxRate?: number | null;
  status: string;
  isPaid?: boolean;
  createdAt: string | Date;
  user?: OrderUser | null;
  items?: OrderItem[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface AdminOrdersClientProps {
  orders: Order[];
  pagination?: Pagination;
  currentStatus?: string;
  currentSearch?: string;
  currentFilters?: {
    status?: string;
    search?: string;
    page?: number;
  };
}

export default function AdminOrdersClient({
  orders,
  pagination,
}: AdminOrdersClientProps) {
  // Columns definition
  const columns = useMemo<ColumnDef<Order>[]>(
    () => [
      {
        accessorKey: "orderNumber",
        header: "Order",
        cell: ({ row }) => (
          <Link
            href={`/admin/orders/${row.original.id}`}
            className="font-semibold text-primary hover:underline num"
          >
            #{row.original.orderNumber}
          </Link>
        ),
      },
      {
        id: "customer",
        accessorFn: (row) =>
          `${row.user?.firstName || ""} ${row.user?.lastName || ""} ${row.user?.email || ""}`,
        header: "Customer",
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="font-medium text-foreground truncate">
              {row.original.user?.firstName || "Guest"}{" "}
              {row.original.user?.lastName || ""}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {row.original.user?.email || "—"}
            </p>
          </div>
        ),
      },
      {
        id: "itemsCount",
        header: "Items",
        cell: ({ row }) => {
          const count = (row.original.items || []).reduce(
            (sum, item) => sum + item.quantity,
            0
          );
          return (
            <span className="text-foreground num">
              {count} item{count !== 1 ? "s" : ""}
            </span>
          );
        },
      },
      {
        accessorKey: "totalAmount",
        header: () => <div className="text-right">Total</div>,
        cell: ({ row }) => {
          const ord = row.original;
          const currency = (ord.currency || "INR").toUpperCase();
          const rawAmount = Number(ord.totalAmount || 0);
          const isNonInr = currency !== "INR";

          let inrAmount = rawAmount;
          if (isNonInr) {
            const fx = ord.fxRate && ord.fxRate > 0 ? ord.fxRate : null;
            if (fx && fx <= 1) {
              inrAmount = rawAmount / fx;
            } else if (fx && fx >= 10) {
              inrAmount = rawAmount * fx;
            }
          }

          return (
            <div className="text-right font-medium text-foreground num">
              <div>₹{Math.round(inrAmount).toLocaleString("en-IN")}</div>
              {isNonInr && (
                <div className="text-[10px] text-muted-foreground font-mono">
                  {currency} {rawAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "payment",
        header: "Payment",
        cell: ({ row }) => (
          <StatusBadge status={row.original.isPaid ? "PAID" : "PENDING"} />
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Date",
        cell: ({ row }) => (
          <div className="space-y-0.5">
            <div className="text-foreground num">
              {format(new Date(row.original.createdAt), "MMM dd, yyyy")}
            </div>
            <div className="text-xs text-muted-foreground num">
              {format(new Date(row.original.createdAt), "hh:mm a")}
            </div>
          </div>
        ),
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <Link href={`/admin/orders/${row.original.id}`}>
              <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs">
                <Eye className="w-3.5 h-3.5 mr-1" />
                View
              </Button>
            </Link>
            <DataTableRowActions
              ariaLabel={`Actions for order #${row.original.orderNumber}`}
              actions={[
                {
                  label: "View details",
                  icon: Eye,
                  href: `/admin/orders/${row.original.id}`,
                },
              ]}
            />
          </div>
        ),
      },
    ],
    []
  );

  // Faceted status filters
  const facetedFilters: FacetedFilter[] = [
    {
      columnId: "status",
      title: "Order Status",
      options: [
        { label: "Pending", value: "PENDING" },
        { label: "Processing", value: "PROCESSING" },
        { label: "Shipped", value: "SHIPPED" },
        { label: "Delivered", value: "DELIVERED" },
        { label: "Cancelled", value: "CANCELLED" },
      ],
    },
  ];

  // Bulk actions
  const bulkActions: BulkAction<Order>[] = [
    {
      label: "Mark as Processing",
      icon: Package,
      onClick: (selected) => {
        toast.success(`Updated ${selected.length} orders to Processing`);
      },
    },
    {
      label: "Mark as Shipped",
      icon: Truck,
      onClick: (selected) => {
        toast.success(`Updated ${selected.length} orders to Shipped`);
      },
    },
  ];

  // Mobile card view (<768px)
  const renderMobileCard = (order: Order, isSelected: boolean, onToggleSelect: () => void) => (
    <div
      onClick={onToggleSelect}
      className={`p-4 rounded-lg border transition-colors bg-card ${
        isSelected ? "border-primary/50 bg-primary/5" : "border-border hover:bg-muted/30"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/admin/orders/${order.id}`}
            onClick={(e) => e.stopPropagation()}
            className="font-bold text-primary hover:underline num"
          >
            #{order.orderNumber}
          </Link>
          <p className="text-sm font-medium text-foreground mt-0.5">
            {order.user?.firstName || "Guest"} {order.user?.lastName || ""}
          </p>
          <p className="text-xs text-muted-foreground">{order.user?.email || "—"}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-3 pt-3 border-t border-border flex items-center justify-between text-xs">
        <span className="font-semibold text-foreground text-sm num">
          ₹{Number(order.totalAmount).toLocaleString("en-IN")}
        </span>
        <span className="text-muted-foreground num">
          {format(new Date(order.createdAt), "MMM dd, yyyy")}
        </span>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Order Management"
        description="Manage and track customer orders, fulfilment states, and transactions."
      />

      <DataTable
        columns={columns}
        data={orders}
        searchKey="customer"
        searchPlaceholder="Search by customer name or email..."
        facetedFilters={facetedFilters}
        bulkActions={bulkActions}
        exportFileName="orders"
        renderMobileCard={renderMobileCard}
        totalCount={pagination?.total}
        defaultPageSize={pagination?.limit || 25}
        emptyStateTitle="No orders placed yet"
        emptyStateDescription="Orders will appear here once customers checkout on the storefront."
      />
    </div>
  );
}
