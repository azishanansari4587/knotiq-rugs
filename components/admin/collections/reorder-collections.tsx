"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { GripVertical, ArrowUp, ArrowDown, ArrowUpToLine, ArrowDownToLine, Save, RotateCcw, Check, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { updateCollectionsOrder } from "@/actions/collection";

export interface ReorderCollectionItem {
    id: string;
    name: string;
    slug: string;
    description: string;
    imageUrl: string;
    sortOrder?: number;
    isActive?: boolean;
    isFeatured?: boolean;
}

interface ReorderCollectionsProps {
    initialItems: ReorderCollectionItem[];
    onSaved?: () => void;
}

export default function ReorderCollections({ initialItems, onSaved }: ReorderCollectionsProps) {
    const router = useRouter();
    const [items, setItems] = useState<ReorderCollectionItem[]>(initialItems);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [autoSave, setAutoSave] = useState(true);

    useEffect(() => {
        setItems(initialItems);
        setHasChanges(false);
    }, [initialItems]);

    // Check if order is different from initial
    const checkIfChanged = (newItems: ReorderCollectionItem[]) => {
        const isDifferent = newItems.some((item, index) => {
            const originalIndex = initialItems.findIndex((orig) => orig.id === item.id);
            return originalIndex !== index;
        });
        setHasChanges(isDifferent);
    };

    const handleSaveOrder = async (itemsToSave = items) => {
        setIsSaving(true);
        try {
            const payload = itemsToSave.map((item, index) => ({
                id: item.id,
                sortOrder: index,
            }));

            const result = await updateCollectionsOrder(payload);

            if (result && "error" in result && result.error) {
                toast.error(result.error);
            } else {
                toast.success("Collections sequence saved successfully!");
                setHasChanges(false);
                router.refresh();
                if (onSaved) onSaved();
            }
        } catch (error) {
            console.error("Save error:", error);
            toast.error("Failed to save collections order");
        } finally {
            setIsSaving(false);
        }
    };

    // Drag handlers
    const handleDragStart = (e: React.DragEvent, index: number) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", index.toString());
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        if (dragOverIndex !== index) {
            setDragOverIndex(index);
        }
    };

    const handleDrop = (e: React.DragEvent, targetIndex: number) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === targetIndex) {
            setDraggedIndex(null);
            setDragOverIndex(null);
            return;
        }

        const updated = [...items];
        const [movedItem] = updated.splice(draggedIndex, 1);
        updated.splice(targetIndex, 0, movedItem);

        setItems(updated);
        setDraggedIndex(null);
        setDragOverIndex(null);
        checkIfChanged(updated);

        if (autoSave) {
            handleSaveOrder(updated);
        }
    };

    const handleDragEnd = () => {
        setDraggedIndex(null);
        setDragOverIndex(null);
    };

    // Quick move handlers
    const moveItem = (fromIndex: number, toIndex: number) => {
        if (toIndex < 0 || toIndex >= items.length || fromIndex === toIndex) return;

        const updated = [...items];
        const [moved] = updated.splice(fromIndex, 1);
        updated.splice(toIndex, 0, moved);

        setItems(updated);
        checkIfChanged(updated);

        if (autoSave) {
            handleSaveOrder(updated);
        }
    };

    const handleReset = () => {
        setItems(initialItems);
        setHasChanges(false);
        toast("Reset to original order");
    };

    return (
        <div className="bg-white border border-stone-200 rounded-xl shadow-xs overflow-hidden">
            {/* Header / Toolbar */}
            <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-50/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                            <Sparkles className="w-3.5 h-3.5" />
                        </span>
                        <h3 className="font-semibold text-stone-900 text-base">Drag to Reorder Collections</h3>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                        Items at the top appear first in the Explore Collections showcase and dropdown.
                    </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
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

            {/* Draggable Items List */}
            <div className="p-4 sm:p-5 space-y-2.5">
                {items.map((item, index) => {
                    const isDragging = draggedIndex === index;
                    const isOver = dragOverIndex === index;

                    return (
                        <div
                            key={item.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragOver={(e) => handleDragOver(e, index)}
                            onDrop={(e) => handleDrop(e, index)}
                            onDragEnd={handleDragEnd}
                            className={`group relative flex items-center justify-between p-3.5 rounded-lg border transition-all duration-150 select-none ${
                                isDragging
                                    ? "opacity-40 bg-amber-50 border-amber-300 scale-[0.99] shadow-inner"
                                    : isOver
                                    ? "bg-amber-50/60 border-amber-400 border-dashed translate-y-0.5 shadow-xs"
                                    : "bg-white hover:bg-stone-50/80 border-stone-200 hover:border-stone-300 shadow-2xs"
                            }`}
                        >
                            {/* Left: Drag Handle + Position Badge + Image + Info */}
                            <div className="flex items-center gap-3.5 min-w-0">
                                {/* Grip Handle */}
                                <div
                                    className="p-1 text-stone-400 group-hover:text-stone-700 cursor-grab active:cursor-grabbing hover:bg-stone-100 rounded transition-colors"
                                    title="Click and drag to reorder"
                                >
                                    <GripVertical className="w-5 h-5" />
                                </div>

                                {/* Position Number Badge */}
                                <div className="flex items-center justify-center w-7 h-7 rounded-md bg-stone-100 text-stone-700 text-xs font-semibold font-mono border border-stone-200">
                                    #{index + 1}
                                </div>

                                {/* Thumbnail */}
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

                                {/* Details */}
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h4 className="font-medium text-sm text-stone-900 truncate">
                                            {item.name}
                                        </h4>
                                        <span className="text-[11px] font-mono text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded">
                                            /{item.slug}
                                        </span>
                                    </div>
                                    {item.description && (
                                        <p className="text-xs text-stone-500 truncate max-w-md mt-0.5">
                                            {item.description}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Right: Quick Action Buttons */}
                            <div className="flex items-center gap-1 shrink-0 ml-3">
                                {/* Move to Top */}
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => moveItem(index, 0)}
                                    disabled={index === 0}
                                    title="Move to top"
                                    className="h-8 w-8 text-stone-400 hover:text-stone-800 disabled:opacity-20 hover:bg-stone-100"
                                >
                                    <ArrowUpToLine className="w-4 h-4" />
                                </Button>

                                {/* Move Up */}
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => moveItem(index, index - 1)}
                                    disabled={index === 0}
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
                                    onClick={() => moveItem(index, index + 1)}
                                    disabled={index === items.length - 1}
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
                                    onClick={() => moveItem(index, items.length - 1)}
                                    disabled={index === items.length - 1}
                                    title="Move to bottom"
                                    className="h-8 w-8 text-stone-400 hover:text-stone-800 disabled:opacity-20 hover:bg-stone-100"
                                >
                                    <ArrowDownToLine className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Footer summary */}
            <div className="px-5 py-3 border-t border-stone-100 bg-stone-50/50 flex items-center justify-between text-xs text-stone-500">
                <span>Total {items.length} collections</span>
                <span className="flex items-center gap-1 text-stone-600">
                    <Check className="w-3.5 h-3.5 text-green-600" /> Changes affect storefront collections showcase & shop pages
                </span>
            </div>
        </div>
    );
}
