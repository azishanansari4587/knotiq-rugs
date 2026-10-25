"use client";

import React, { useState, useMemo } from "react";
import {
  Eye,
  Mail,
  MapPin,
  ShoppingBag,
  Calendar,
  ShieldCheck,
  CreditCard,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ColumnDef } from "@tanstack/react-table";

import { DataTable, DataTableRowActions } from "@/components/ui/data-table";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface OrderSnapshot {
  id: string;
  orderNumber: number;
  totalAmount: number;
  status: string;
  createdAt: string;
  itemsCount: number;
}

export interface AddressSnapshot {
  id: string;
  type: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string;
  image: string | null;
  role: "ADMIN" | "CUSTOMER";
  createdAt: string;
  totalOrders: number;
  totalSpent: number;
  formattedTotalSpent: string;
  lastOrderDate: string | null;
  orders: OrderSnapshot[];
  addresses: AddressSnapshot[];
}

interface CustomersClientProps {
  data: Customer[];
}

export const CustomersClient: React.FC<CustomersClientProps> = ({ data }) => {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const getInitials = (firstName: string, lastName: string | null) => {
    return `${firstName[0] || ""}${lastName ? lastName[0] : ""}`.toUpperCase() || "U";
  };

  const columns = useMemo<ColumnDef<Customer>[]>(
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
        accessorKey: "firstName",
        header: "Customer",
        cell: ({ row }) => {
          const c = row.original;
          const fullName = `${c.firstName} ${c.lastName || ""}`.trim();
          return (
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9 border border-border">
                <AvatarImage src={c.image || ""} alt={fullName} />
                <AvatarFallback className="bg-muted text-muted-foreground font-medium text-xs">
                  {getInitials(c.firstName, c.lastName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-foreground text-sm truncate">
                  {fullName}
                </span>
                <span className="text-xs text-muted-foreground truncate">{c.email}</span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "role",
        header: "Role",
        cell: ({ row }) => {
          const role = row.original.role;
          return (
            <Badge
              variant="outline"
              className={
                role === "ADMIN"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted text-muted-foreground"
              }
            >
              {role.toLowerCase()}
            </Badge>
          );
        },
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id));
        },
      },
      {
        accessorKey: "totalOrders",
        header: () => <div className="text-right">Orders</div>,
        cell: ({ row }) => (
          <div className="text-right num font-semibold text-sm text-foreground">
            {row.original.totalOrders}
          </div>
        ),
      },
      {
        accessorKey: "totalSpent",
        header: () => <div className="text-right">Total Spent</div>,
        cell: ({ row }) => (
          <div className="text-right num font-semibold text-sm text-foreground">
            {row.original.formattedTotalSpent}
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Joined",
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
                label: "View profile & orders",
                onClick: () => setSelectedCustomer(row.original),
                icon: Eye,
              },
              {
                label: "Send email",
                onClick: () => {
                  window.location.href = `mailto:${row.original.email}`;
                },
                icon: Mail,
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
        title="Customers"
        description={`Manage customer directory and lifetime accounts (${data.length} total)`}
      />

      <DataTable
        columns={columns}
        data={data}
        searchKey="firstName"
        searchPlaceholder="Search customers by name or email..."
        exportFileName="customers.csv"
        facetedFilters={[
          {
            columnId: "role",
            title: "Role",
            options: [
              { label: "Customer", value: "CUSTOMER" },
              { label: "Admin", value: "ADMIN" },
            ],
          },
        ]}
        renderMobileCard={(cust) => {
          const fullName = `${cust.firstName} ${cust.lastName || ""}`.trim();
          return (
            <div className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar className="h-10 w-10 border border-border shrink-0">
                  <AvatarImage src={cust.image || ""} alt={fullName} />
                  <AvatarFallback className="bg-muted text-muted-foreground font-medium text-xs">
                    {getInitials(cust.firstName, cust.lastName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 space-y-0.5">
                  <p className="font-semibold text-foreground text-sm truncate">
                    {fullName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{cust.email}</p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="text-xs font-semibold text-foreground num">
                      {cust.formattedTotalSpent}
                    </span>
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="text-xs text-muted-foreground num">
                      {cust.totalOrders} {cust.totalOrders === 1 ? "order" : "orders"}
                    </span>
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedCustomer(cust)}
                className="shrink-0 text-xs h-8"
              >
                <Eye className="h-3.5 w-3.5 mr-1" />
                View
              </Button>
            </div>
          );
        }}
      />

      {/* Customer Detail Modal */}
      <AnimatePresence>
        {selectedCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCustomer(null)}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-card rounded-xl shadow-2xl border border-border"
            >
              <button
                onClick={() => setSelectedCustomer(null)}
                className="absolute right-4 top-4 p-2 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground transition-colors z-10"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="bg-card px-6 py-6 border-b border-border">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-5">
                  <Avatar className="h-16 w-16 md:h-20 md:w-20 border-2 border-border shadow-md">
                    <AvatarImage src={selectedCustomer.image || ""} />
                    <AvatarFallback className="bg-muted text-foreground text-xl font-medium">
                      {getInitials(selectedCustomer.firstName, selectedCustomer.lastName)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="text-center md:text-left flex-1 space-y-1">
                    <div className="flex items-center justify-center md:justify-start gap-2.5">
                      <h3 className="text-xl font-bold text-foreground">
                        {selectedCustomer.firstName} {selectedCustomer.lastName}
                      </h3>
                      {selectedCustomer.role === "ADMIN" && (
                        <ShieldCheck className="h-4 w-4 text-primary" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{selectedCustomer.email}</p>
                    <div className="flex items-center justify-center md:justify-start gap-1.5 text-xs text-muted-foreground pt-1">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Member since {selectedCustomer.createdAt}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 md:p-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Card className="bg-muted/30 border-border">
                    <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-1">
                      <div className="p-2.5 rounded-full bg-muted text-foreground mb-1">
                        <ShoppingBag className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Total Orders
                      </span>
                      <span className="text-2xl font-bold text-foreground num">
                        {selectedCustomer.totalOrders}
                      </span>
                    </CardContent>
                  </Card>

                  <Card className="bg-muted/30 border-border">
                    <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-1">
                      <div className="p-2.5 rounded-full bg-emerald-500/10 text-emerald-600 mb-1">
                        <CreditCard className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Total Spent
                      </span>
                      <span className="text-2xl font-bold text-foreground num">
                        {selectedCustomer.formattedTotalSpent}
                      </span>
                    </CardContent>
                  </Card>

                  <Card className="bg-muted/30 border-border">
                    <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-1">
                      <div className="p-2.5 rounded-full bg-muted text-foreground mb-1">
                        <Calendar className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Last Order
                      </span>
                      <span className="text-sm font-semibold text-foreground pt-1">
                        {selectedCustomer.lastOrderDate || "None"}
                      </span>
                    </CardContent>
                  </Card>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" /> Saved Addresses
                  </h4>
                  {selectedCustomer.addresses.length === 0 ? (
                    <div className="p-6 text-center border border-dashed border-border rounded-lg text-muted-foreground text-xs">
                      No addresses saved yet.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedCustomer.addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className="p-3.5 rounded-lg border border-border bg-card relative overflow-hidden"
                        >
                          {addr.isDefault && (
                            <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-[10px] uppercase font-bold px-2 py-0.5 rounded-bl-md">
                              Default
                            </div>
                          )}
                          <div className="text-xs text-muted-foreground space-y-0.5 leading-relaxed">
                            <p className="font-semibold text-foreground uppercase tracking-wide">
                              {addr.type}
                            </p>
                            <p>{addr.street}</p>
                            <p>
                              {addr.city}, {addr.state} {addr.zipCode}
                            </p>
                            <p>{addr.country}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                    <ShoppingBag className="h-3.5 w-3.5" /> Recent Orders
                  </h4>
                  {selectedCustomer.orders.length === 0 ? (
                    <div className="p-6 text-center border border-dashed border-border rounded-lg text-muted-foreground text-xs">
                      No orders placed yet.
                    </div>
                  ) : (
                    <div className="rounded-lg border border-border overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/50">
                            <TableHead className="text-xs font-semibold text-foreground h-9">
                              ORDER ID
                            </TableHead>
                            <TableHead className="text-xs font-semibold text-foreground h-9">
                              DATE
                            </TableHead>
                            <TableHead className="text-xs font-semibold text-foreground h-9">
                              STATUS
                            </TableHead>
                            <TableHead className="text-xs font-semibold text-foreground h-9 text-right">
                              TOTAL
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedCustomer.orders.map((order) => (
                            <TableRow key={order.id}>
                              <TableCell className="font-semibold text-foreground text-xs">
                                #{order.orderNumber}
                              </TableCell>
                              <TableCell className="text-muted-foreground text-xs">
                                {order.createdAt}
                              </TableCell>
                              <TableCell>
                                <StatusBadge status={order.status} />
                              </TableCell>
                              <TableCell className="text-right font-semibold text-foreground text-xs num">
                                {new Intl.NumberFormat("en-US", {
                                  style: "currency",
                                  currency: "USD",
                                }).format(order.totalAmount)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
