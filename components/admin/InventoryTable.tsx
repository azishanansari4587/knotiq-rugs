"use client";

import { useState, useTransition } from "react";
import { Search, Loader2, Check, AlertCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

import { updateInventory } from "@/actions/inventory";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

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

type FilterType = "all" | "low" | "out";

export const InventoryTable: React.FC<InventoryTableProps> = ({ data }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [filter, setFilter] = useState<FilterType>("all");
    const [editingStocks, setEditingStocks] = useState<Record<string, number>>({});
    const [savingStates, setSavingStates] = useState<Record<string, "idle" | "saving" | "saved">>({});
    const [isPending, startTransition] = useTransition();
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // Filter logic
    const filteredData = data.filter((item) => {
        // Search filter
        const matchesSearch =
            item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.sku.toLowerCase().includes(searchQuery.toLowerCase());

        // Stock filter
        let matchesFilter = true;
        if (filter === "low") {
            matchesFilter = item.stock > 0 && item.stock < 5;
        } else if (filter === "out") {
            matchesFilter = item.stock === 0;
        }

        return matchesSearch && matchesFilter;
    });

    // Pagination calculations
    const totalPages = Math.ceil(filteredData.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedData = filteredData.slice(startIndex, startIndex + pageSize);

    // Reset to page 1 on search/filter change
    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handleFilterChange = (value: string) => {
        setFilter(value as FilterType);
        setCurrentPage(1);
    };

    // Get stock status
    const getStockStatus = (stock: number) => {
        if (stock === 0) {
            return { label: "Out of Stock", variant: "destructive" as const, color: "text-red-600" };
        } else if (stock < 5) {
            return { label: "Low Stock", variant: "secondary" as const, color: "text-yellow-600" };
        } else {
            return { label: "In Stock", variant: "outline" as const, color: "text-emerald-600" };
        }
    };

    // Handle stock input change
    const handleStockChange = (variantId: string, value: string) => {
        const numValue = parseInt(value, 10);
        if (!isNaN(numValue) && numValue >= 0) {
            setEditingStocks((prev) => ({ ...prev, [variantId]: numValue }));
        }
    };

    // Handle stock update
    const handleStockUpdate = async (variantId: string, currentStock: number) => {
        const newStock = editingStocks[variantId];

        // If no change, skip
        if (newStock === undefined || newStock === currentStock) {
            return;
        }

        setSavingStates((prev) => ({ ...prev, [variantId]: "saving" }));

        startTransition(async () => {
            const result = await updateInventory(variantId, newStock);

            if (result.success) {
                setSavingStates((prev) => ({ ...prev, [variantId]: "saved" }));
                toast.success("Stock updated successfully");

                // Clear the saved state after 2 seconds
                setTimeout(() => {
                    setSavingStates((prev) => ({ ...prev, [variantId]: "idle" }));
                }, 2000);
            } else {
                setSavingStates((prev) => ({ ...prev, [variantId]: "idle" }));
                toast.error(result.message);
                // Reset to original value
                setEditingStocks((prev) => {
                    const updated = { ...prev };
                    delete updated[variantId];
                    return updated;
                });
            }
        });
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-serif font-medium text-stone-900">Inventory Management</h2>
                    <p className="text-stone-500 mt-1">Quick stock level updates across all variants.</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone-400" />
                    <Input
                        placeholder="Search by product name or SKU..."
                        value={searchQuery}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        className="pl-10 bg-white border-stone-200 focus:border-stone-400"
                    />
                </div>
                <Select value={filter} onValueChange={handleFilterChange}>
                    <SelectTrigger className="w-full sm:w-48 bg-white border-stone-200">
                        <SelectValue placeholder="Filter by stock" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Items</SelectItem>
                        <SelectItem value="low">Low Stock Only</SelectItem>
                        <SelectItem value="out">Out of Stock Only</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Table */}
            <div className="rounded-md border border-stone-200 bg-white overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-stone-50">
                        <TableRow>
                            <TableHead className="text-stone-500 font-medium">Product</TableHead>
                            <TableHead className="text-stone-500 font-medium">Variant</TableHead>
                            <TableHead className="text-stone-500 font-medium">SKU</TableHead>
                            <TableHead className="text-stone-500 font-medium">Price</TableHead>
                            <TableHead className="text-stone-500 font-medium">Stock Level</TableHead>
                            <TableHead className="text-stone-500 font-medium">When to Make</TableHead>
                            <TableHead className="text-stone-500 font-medium">Delivery Process</TableHead>
                            <TableHead className="text-stone-500 font-medium">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {paginatedData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="h-24 text-center text-stone-500">
                                    No results found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedData.map((item) => {
                                const status = getStockStatus(item.stock);
                                const currentStock = editingStocks[item.id] ?? item.stock;
                                const savingState = savingStates[item.id] || "idle";

                                return (
                                    <TableRow key={item.id} className="hover:bg-stone-50/50 transition-colors">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                {item.productImage && (
                                                    <img
                                                        src={item.productImage}
                                                        alt={item.productName}
                                                        className="w-10 h-10 rounded-md object-cover border border-stone-100"
                                                    />
                                                )}
                                                <span className="font-medium text-stone-900">{item.productName}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline" className="text-xs font-normal border-stone-300">
                                                    {item.size}
                                                </Badge>
                                                <div className="flex items-center gap-1.5">
                                                    <div
                                                        className="h-3 w-3 rounded-full border shadow-sm"
                                                        style={{ backgroundColor: item.colorCode || item.color }}
                                                        title={item.color}
                                                    />
                                                    <span className="text-xs text-stone-500">{item.color}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs text-stone-500 font-mono">{item.sku}</TableCell>
                                        <TableCell className="font-medium text-stone-900">{item.price}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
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
                                                    className="w-20 h-8 text-center border-stone-200 focus:border-stone-400"
                                                    disabled={savingState === "saving"}
                                                />
                                                {savingState === "saving" && (
                                                    <Loader2 className="h-4 w-4 animate-spin text-stone-400" />
                                                )}
                                                {savingState === "saved" && (
                                                    <Check className="h-4 w-4 text-emerald-600" />
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={`text-xs font-medium ${
                                                    item.fulfillmentType === "Make to order"
                                                        ? "border-amber-400 bg-amber-50 text-amber-800"
                                                        : "border-emerald-300 bg-emerald-50 text-emerald-800"
                                                }`}
                                            >
                                                {item.fulfillmentType || "Ready to ship"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-xs text-stone-600 max-w-[160px] truncate">
                                            {item.deliveryProcess || "Standard Shipping"}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={status.variant} className={`text-xs font-normal ${status.color}`}>
                                                {status.label}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
                <div className="text-sm text-stone-500">
                    Showing {filteredData.length > 0 ? startIndex + 1 : 0} to{" "}
                    {Math.min(startIndex + pageSize, filteredData.length)} of{" "}
                    {filteredData.length} variants
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto mt-4 sm:mt-0">
                    <div className="flex flex-wrap justify-center items-center gap-2">
                        <span className="text-sm text-stone-500 whitespace-nowrap">Rows per page</span>
                        <Select
                            value={String(pageSize)}
                            onValueChange={(value) => {
                                setPageSize(Number(value));
                                setCurrentPage(1);
                            }}
                        >
                            <SelectTrigger className="w-[70px] h-8 text-sm">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="10">10</SelectItem>
                                <SelectItem value="20">20</SelectItem>
                                <SelectItem value="50">50</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-wrap justify-center items-center gap-2 mt-2 sm:mt-0">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="h-8 px-3 text-stone-600 border-stone-200 hover:bg-stone-50"
                        >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            <span className="hidden sm:inline">Previous</span>
                        </Button>
                        <div className="text-sm text-stone-600 font-medium min-w-[80px] text-center">
                            Page {currentPage} of {totalPages || 1}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            disabled={currentPage >= totalPages}
                            className="h-8 px-3 text-stone-600 border-stone-200 hover:bg-stone-50"
                        >
                            <span className="hidden sm:inline">Next</span>
                            <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};
