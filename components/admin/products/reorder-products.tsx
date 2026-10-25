"use client";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import {
    GripVertical,
    ArrowUp,
    ArrowDown,
    ArrowUpToLine,
    ArrowDownToLine,
    Save,
    RotateCcw,
    Check,
    Search,
    X,
    Filter,
    Layers,
    Folder,
    Hash,
    Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { updateProductsOrder } from "@/actions/product";

export interface ReorderProductItem {
    id: string;
    name: string;
    slug?: string;
    price?: string | number;
    priceValue?: number;
    category: string;
    categoryId?: string;
    collection: string;
    collectionId?: string;
    imageUrl?: string;
    isFeatured?: boolean;
    isArchived?: boolean;
    sortOrder?: number;
}

interface ReorderProductsProps {
    initialItems: ReorderProductItem[];
    onSaved?: () => void;
}

export default function ReorderProducts({ initialItems, onSaved }: ReorderProductsProps) {
    const router = useRouter();

    // All items in current master order
    const [orderedItems, setOrderedItems] = useState<ReorderProductItem[]>(initialItems);

    // Filter states
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [selectedCollection, setSelectedCollection] = useState("all");

    // Drag states
    const [draggedId, setDraggedId] = useState<string | null>(null);
    const [dragOverId, setDragOverId] = useState<string | null>(null);

    // Save states
    const [isSaving, setIsSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [autoSave, setAutoSave] = useState(true);

    // Direct jump state
    const [editingJumpId, setEditingJumpId] = useState<string | null>(null);
    const [jumpTargetInput, setJumpTargetInput] = useState<string>("");

    useEffect(() => {
        setOrderedItems(initialItems);
        setHasChanges(false);
    }, [initialItems]);

    // Extract unique categories & collections for dropdowns
    const categories = useMemo(() => {
        const set = new Set<string>();
        initialItems.forEach((p) => {
            if (p.category && p.category.trim()) set.add(p.category.trim());
        });
        return Array.from(set).sort();
    }, [initialItems]);

    const collections = useMemo(() => {
        const set = new Set<string>();
        initialItems.forEach((p) => {
            if (p.collection && p.collection !== "None" && p.collection.trim()) {
                set.add(p.collection.trim());
            }
        });
        return Array.from(set).sort();
    }, [initialItems]);

    // Filter items based on criteria (maintaining master order)
    const displayedItems = useMemo(() => {
        let list = orderedItems;

        if (selectedCategory !== "all") {
            list = list.filter((p) => p.category === selectedCategory);
        }

        if (selectedCollection !== "all") {
            list = list.filter((p) => p.collection === selectedCollection);
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            list = list.filter((p) => p.name.toLowerCase().includes(q));
        }

        return list;
    }, [orderedItems, selectedCategory, selectedCollection, searchQuery]);

    // Check if order is different from initial
    const checkIfChanged = (newItems: ReorderProductItem[]) => {
        const isDifferent = newItems.some((item, index) => {
            const originalIndex = initialItems.findIndex((orig) => orig.id === item.id);
            return originalIndex !== index;
        });
        setHasChanges(isDifferent);
    };

    const handleSaveOrder = async (itemsToSave = orderedItems) => {
        setIsSaving(true);
        try {
            const payload = itemsToSave.map((item, index) => ({
                id: item.id,
                sortOrder: index,
            }));

            const result = await updateProductsOrder(payload);

            if (result && "error" in result && result.error) {
                toast.error(result.error);
            } else {
                toast.success("Products sequence saved successfully!");
                setHasChanges(false);
                router.refresh();
                if (onSaved) onSaved();
            }
        } catch (error) {
            console.error("Save error:", error);
            toast.error("Failed to save product order");
        } finally {
            setIsSaving(false);
        }
    };

    // Reorder helper: moves item with `id` to new index in master `orderedItems`
    const moveItemInMaster = (sourceId: string, targetIndexInMaster: number) => {
        const currentIndex = orderedItems.findIndex((item) => item.id === sourceId);
        if (currentIndex === -1 || targetIndexInMaster < 0 || targetIndexInMaster >= orderedItems.length) return;
        if (currentIndex === targetIndexInMaster) return;

        const updated = [...orderedItems];
        const [moved] = updated.splice(currentIndex, 1);
        updated.splice(targetIndexInMaster, 0, moved);

        setOrderedItems(updated);
        checkIfChanged(updated);

        if (autoSave) {
            handleSaveOrder(updated);
        }
    };

    // Drag handlers
    const handleDragStart = (e: React.DragEvent, id: string) => {
        setDraggedId(id);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", id);
    };

    const handleDragOver = (e: React.DragEvent, id: string) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        if (dragOverId !== id) {
            setDragOverId(id);
        }
    };

    const handleDrop = (e: React.DragEvent, targetId: string) => {
        e.preventDefault();
        if (!draggedId || draggedId === targetId) {
            setDraggedId(null);
            setDragOverId(null);
            return;
        }

        const targetMasterIndex = orderedItems.findIndex((item) => item.id === targetId);
        if (targetMasterIndex !== -1) {
            moveItemInMaster(draggedId, targetMasterIndex);
        }

        setDraggedId(null);
        setDragOverId(null);
    };

    const handleDragEnd = () => {
        setDraggedId(null);
        setDragOverId(null);
    };

    // Quick move handlers relative to displayed or master
    const handleMoveStep = (id: string, direction: "up" | "down" | "top" | "bottom") => {
        const masterIdx = orderedItems.findIndex((item) => item.id === id);
        if (masterIdx === -1) return;

        let targetIdx = masterIdx;
        if (direction === "top") targetIdx = 0;
        else if (direction === "bottom") targetIdx = orderedItems.length - 1;
        else if (direction === "up") targetIdx = Math.max(0, masterIdx - 1);
        else if (direction === "down") targetIdx = Math.min(orderedItems.length - 1, masterIdx + 1);

        moveItemInMaster(id, targetIdx);
    };

    // Direct jump handler (e.g. set position directly to #1 or #5)
    const handleApplyJump = (id: string) => {
        const targetPos = parseInt(jumpTargetInput.trim(), 10);
        if (isNaN(targetPos) || targetPos < 1 || targetPos > orderedItems.length) {
            toast.error(`Enter a valid position between 1 and ${orderedItems.length}`);
            return;
        }

        const targetMasterIndex = targetPos - 1;
        moveItemInMaster(id, targetMasterIndex);
        setEditingJumpId(null);
        setJumpTargetInput("");
        toast.success(`Moved product to position #${targetPos}`);
    };

    const handleReset = () => {
        setOrderedItems(initialItems);
        setHasChanges(false);
        toast("Reset to original order");
    };

    const isFiltered = searchQuery.trim() !== "" || selectedCategory !== "all" || selectedCollection !== "all";

    return (
        <div className="bg-white border border-stone-200 rounded-xl shadow-xs overflow-hidden space-y-0">
            {/* Header Toolbar */}
            <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-50/70 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                            <Sparkles className="w-3.5 h-3.5" />
                        </span>
                        <h3 className="font-semibold text-stone-900 text-base">Drag to Reorder Products</h3>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                        Position #1 displays first in the shop catalogue, collections, and featured sections.
                    </p>
                </div>

                <div className="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap">
                    <label className="flex items-center gap-2 text-xs text-stone-600 cursor-pointer mr-2 select-none">
                        <input
                            type="checkbox"
                            checked={autoSave}
                            onChange={(e) => setAutoSave(e.target.checked)}
                            className="rounded border-stone-300 text-stone-900 focus:ring-stone-500"
                        />
                        <span>Auto-save on drop</span>
                    </label>

                    {hasChanges && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleReset}
                            disabled={isSaving}
                            className="h-8 text-xs text-stone-600 border-stone-200 hover:bg-stone-100"
                        >
                            <RotateCcw className="w-3 h-3 mr-1" />
                            Reset
                        </Button>
                    )}

                    <Button
                        size="sm"
                        onClick={() => handleSaveOrder()}
                        disabled={isSaving || (!hasChanges && !autoSave)}
                        className="h-8 text-xs bg-stone-900 text-white hover:bg-stone-800 transition-all shadow-xs"
                    >
                        {isSaving ? (
                            <span className="flex items-center gap-1.5">
                                <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Saving...
                            </span>
                        ) : (
                            <span className="flex items-center gap-1.5">
                                <Save className="w-3.5 h-3.5" />
                                Save Sequence
                            </span>
                        )}
                    </Button>
                </div>
            </div>

            {/* Quick Filter Bar */}
            <div className="p-4 bg-stone-50/40 border-b border-stone-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
                    <Input
                        placeholder="Search product name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 pr-8 bg-white h-9 text-xs border-stone-200 rounded-lg focus-visible:ring-stone-400"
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

                {/* Filter by Category */}
                <div>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                        <SelectTrigger className="bg-white h-9 text-xs border-stone-200 rounded-lg">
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

                {/* Filter by Collection */}
                <div>
                    <Select value={selectedCollection} onValueChange={setSelectedCollection}>
                        <SelectTrigger className="bg-white h-9 text-xs border-stone-200 rounded-lg">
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
            </div>

            {/* Helper notice if filtered */}
            {isFiltered && (
                <div className="px-5 py-2.5 bg-amber-50/60 border-b border-amber-200/60 flex items-center justify-between text-xs text-amber-800">
                    <span>
                        Filtered View: Showing <strong>{displayedItems.length}</strong> of <strong>{orderedItems.length}</strong> products.
                        Dragging reorders their relative positions in the master shop sequence.
                    </span>
                    <Button
                        type="button"
                        variant="link"
                        size="sm"
                        onClick={() => {
                            setSearchQuery("");
                            setSelectedCategory("all");
                            setSelectedCollection("all");
                        }}
                        className="underline text-amber-900 font-medium hover:text-amber-950 ml-2 h-auto p-0 text-xs"
                    >
                        Clear filters
                    </Button>
                </div>
            )}

            {/* Draggable Product List */}
            <div className="p-4 sm:p-5 space-y-2.5 max-h-[70vh] overflow-y-auto">
                {displayedItems.length === 0 ? (
                    <div className="text-center py-12 text-stone-400 text-sm">
                        No products match your filter.
                    </div>
                ) : (
                    displayedItems.map((item) => {
                        const masterIndex = orderedItems.findIndex((p) => p.id === item.id);
                        const isDragging = draggedId === item.id;
                        const isOver = dragOverId === item.id;
                        const isEditingJump = editingJumpId === item.id;

                        return (
                            <div
                                key={item.id}
                                draggable
                                onDragStart={(e) => handleDragStart(e, item.id)}
                                onDragOver={(e) => handleDragOver(e, item.id)}
                                onDrop={(e) => handleDrop(e, item.id)}
                                onDragEnd={handleDragEnd}
                                className={`group relative flex items-center justify-between p-3 rounded-lg border transition-all duration-150 select-none ${
                                    isDragging
                                        ? "opacity-40 bg-amber-50 border-amber-300 scale-[0.99] shadow-inner"
                                        : isOver
                                        ? "bg-amber-50/60 border-amber-400 border-dashed translate-y-0.5 shadow-xs"
                                        : "bg-white hover:bg-stone-50/80 border-stone-200 hover:border-stone-300 shadow-2xs"
                                }`}
                            >
                                {/* Left Section: Grip, Position Pill, Image, Info */}
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                    {/* Drag Handle */}
                                    <div
                                        className="p-1 text-stone-400 group-hover:text-stone-700 cursor-grab active:cursor-grabbing hover:bg-stone-100 rounded transition-colors"
                                        title="Click and drag to reorder"
                                    >
                                        <GripVertical className="w-5 h-5" />
                                    </div>

                                    {/* Position Badge with Jump-to feature */}
                                    {isEditingJump ? (
                                        <div className="flex items-center gap-1">
                                            <Input
                                                type="number"
                                                min={1}
                                                max={orderedItems.length}
                                                value={jumpTargetInput}
                                                onChange={(e) => setJumpTargetInput(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") handleApplyJump(item.id);
                                                    if (e.key === "Escape") setEditingJumpId(null);
                                                }}
                                                placeholder="#"
                                                autoFocus
                                                className="w-14 h-7 text-xs font-mono font-bold text-center px-1"
                                            />
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() => handleApplyJump(item.id)}
                                                className="h-7 px-1.5 py-1 bg-stone-900 text-white rounded text-[10px] font-bold"
                                            >
                                                Go
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => setEditingJumpId(null)}
                                                className="h-7 w-7 text-stone-400 hover:text-stone-700"
                                            >
                                                <X className="w-3 h-3" />
                                            </Button>
                                        </div>
                                    ) : (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() => {
                                                setEditingJumpId(item.id);
                                                setJumpTargetInput((masterIndex + 1).toString());
                                            }}
                                            title="Click to type a position number directly"
                                            className="group/badge flex items-center justify-center min-w-[34px] h-7 px-1.5 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-mono font-bold border border-stone-200 transition-colors"
                                        >
                                            <span>#{masterIndex + 1}</span>
                                        </Button>
                                    )}

                                    {/* Thumbnail Image */}
                                    <div className="relative w-12 h-12 rounded-md overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                                        {item.imageUrl ? (
                                            <Image
                                                src={item.imageUrl}
                                                alt={item.name}
                                                fill
                                                className="object-cover"
                                                sizes="48px"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-[10px] text-stone-400">
                                                No Img
                                            </div>
                                        )}
                                    </div>

                                    {/* Product Meta */}
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h4 className="font-medium text-sm text-stone-900 truncate max-w-xs md:max-w-md">
                                                {item.name}
                                            </h4>

                                            {item.isFeatured && (
                                                <span className="text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 px-1.5 py-0.2 rounded">
                                                    Featured
                                                </span>
                                            )}

                                            {item.isArchived && (
                                                <span className="text-[10px] font-semibold bg-red-50 text-red-600 border border-red-200 px-1.5 py-0.2 rounded">
                                                    Archived
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2 text-xs text-stone-500 mt-0.5 flex-wrap">
                                            <span className="bg-stone-100 px-1.5 py-0.5 rounded text-[11px] font-medium text-stone-700">
                                                {item.category}
                                            </span>

                                            {item.collection && item.collection !== "None" && (
                                                <span className="bg-stone-100 px-1.5 py-0.5 rounded text-[11px] font-medium text-stone-600">
                                                    {item.collection}
                                                </span>
                                            )}

                                            {item.price && (
                                                <span className="font-mono text-stone-600">
                                                    {typeof item.price === "number" ? `$${item.price.toFixed(2)}` : item.price}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Section: Move Action Shortcuts */}
                                <div className="flex items-center gap-1 shrink-0 ml-3">
                                    {/* Move to Top */}
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleMoveStep(item.id, "top")}
                                        disabled={masterIndex === 0}
                                        title="Move to top (#1)"
                                        className="h-8 w-8 text-stone-400 hover:text-stone-800 disabled:opacity-20 hover:bg-stone-100"
                                    >
                                        <ArrowUpToLine className="w-4 h-4" />
                                    </Button>

                                    {/* Move Up */}
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleMoveStep(item.id, "up")}
                                        disabled={masterIndex === 0}
                                        title="Move up one position"
                                        className="h-8 w-8 text-stone-400 hover:text-stone-800 disabled:opacity-20 hover:bg-stone-100"
                                    >
                                        <ArrowUp className="w-4 h-4" />
                                    </Button>

                                    {/* Move Down */}
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleMoveStep(item.id, "down")}
                                        disabled={masterIndex === orderedItems.length - 1}
                                        title="Move down one position"
                                        className="h-8 w-8 text-stone-400 hover:text-stone-800 disabled:opacity-20 hover:bg-stone-100"
                                    >
                                        <ArrowDown className="w-4 h-4" />
                                    </Button>

                                    {/* Move to Bottom */}
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleMoveStep(item.id, "bottom")}
                                        disabled={masterIndex === orderedItems.length - 1}
                                        title="Move to bottom"
                                        className="h-8 w-8 text-stone-400 hover:text-stone-800 disabled:opacity-20 hover:bg-stone-100"
                                    >
                                        <ArrowDownToLine className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Footer summary */}
            <div className="px-5 py-3 border-t border-stone-100 bg-stone-50/50 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-2">
                <span>
                    Showing {displayedItems.length} of {orderedItems.length} total products
                </span>
                <span className="flex items-center gap-1 text-stone-600">
                    <Check className="w-3.5 h-3.5 text-green-600" /> Click # badge on any card to jump directly to any position
                </span>
            </div>
        </div>
    );
}
