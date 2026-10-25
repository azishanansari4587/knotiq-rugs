"use client";

import * as React from "react";
import { useState, useMemo, useEffect, useTransition } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  Row,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
  SlidersHorizontal,
  Download,
  Check,
  X,
  RotateCcw,
  AlertTriangle,
  RefreshCw,
  MoreHorizontal,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Columns,
  LayoutGrid,
  List,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface FacetedFilterOption {
  label: string;
  value: string;
  count?: number;
  icon?: React.ComponentType<{ className?: string }>;
}

export interface FacetedFilter {
  columnId: string;
  title: string;
  options: FacetedFilterOption[];
}

export interface BulkAction<TData> {
  label: string;
  icon?: React.ComponentType<{ className?: string }> | React.ReactNode;
  variant?: "default" | "destructive" | "outline" | "secondary";
  requireConfirm?: boolean;
  requiresConfirmation?: boolean;
  confirmTitle?: string;
  confirmDescription?: string;
  onClick: (selectedRows: TData[]) => void | Promise<void>;
}

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchKey?: string;
  searchPlaceholder?: string;
  showSearch?: boolean;
  facetedFilters?: FacetedFilter[];
  bulkActions?: BulkAction<TData>[];
  isLoading?: boolean;
  error?: Error | string | null;
  onRetry?: () => void;
  syncUrlState?: boolean;
  exportFileName?: string;
  renderMobileCard?: (row: TData, isSelected: boolean, onToggleSelect: () => void) => React.ReactNode;
  defaultPageSize?: number;
  totalCount?: number;
  emptyStateTitle?: string;
  emptyStateDescription?: string;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchKey,
  searchPlaceholder,
  showSearch = true,
  facetedFilters = [],
  bulkActions = [],
  isLoading = false,
  error = null,
  onRetry,
  syncUrlState = false,
  exportFileName = "export",
  renderMobileCard,
  defaultPageSize = 25,
  totalCount,
  emptyStateTitle,
  emptyStateDescription,
}: DataTableProps<TData, TValue>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  // Internal Table State
  const [rowSelection, setRowSelection] = useState({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [activeConfirmAction, setActiveConfirmAction] = useState<BulkAction<TData> | null>(null);

  // Load density preference from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("knotiq_admin_table_density");
      if (saved === "compact" || saved === "comfortable") {
        setDensity(saved);
      }
    } catch {
      // Storage unavailable
    }
  }, []);

  const changeDensity = (newDensity: "comfortable" | "compact") => {
    setDensity(newDensity);
    try {
      localStorage.setItem("knotiq_admin_table_density", newDensity);
    } catch {
      // Storage unavailable
    }
  };

  // Sync state with URL params if syncUrlState is enabled
  useEffect(() => {
    if (!syncUrlState) return;

    const q = searchParams.get("q");
    if (q) {
      if (searchKey) {
        setColumnFilters((prev) => [
          ...prev.filter((f) => f.id !== searchKey),
          { id: searchKey, value: q },
        ]);
      } else {
        setGlobalFilter(q);
      }
    }

    const sortParam = searchParams.get("sort");
    if (sortParam) {
      const [id, desc] = sortParam.split(":");
      setSorting([{ id, desc: desc === "desc" }]);
    }
  }, [searchParams, syncUrlState, searchKey]);

  // Update URL params
  const updateUrlParam = (key: string, value: string | null) => {
    if (!syncUrlState) return;
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  };

  const handleSearchChange = (val: string) => {
    if (searchKey) {
      table.getColumn(searchKey)?.setFilterValue(val);
    } else {
      setGlobalFilter(val);
    }
    updateUrlParam("q", val || null);
  };

  const searchValue = searchKey
    ? ((columnFilters.find((f) => f.id === searchKey)?.value as string) ?? "")
    : globalFilter;

  // Enhance columns with selection column if bulk actions provided
  const tableColumns = useMemo(() => {
    if (bulkActions.length === 0) return columns;

    const selectColumn: ColumnDef<TData, any> = {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all rows on this page"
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
      size: 40,
    };

    return [selectColumn, ...columns];
  }, [columns, bulkActions]);

  const table = useReactTable({
    data,
    columns: tableColumns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: defaultPageSize,
      },
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const selectedRows = table.getFilteredSelectedRowModel().rows.map((r) => r.original);
  const isFiltered = columnFilters.length > 0 || !!globalFilter;

  const handleResetFilters = () => {
    setColumnFilters([]);
    setGlobalFilter("");
    if (searchKey) {
      table.getColumn(searchKey)?.setFilterValue("");
    }
    updateUrlParam("q", null);
  };

  // CSV Export utility
  const exportToCsv = () => {
    const rows = table.getFilteredRowModel().rows;
    if (rows.length === 0) return;

    // Get visible column headers
    const headers = table
      .getVisibleLeafColumns()
      .filter((col) => col.id !== "select" && col.id !== "actions")
      .map((col) => {
        const header = col.columnDef.header;
        return typeof header === "string" ? header : col.id;
      });

    // Extract cell values
    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        table
          .getVisibleLeafColumns()
          .filter((col) => col.id !== "select" && col.id !== "actions")
          .map((col) => {
            const val = row.getValue(col.id);
            if (val === null || val === undefined) return '""';
            const strVal = String(val).replace(/"/g, '""');
            return `"${strVal}"`;
          })
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${exportFileName}-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* --- ERROR BANNER --- */}
      {error && (
        <div
          role="alert"
          className="flex items-center justify-between p-4 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
            <p className="text-sm font-medium">
              {typeof error === "string" ? error : error.message || "Failed to load data."}
            </p>
          </div>
          {onRetry && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="gap-1.5 border-rose-300 hover:bg-rose-100 dark:border-rose-800 text-xs"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </Button>
          )}
        </div>
      )}

      {/* --- TOOLBAR --- */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Search & Filter Chips */}
        <div className="flex flex-1 flex-wrap items-center gap-2">
          {showSearch && (
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder={searchPlaceholder || "Search table..."}
                value={searchValue}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-9 h-9 text-xs bg-card border-border rounded-md w-full"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Faceted Filters Drawer Trigger */}
          {facetedFilters.length > 0 && (
            <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5 text-xs border-border bg-card hover:bg-muted"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>Filters</span>
                  {columnFilters.length > 0 && (
                    <span className="ml-1 rounded-full bg-primary/10 px-1.5 py-0.2 text-[10px] font-semibold text-primary">
                      {columnFilters.length}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-card border-border w-80 sm:w-96">
                <SheetHeader>
                  <SheetTitle className="text-foreground">Filter Table Data</SheetTitle>
                  <SheetDescription className="text-muted-foreground text-xs">
                    Narrow down list rows by active properties.
                  </SheetDescription>
                </SheetHeader>
                <div className="py-6 space-y-5">
                  {facetedFilters.map((filter) => {
                    const column = table.getColumn(filter.columnId);
                    const selectedValue = (column?.getFilterValue() as string) || "all";

                    return (
                      <div key={filter.columnId} className="space-y-2">
                        <label className="text-xs font-semibold text-foreground">
                          {filter.title}
                        </label>
                        <Select
                          value={selectedValue}
                          onValueChange={(val) => {
                            if (val === "all") {
                              column?.setFilterValue(undefined);
                            } else {
                              column?.setFilterValue(val);
                            }
                          }}
                        >
                          <SelectTrigger className="h-9 text-xs border-border bg-background">
                            <SelectValue placeholder={`Select ${filter.title}`} />
                          </SelectTrigger>
                          <SelectContent className="bg-card border-border">
                            <SelectItem value="all">All {filter.title}</SelectItem>
                            {filter.options.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label} {opt.count !== undefined ? `(${opt.count})` : ""}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    );
                  })}
                </div>
                <SheetFooter className="gap-2 sm:gap-0">
                  <Button
                    variant="outline"
                    onClick={handleResetFilters}
                    className="w-full text-xs border-border"
                  >
                    Reset all
                  </Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          )}

          {/* Reset Filters Chip */}
          {isFiltered && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-9 px-2.5 text-xs text-muted-foreground hover:text-foreground gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>
          )}
        </div>

        {/* Right: Actions (Density, Columns, Export) */}
        <div className="flex items-center gap-2">
          {/* Density Toggle */}
          <div className="hidden sm:inline-flex items-center p-0.5 rounded-md border border-border bg-card text-xs">
            <button
              type="button"
              onClick={() => changeDensity("comfortable")}
              title="Comfortable row height (48px)"
              className={cn(
                "p-1.5 rounded-xs transition-colors",
                density === "comfortable"
                  ? "bg-muted text-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => changeDensity("compact")}
              title="Compact row height (36px)"
              className={cn(
                "p-1.5 rounded-xs transition-colors",
                density === "compact"
                  ? "bg-muted text-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Column Visibility Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-9 gap-1.5 text-xs border-border bg-card hover:bg-muted"
                aria-label="Toggle visible columns"
              >
                <Columns className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="hidden sm:inline">Columns</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-card border-border">
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                Toggle Columns
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-border" />
              {table
                .getAllColumns()
                .filter((column) => typeof column.accessorFn !== "undefined" && column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize text-xs cursor-pointer"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) => column.toggleVisibility(!!value)}
                    >
                      {column.id.replace(/([A-Z])/g, " $1")}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Export CSV */}
          <Button
            variant="outline"
            size="sm"
            onClick={exportToCsv}
            className="h-9 gap-1.5 text-xs border-border bg-card hover:bg-muted"
            title="Export filtered records to CSV"
          >
            <Download className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="hidden sm:inline">Export CSV</span>
          </Button>
        </div>
      </div>

      {/* --- BULK ACTIONS FLOATING/INLINE BAR --- */}
      {selectedRows.length > 0 && bulkActions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border border-primary/20 bg-primary/5 animate-in fade-in-50 duration-150">
          <div className="flex items-center gap-2 text-xs font-medium text-foreground">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground num">
              {selectedRows.length}
            </span>
            <span>row{selectedRows.length > 1 ? "s" : ""} selected</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {bulkActions.map((action, idx) => {
              return (
                <Button
                  key={idx}
                  size="sm"
                  variant={action.variant || "outline"}
                  onClick={() => {
                    if (action.requireConfirm || action.requiresConfirmation) {
                      setActiveConfirmAction(action);
                    } else {
                      action.onClick(selectedRows);
                    }
                  }}
                  className="h-8 gap-1.5 text-xs"
                >
                  {action.icon &&
                    (typeof action.icon === "function" ? (
                      <action.icon className="h-3.5 w-3.5" />
                    ) : (
                      action.icon
                    ))}
                  <span>{action.label}</span>
                </Button>
              );
            })}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => table.toggleAllRowsSelected(false)}
              className="h-8 text-xs text-muted-foreground hover:text-foreground"
            >
              Deselect all
            </Button>
          </div>
        </div>
      )}

      {/* --- BULK ACTION CONFIRMATION MODAL --- */}
      {activeConfirmAction && (
        <AlertDialog open={!!activeConfirmAction} onOpenChange={(open) => !open && setActiveConfirmAction(null)}>
          <AlertDialogContent className="bg-card border-border text-foreground">
            <AlertDialogHeader>
              <AlertDialogTitle>
                {activeConfirmAction.confirmTitle || `Confirm Action on ${selectedRows.length} items`}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground text-sm">
                {activeConfirmAction.confirmDescription ||
                  `Are you sure you want to perform "${activeConfirmAction.label}" on ${selectedRows.length} selected row(s)?`}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  activeConfirmAction.onClick(selectedRows);
                  setActiveConfirmAction(null);
                  table.toggleAllRowsSelected(false);
                }}
                className={
                  activeConfirmAction.variant === "destructive"
                    ? "bg-rose-600 hover:bg-rose-700 text-white"
                    : "bg-primary text-primary-foreground"
                }
              >
                Proceed
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {/* --- DESKTOP TABLE VIEW (Visible >= 768px, or always if no renderMobileCard) --- */}
      <div
        className={cn(
          "rounded-lg border border-border bg-card overflow-hidden shadow-2xs",
          renderMobileCard ? "hidden md:block" : "block"
        )}
      >
        <div className="overflow-x-auto max-h-[700px] overflow-y-auto custom-scrollbar">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-muted/95 backdrop-blur-md border-b border-border">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="border-border hover:bg-transparent">
                  {headerGroup.headers.map((header) => {
                    const isSorted = header.column.getIsSorted();
                    const canSort = header.column.getCanSort();

                    return (
                      <TableHead
                        key={header.id}
                        style={{ width: header.getSize() !== 150 ? header.getSize() : undefined }}
                        className="text-xs font-semibold text-muted-foreground uppercase tracking-wider py-3 px-4 whitespace-nowrap"
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="flex items-center gap-1.5 hover:text-foreground transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                          >
                            <span>
                              {flexRender(header.column.columnDef.header, header.getContext())}
                            </span>
                            <span className="text-muted-foreground/60 group-hover:text-foreground">
                              {isSorted === "desc" ? (
                                <ArrowDown className="h-3 w-3 text-primary" />
                              ) : isSorted === "asc" ? (
                                <ArrowUp className="h-3 w-3 text-primary" />
                              ) : (
                                <ArrowUpDown className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                              )}
                            </span>
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody>
              {isLoading ? (
                // SKELETON ROWS
                [...Array(table.getState().pagination.pageSize || 10)].map((_, i) => (
                  <TableRow key={i} className="border-border/60">
                    {tableColumns.map((col, idx) => (
                      <TableCell key={idx} className="p-4">
                        <Skeleton className="h-5 w-full max-w-[140px] bg-muted" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : table.getRowModel().rows.length > 0 ? (
                // DATA ROWS
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className={cn(
                      "border-border/60 transition-colors hover:bg-muted/40",
                      row.getIsSelected() && "bg-primary/5 hover:bg-primary/10"
                    )}
                  >
                    {row.getVisibleCells().map((cell) => {
                      return (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            "text-sm text-foreground",
                            density === "comfortable" ? "py-3.5 px-4" : "py-2 px-3"
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              ) : (
                // EMPTY STATE
                <TableRow>
                  <TableCell
                    colSpan={tableColumns.length}
                    className="h-48 text-center"
                  >
                    <div className="flex flex-col items-center justify-center p-6 text-center">
                      <div className="p-3 rounded-full bg-muted/60 mb-2.5">
                        <Search className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-semibold text-foreground">
                        {isFiltered
                          ? emptyStateTitle || "No matching results found"
                          : emptyStateTitle || "No records recorded yet"}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                        {isFiltered
                          ? "Try adjusting your search terms or clearing active filters to see available records."
                          : emptyStateDescription || "Records will appear here as activity occurs."}
                      </p>
                      {isFiltered && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleResetFilters}
                          className="mt-4 gap-1.5 text-xs border-border"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Clear all filters</span>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* --- MOBILE CARD VIEW (Visible < 768px when renderMobileCard provided) --- */}
      {renderMobileCard && (
        <div className="block md:hidden space-y-3">
          {isLoading ? (
            [...Array(5)].map((_, i) => (
              <div key={i} className="p-4 rounded-lg border border-border bg-card space-y-3">
                <Skeleton className="h-5 w-40 bg-muted" />
                <Skeleton className="h-4 w-60 bg-muted/60" />
                <Skeleton className="h-6 w-20 rounded-full bg-muted/80" />
              </div>
            ))
          ) : table.getRowModel().rows.length > 0 ? (
            table.getRowModel().rows.map((row) => (
              <div key={row.id}>
                {renderMobileCard(
                  row.original,
                  row.getIsSelected(),
                  () => row.toggleSelected()
                )}
              </div>
            ))
          ) : (
            <div className="p-8 rounded-lg border border-border bg-card text-center">
              <p className="text-sm font-semibold text-foreground">
                {isFiltered ? "No matching results" : "No records yet"}
              </p>
              {isFiltered && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResetFilters}
                  className="mt-3 text-xs"
                >
                  Clear filters
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* --- PAGINATION FOOTER --- */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2 text-xs text-muted-foreground">
        {/* Count summary */}
        <div className="flex items-center gap-2 text-center sm:text-left">
          <span>
            Showing{" "}
            <span className="font-semibold text-foreground num">
              {table.getFilteredRowModel().rows.length > 0
                ? table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1
                : 0}
            </span>{" "}
            to{" "}
            <span className="font-semibold text-foreground num">
              {Math.min(
                (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                table.getFilteredRowModel().rows.length
              )}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground num">
              {totalCount !== undefined ? totalCount : table.getFilteredRowModel().rows.length}
            </span>{" "}
            records
          </span>
        </div>

        {/* Page size & Navigation controls */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            <span>Rows per page</span>
            <Select
              value={String(table.getState().pagination.pageSize)}
              onValueChange={(val) => {
                table.setPageSize(Number(val));
              }}
            >
              <SelectTrigger className="h-8 w-18 text-xs border-border bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
              className="h-8 w-8 border-border bg-card"
              title="First page"
            >
              <ChevronsLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="h-8 w-8 border-border bg-card"
              title="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>

            <span className="px-2 font-medium text-foreground">
              Page{" "}
              <span className="font-semibold num">
                {table.getState().pagination.pageIndex + 1}
              </span>{" "}
              of{" "}
              <span className="font-semibold num">
                {Math.max(1, table.getPageCount())}
              </span>
            </span>

            <Button
              variant="outline"
              size="icon"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="h-8 w-8 border-border bg-card"
              title="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
              className="h-8 w-8 border-border bg-card"
              title="Last page"
            >
              <ChevronsRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper component for Kebab Row Actions Menu
export interface DataTableRowActionItem {
  label: string;
  icon?: React.ComponentType<{ className?: string }> | React.ReactNode;
  variant?: "default" | "destructive";
  onClick?: () => void;
  href?: string;
}

export function DataTableRowActions({
  actions,
  ariaLabel = "Row actions",
}: {
  actions: DataTableRowActionItem[];
  ariaLabel?: string;
}) {
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={ariaLabel}
          className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 bg-card border-border">
        {actions.map((act, i) => {
          return (
            <DropdownMenuItem
              key={i}
              onClick={() => {
                if (act.href) {
                  router.push(act.href);
                } else if (act.onClick) {
                  act.onClick();
                }
              }}
              className={cn(
                "text-xs py-2 cursor-pointer gap-2",
                act.variant === "destructive" && "text-rose-600 focus:text-rose-700"
              )}
            >
              {act.icon &&
                (typeof act.icon === "function" ? (
                  <act.icon className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <span className="shrink-0">{act.icon}</span>
                ))}
              <span>{act.label}</span>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
