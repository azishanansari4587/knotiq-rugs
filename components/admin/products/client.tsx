"use client";

import React, { useState, useMemo, useEffect } from "react";
import { FileUp, Plus, Search, X, RotateCcw, SlidersHorizontal, Folder, Layers, DollarSign, ListFilter, ArrowDownUp, LayoutGrid, List } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTable } from "@/components/ui/data-table";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { ProductColumn, columns } from "./columns";
import ReorderProducts from "./reorder-products";
import { ProductGrid, ProductList } from "./product-views";

type ViewMode = "grid" | "list" | "table" | "reorder";
const VIEW_KEY = "admin-products-view";

interface ProductClientProps {
    data: ProductColumn[];
}

export const ProductClient: React.FC<ProductClientProps> = ({ data }) => {
    const router = useRouter();
    const [viewMode, setViewMode] = useState<ViewMode>("grid");

    // Remember the last view (per browser)
    useEffect(() => {
        try {
            const saved = localStorage.getItem(VIEW_KEY);
            if (saved === "grid" || saved === "list" || saved === "table" || saved === "reorder") setViewMode(saved);
        } catch {}
    }, []);
    const changeView = (v: ViewMode) => {
        setViewMode(v);
        try {
            localStorage.setItem(VIEW_KEY, v);
        } catch {}
    };

    // Filter States
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [selectedCollection, setSelectedCollection] = useState("all");
    const [selectedPrice, setSelectedPrice] = useState("all");
    const [selectedStatus, setSelectedStatus] = useState("all");

    // Extract unique categories & collections
    const categories = useMemo(() => {
        const set = new Set<string>();
        data.forEach((item) => {
            if (item.category && item.category.trim()) {
                set.add(item.category.trim());
            }
        });
        return Array.from(set).sort();
    }, [data]);

    const collections = useMemo(() => {
        const set = new Set<string>();
        data.forEach((item) => {
            if (item.collection && item.collection !== "None" && item.collection.trim()) {
                set.add(item.collection.trim());
            }
        });
        return Array.from(set).sort();
    }, [data]);

    // Check if any filter is active
    const isFiltered =
        searchQuery.trim() !== "" ||
        selectedCategory !== "all" ||
        selectedCollection !== "all" ||
        selectedPrice !== "all" ||
        selectedStatus !== "all";

    const resetFilters = () => {
        setSearchQuery("");
        setSelectedCategory("all");
        setSelectedCollection("all");
        setSelectedPrice("all");
        setSelectedStatus("all");
    };

    // Filter & sort data
    const filteredData = useMemo(() => {
        let result = [...data];

        // 1. Search Query
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            result = result.filter((item) => item.name.toLowerCase().includes(query));
        }

        // 2. Category Filter
        if (selectedCategory !== "all") {
            result = result.filter((item) => item.category === selectedCategory);
        }

        // 3. Collection Filter
        if (selectedCollection !== "all") {
            result = result.filter((item) => item.collection === selectedCollection);
        }

        // 4. Status Filter
        if (selectedStatus === "active") {
            result = result.filter((item) => !item.isArchived);
        } else if (selectedStatus === "archived") {
            result = result.filter((item) => item.isArchived);
        } else if (selectedStatus === "featured") {
            result = result.filter((item) => item.isFeatured);
        } else if (selectedStatus === "newArrival") {
            result = result.filter((item) => item.isNewArrival);
        }

        // 5. Price Filter & Sorting
        if (selectedPrice === "0-500") {
            result = result.filter((item) => (item.priceValue ?? 0) <= 500);
        } else if (selectedPrice === "500-1500") {
            result = result.filter((item) => (item.priceValue ?? 0) >= 500 && (item.priceValue ?? 0) <= 1500);
        } else if (selectedPrice === "1500-3000") {
            result = result.filter((item) => (item.priceValue ?? 0) >= 1500 && (item.priceValue ?? 0) <= 3000);
        } else if (selectedPrice === "3000+") {
            result = result.filter((item) => (item.priceValue ?? 0) > 3000);
        } else if (selectedPrice === "asc") {
            result.sort((a, b) => (a.priceValue ?? 0) - (b.priceValue ?? 0));
        } else if (selectedPrice === "desc") {
            result.sort((a, b) => (b.priceValue ?? 0) - (a.priceValue ?? 0));
        }

        return result;
    }, [data, searchQuery, selectedCategory, selectedCollection, selectedStatus, selectedPrice]);

    return (
        <div className="space-y-5">
            {/* Header with Title and Action Buttons */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-stone-900">Products ({data.length})</h1>
                    <p className="text-sm text-stone-500">
                        Manage products, filters, and custom storefront positioning
                    </p>
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                    {/* View Switcher Toggle */}
                    <div className="inline-flex items-center p-1 bg-stone-100 rounded-lg border border-stone-200 text-xs font-medium">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-pressed={viewMode === "grid"}
                            onClick={() => changeView("grid")}
                            className={`h-7 inline-flex items-center gap-1.5 px-3 py-1 rounded-md transition-all ${
                                viewMode === "grid"
                                    ? "bg-white text-stone-900 shadow-2xs font-semibold"
                                    : "text-stone-600 hover:text-stone-900"
                            }`}
                        >
                            <LayoutGrid className="w-3.5 h-3.5" />
                            <span>Grid</span>
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-pressed={viewMode === "list"}
                            onClick={() => changeView("list")}
                            className={`h-7 inline-flex items-center gap-1.5 px-3 py-1 rounded-md transition-all ${
                                viewMode === "list"
                                    ? "bg-white text-stone-900 shadow-2xs font-semibold"
                                    : "text-stone-600 hover:text-stone-900"
                            }`}
                        >
                            <List className="w-3.5 h-3.5" />
                            <span>List</span>
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => changeView("table")}
                            className={`h-7 inline-flex items-center gap-1.5 px-3 py-1 rounded-md transition-all ${
                                viewMode === "table"
                                    ? "bg-white text-stone-900 shadow-2xs font-semibold"
                                    : "text-stone-600 hover:text-stone-900"
                            }`}
                        >
                            <ListFilter className="w-3.5 h-3.5" />
                            <span>Table View</span>
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => changeView("reorder")}
                            className={`h-7 inline-flex items-center gap-1.5 px-3 py-1 rounded-md transition-all ${
                                viewMode === "reorder"
                                    ? "bg-white text-stone-900 shadow-2xs font-semibold"
                                    : "text-stone-600 hover:text-stone-900"
                            }`}
                        >
                            <ArrowDownUp className="w-3.5 h-3.5 text-amber-600" />
                            <span>Drag & Drop Reorder</span>
                        </Button>
                    </div>

                    {/* Bulk Import */}
                    <Link
                        href="/admin/products/bulk"
                        className="flex items-center gap-2 px-3.5 py-2 bg-white border border-stone-200 text-stone-600 text-xs font-medium rounded-lg hover:bg-stone-50 hover:text-stone-900 transition-colors shadow-xs"
                    >
                        <FileUp className="w-3.5 h-3.5" />
                        <span>Bulk Import</span>
                    </Link>

                    {/* Add New Product */}
                    <Link
                        href="/admin/products/new"
                        className="flex items-center gap-2 px-3.5 py-2 bg-stone-900 text-white text-xs font-medium rounded-lg hover:bg-stone-800 transition-all shadow-md active:scale-95"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Product</span>
                    </Link>
                </div>
            </div>

            <Separator />

            {viewMode === "reorder" ? (
                <ReorderProducts initialItems={data} />
            ) : (
                <>
                    {/* 🔥 FILTER TOOLBAR */}
                    <div className="bg-stone-50/80 border border-stone-200 rounded-xl p-4 shadow-xs space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-600">
                                <SlidersHorizontal className="w-3.5 h-3.5 text-stone-800" />
                                <span>Filter & Sort Products</span>
                            </div>
                            {isFiltered && (
                                <Button
                                    type="button"
                                    variant="link"
                                    size="sm"
                                    onClick={resetFilters}
                                    className="h-auto p-0 inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700 hover:underline transition-colors"
                                >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    <span>Reset Filters</span>
                                </Button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                            {/* 1. Search by Name */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                                <Input
                                    placeholder="Search by name..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9 pr-8 bg-white h-9 text-sm border-stone-200 rounded-lg focus-visible:ring-stone-400"
                                />
                                {searchQuery && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-stone-400 hover:text-stone-700 hover:bg-transparent"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </Button>
                                )}
                            </div>

                            {/* 2. Category Filter */}
                            <div>
                                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                    <SelectTrigger className="bg-white h-9 text-sm border-stone-200 rounded-lg">
                                        <div className="flex items-center gap-2 truncate">
                                            <Folder className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                            <SelectValue placeholder="All Categories" />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Categories</SelectItem>
                                        {categories.map((cat) => (
                                            <SelectItem key={cat} value={cat}>
                                                {cat}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* 3. Collection Filter */}
                            <div>
                                <Select value={selectedCollection} onValueChange={setSelectedCollection}>
                                    <SelectTrigger className="bg-white h-9 text-sm border-stone-200 rounded-lg">
                                        <div className="flex items-center gap-2 truncate">
                                            <Layers className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                            <SelectValue placeholder="All Collections" />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Collections</SelectItem>
                                        {collections.map((col) => (
                                            <SelectItem key={col} value={col}>
                                                {col}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* 4. Price Filter / Sort */}
                            <div>
                                <Select value={selectedPrice} onValueChange={setSelectedPrice}>
                                    <SelectTrigger className="bg-white h-9 text-sm border-stone-200 rounded-lg">
                                        <div className="flex items-center gap-2 truncate">
                                            <DollarSign className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                            <SelectValue placeholder="All Prices" />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Prices</SelectItem>
                                        <SelectItem value="asc">Price: Low to High</SelectItem>
                                        <SelectItem value="desc">Price: High to Low</SelectItem>
                                        <SelectItem value="0-500">Under $500</SelectItem>
                                        <SelectItem value="500-1500">$500 – $1,500</SelectItem>
                                        <SelectItem value="1500-3000">$1,500 – $3,000</SelectItem>
                                        <SelectItem value="3000+">$3,000 & Above</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* 5. Status Filter */}
                            <div>
                                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                                    <SelectTrigger className="bg-white h-9 text-sm border-stone-200 rounded-lg">
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="active">Active Only</SelectItem>
                                        <SelectItem value="archived">Archived Only</SelectItem>
                                        <SelectItem value="featured">Featured Only</SelectItem>
                                        <SelectItem value="newArrival">New Arrivals Only</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Showing Count Indicator */}
                        <div className="flex items-center justify-between text-xs text-stone-500 pt-1">
                            <span>
                                Showing <strong className="text-stone-800">{filteredData.length}</strong> of{" "}
                                <strong className="text-stone-800">{data.length}</strong> products
                            </span>
                            {isFiltered && (
                                <span className="text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full font-medium">
                                    Filters Applied
                                </span>
                            )}
                        </div>
                    </div>

                    {viewMode === "grid" && <ProductGrid data={filteredData} />}
                    {viewMode === "list" && <ProductList data={filteredData} />}
                    {viewMode === "table" && (
                        <DataTable searchKey="name" columns={columns} data={filteredData} showSearch={false} />
                    )}
                </>
            )}
        </div>
    );
};

