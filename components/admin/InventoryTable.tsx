"use client";

import React, { useState, useTransition, useMemo } from "react";
import Image from "next/image";
import { Loader2, Check, Package, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@/components/ui/data-table";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { StatusBadge } from "@/components/admin/ui/StatusBadge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { updateInventory } from "@/actions/inventory";

export interface InventoryItem {
  id: string;
  sku: string;
  productName: string;
  productImage: string;
  size: string;
  color: string;
  colorCode: string | null;
  price: string;
  stock: number;
  fulfillmentType?: string;
  deliveryProcess?: string | null;
}

interface InventoryTableProps {
  data: InventoryItem[];
}

export const InventoryTable: React.FC<InventoryTableProps> = ({ data }) => {
  const [editingStocks, setEditingStocks] = useState<Record<string, number>>({});
  const [savingStates, setSavingStates] = useState<
    Record<string, "idle" | "saving" | "saved">
  >({});
  const [, startTransition] = useTransition();

  const handleStockChange = (variantId: string, value: string) => {
    const numValue = parseInt(value, 10);
    if (!isNaN(numValue) && numValue >= 0) {
      setEditingStocks((prev) => ({ ...prev, [variantId]: numValue }));
    }
  };

  const handleStockUpdate = async (variantId: string, currentStock: number) => {
    const newStock = editingStocks[variantId];
    if (newStock === undefined || newStock === currentStock) {
      return;
    }

    setSavingStates((prev) => ({ ...prev, [variantId]: "saving" }));

    startTransition(async () => {
      const result = await updateInventory(variantId, newStock);
      if (result.success) {
        setSavingStates((prev) => ({ ...prev, [variantId]: "saved" }));
        toast.success("Stock updated successfully");
        setTimeout(() => {
          setSavingStates((prev) => ({ ...prev, [variantId]: "idle" }));
        }, 2000);
      } else {
        setSavingStates((prev) => ({ ...prev, [variantId]: "idle" }));
        toast.error(result.message);
        setEditingStocks((prev) => {
          const updated = { ...prev };
          delete updated[variantId];
          return updated;
        });
      }
    });
  };

  const getStockStatusCode = (stock: number) => {
    if (stock === 0) return "OUT_OF_STOCK";
    if (stock < 5) return "LOW_STOCK";
    return "IN_STOCK";
  };

  const columns = useMemo<ColumnDef<InventoryItem>[]>(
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
        accessorKey: "productName",
        header: "Product",
        cell: ({ row }) => (
          <div className="flex items-center gap-3 min-w-[200px]">
            {row.original.productImage ? (
              <div className="relative w-10 h-10 rounded-md overflow-hidden border border-border bg-muted shrink-0">
                <Image
                  src={row.original.productImage}
                  alt={row.original.productName}
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center text-muted-foreground shrink-0">
                <Package className="h-4 w-4" />
              </div>
            )}
            <span className="font-semibold text-foreground text-sm line-clamp-1">
              {row.original.productName}
            </span>
          </div>
        ),
      },
      {
        id: "variant",
        header: "Variant",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs border border-border bg-muted text-foreground font-mono">
              {row.original.size}
            </span>
            <div className="flex items-center gap-1.5">
              <div
                className="h-3 w-3 rounded-full border border-border shrink-0"
                style={{
                  backgroundColor: row.original.colorCode || row.original.color,
                }}
                title={row.original.color}
              />
              <span className="text-xs text-muted-foreground">
                {row.original.color}
              </span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "sku",
        header: "SKU",
        cell: ({ row }) => (
          <span className="text-xs font-mono text-muted-foreground num">
            {row.original.sku}
          </span>
        ),
      },
      {
        accessorKey: "price",
        header: () => <div className="text-right">Price</div>,
        cell: ({ row }) => (
          <div className="text-right num font-semibold text-sm text-foreground">
            {row.original.price}
          </div>
        ),
      },
      {
        accessorKey: "stock",
        header: () => <div className="text-center">Stock Level</div>,
        cell: ({ row }) => {
          const item = row.original;
          const currentStock = editingStocks[item.id] ?? item.stock;
          const savingState = savingStates[item.id] || "idle";

          return (
            <div className="flex items-center justify-center gap-2">
              <Input
                type="number"
                min="0"
                value={currentStock}
                onChange={(e) => handleStockChange(item.id, e.target.value)}
                onBlur={() => handleStockUpdate(item.id, item.stock)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleStockUpdate(item.id, item.stock);
                    e.currentTarget.blur();
                  }
                }}
                className="w-20 h-8 text-center border-border bg-background text-foreground num rounded-md text-sm"
                disabled={savingState === "saving"}
              />
              {savingState === "saving" && (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              )}
              {savingState === "saved" && (
                <Check className="h-4 w-4 text-emerald-600" />
              )}
            </div>
          );
        },
      },
      {
        id: "stockStatus",
        header: "Status",
        cell: ({ row }) => {
          const item = row.original;
          const currentStock = editingStocks[item.id] ?? item.stock;
          return <StatusBadge status={getStockStatusCode(currentStock)} />;
        },
        filterFn: (row, id, value) => {
          const stock = row.original.stock;
          const code = getStockStatusCode(stock);
          return value.includes(code);
        },
      },
      {
        accessorKey: "fulfillmentType",
        header: "Fulfillment",
        cell: ({ row }) => (
          <StatusBadge
            status={
              row.original.fulfillmentType === "Make to order"
                ? "MAKE_TO_ORDER"
                : "READY_TO_SHIP"
            }
          />
        ),
      },
    ],
    [editingStocks, savingStates]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Management"
        description={`Quick stock adjustments and fulfillment tracking (${data.length} variants)`}
      />

      <DataTable
        columns={columns}
        data={data}
        searchKey="productName"
        searchPlaceholder="Search products or SKUs..."
        exportFileName="inventory.csv"
        facetedFilters={[
          {
            columnId: "stockStatus",
            title: "Stock Status",
            options: [
              { label: "In Stock", value: "IN_STOCK" },
              { label: "Low Stock (<5)", value: "LOW_STOCK" },
              { label: "Out of Stock (0)", value: "OUT_OF_STOCK" },
            ],
          },
        ]}
        renderMobileCard={(item) => {
          const currentStock = editingStocks[item.id] ?? item.stock;
          const savingState = savingStates[item.id] || "idle";

          return (
            <div className="p-4 space-y-3">
              <div className="flex items-start gap-3">
                {item.productImage ? (
                  <div className="relative w-12 h-12 rounded-md overflow-hidden border border-border bg-muted shrink-0">
                    <Image
                      src={item.productImage}
                      alt={item.productName}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                ) : null}
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-semibold text-foreground text-sm truncate">
                    {item.productName}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                    <span>{item.size}</span>
                    <span>·</span>
                    <span>{item.color}</span>
                    <span>·</span>
                    <span>{item.sku}</span>
                  </div>
                </div>
                <StatusBadge status={getStockStatusCode(currentStock)} />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <span className="text-xs font-semibold num text-foreground">
                  {item.price}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Stock:</span>
                  <Input
                    type="number"
                    min="0"
                    value={currentStock}
                    onChange={(e) => handleStockChange(item.id, e.target.value)}
                    onBlur={() => handleStockUpdate(item.id, item.stock)}
                    className="w-20 h-7 text-center border-border bg-background text-foreground num rounded-md text-xs"
                    disabled={savingState === "saving"}
                  />
                  {savingState === "saving" && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                  )}
                  {savingState === "saved" && (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  )}
                </div>
              </div>
            </div>
          );
        }}
      />
    </div>
  );
};
