"use client";

import React from "react";
import { EmptyState } from "./EmptyState";

export interface ColumnDef<T> {
  header: string;
  accessorKey?: keyof T;
  render?: (row: T, index: number) => React.ReactNode;
  align?: "left" | "center" | "right";
  isNumeric?: boolean;
  className?: string;
  headerClassName?: string;
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  keyExtractor: (row: T, index: number) => string;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  emptyTitle = "No records found",
  emptyDescription = "There are no entries to display at this time.",
  emptyAction,
  onRowClick,
  className = "",
}: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className={`w-full overflow-hidden rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 ${className}`}>
        <div className="p-4 space-y-3">
          <div className="h-6 bg-stone-100 dark:bg-stone-800 rounded-md w-1/4 animate-pulse mb-4" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-stone-50 dark:bg-stone-800/60 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
        className={className}
      />
    );
  }

  return (
    <div className={`w-full overflow-hidden rounded-2xl border border-stone-200/90 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-xs ${className}`}>
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950/60">
              {columns.map((col, index) => {
                const alignClass =
                  col.align === "right" || col.isNumeric
                    ? "text-right"
                    : col.align === "center"
                    ? "text-center"
                    : "text-left";
                return (
                  <th
                    key={index}
                    scope="col"
                    className={`px-4 py-3.5 text-[11px] font-semibold text-stone-600 dark:text-stone-300 uppercase tracking-wider whitespace-nowrap ${alignClass} ${
                      col.headerClassName || ""
                    }`}
                  >
                    {col.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
            {data.map((row, rowIndex) => {
              const rowKey = keyExtractor(row, rowIndex);
              const isClickable = Boolean(onRowClick);
              return (
                <tr
                  key={rowKey}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`transition-colors ${
                    isClickable
                      ? "cursor-pointer hover:bg-stone-50 dark:hover:bg-stone-800/50"
                      : "hover:bg-stone-50/50 dark:hover:bg-stone-800/30"
                  }`}
                >
                  {columns.map((col, colIndex) => {
                    const alignClass =
                      col.align === "right" || col.isNumeric
                        ? "text-right"
                        : col.align === "center"
                        ? "text-center"
                        : "text-left";
                    const numClass = col.isNumeric ? "tabular-nums font-mono font-medium" : "";

                    let content: React.ReactNode = null;
                    if (col.render) {
                      content = col.render(row, rowIndex);
                    } else if (col.accessorKey) {
                      content = String((row as any)[col.accessorKey] ?? "");
                    }

                    return (
                      <td
                        key={colIndex}
                        className={`px-4 py-3.5 text-stone-800 dark:text-stone-200 whitespace-nowrap ${alignClass} ${numClass} ${
                          col.className || ""
                        }`}
                      >
                        {content}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
