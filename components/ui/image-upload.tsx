/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ImagePlus, Trash, GripVertical, ChevronLeft, ChevronRight, Star } from "lucide-react";
import Image from "next/image";
import { CldUploadWidget } from "next-cloudinary";

interface ImageUploadProps {
  disabled?: boolean;
  onChange: (value: string) => void;
  onRemove: (value: string) => void;
  onReorder?: (value: string[]) => void;
  value: string[];
}

export default function ImageUpload({
  disabled,
  onChange,
  onRemove,
  onReorder,
  value = [],
}: ImageUploadProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  const onUpload = (result: any) => {
    if (result?.info?.secure_url) {
      onChange(result.info.secure_url);
    }
  };

  // Reorder helper
  const reorderList = (list: string[], startIndex: number, endIndex: number) => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return result;
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    if (disabled) return;
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const newOrder = reorderList(value, draggedIndex, targetIndex);
    if (onReorder) {
      onReorder(newOrder);
    }

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Quick arrow moves
  const moveItem = (index: number, direction: "left" | "right") => {
    const targetIndex = direction === "left" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= value.length) return;
    const newOrder = reorderList(value, index, targetIndex);
    if (onReorder) {
      onReorder(newOrder);
    }
  };

  return (
    <div className="space-y-3">
      {/* --- PREVIEW SECTION WITH DRAG & DROP REORDERING --- */}
      {value.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-stone-500 font-medium">
            <span className="flex items-center gap-1.5">
              <GripVertical className="w-3.5 h-3.5 text-stone-400" />
              Drag images to reorder &bull; First image is the Main Cover
            </span>
            <span>{value.length} image{value.length > 1 ? "s" : ""}</span>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            {value.map((url, index) => {
              const isFirst = index === 0;
              const isDragging = draggedIndex === index;
              const isDragOver = dragOverIndex === index;

              return (
                <div
                  key={`${url}-${index}`}
                  draggable={!disabled}
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`group relative w-[180px] h-[180px] rounded-xl overflow-hidden border-2 bg-stone-50 shadow-sm transition-all duration-200 cursor-grab active:cursor-grabbing select-none ${
                    isDragging ? "opacity-40 scale-95 border-amber-500" : ""
                  } ${
                    isDragOver
                      ? "border-stone-900 ring-2 ring-stone-900/30 scale-105"
                      : isFirst
                      ? "border-amber-400/80 ring-1 ring-amber-400/30"
                      : "border-stone-200 hover:border-stone-400"
                  }`}
                >
                  {/* COVER BADGE */}
                  {isFirst ? (
                    <div className="z-10 absolute top-2 left-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                      <Star className="w-3 h-3 fill-white" />
                      Cover
                    </div>
                  ) : (
                    <div className="z-10 absolute top-2 left-2 bg-stone-900/75 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm">
                      #{index + 1}
                    </div>
                  )}

                  {/* ACTION BUTTONS (DELETE & ARROWS) */}
                  <div className="z-10 absolute top-2 right-2 flex items-center gap-1">
                    <Button
                      type="button"
                      onClick={() => onRemove(url)}
                      variant="destructive"
                      size="icon"
                      className="h-7 w-7 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-md transition-all hover:scale-110"
                      disabled={disabled}
                      title="Remove image"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {/* QUICK MOVE ARROWS (Bottom Bar on Hover) */}
                  <div className="z-10 absolute bottom-2 left-2 right-2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity bg-stone-900/80 backdrop-blur-xs rounded-lg px-1.5 py-1 text-white">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => moveItem(index, "left")}
                      disabled={index === 0 || disabled}
                      className="h-6 w-6 p-0 hover:text-amber-400 disabled:opacity-30 disabled:hover:text-white transition-colors hover:bg-transparent text-white"
                      title="Move Left"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-[10px] font-medium flex items-center gap-0.5 opacity-80">
                      <GripVertical className="w-3 h-3" />
                      Drag
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => moveItem(index, "right")}
                      disabled={index === value.length - 1 || disabled}
                      className="h-6 w-6 p-0 hover:text-amber-400 disabled:opacity-30 disabled:hover:text-white transition-colors hover:bg-transparent text-white"
                      title="Move Right"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* IMAGE PREVIEW */}
                  <Image
                    fill
                    className="object-cover pointer-events-none"
                    alt={`Product preview ${index + 1}`}
                    src={url}
                    sizes="180px"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* --- UPLOAD BUTTON (Cloudinary) --- */}
      <CldUploadWidget
        onSuccess={onUpload}
        uploadPreset="splendid_preset"
        options={{
          multiple: true,
          maxFiles: 15,
        }}
      >
        {({ open }) => {
          return (
            <div
              onClick={() => !disabled && open()}
              className={`flex items-center gap-3 p-4 rounded-xl border-2 border-dashed border-stone-300 hover:border-stone-800 bg-stone-50/70 hover:bg-stone-100/60 transition-all cursor-pointer ${
                disabled ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              <div className="w-10 h-10 rounded-lg bg-white border border-stone-200 flex items-center justify-center text-stone-700 shadow-2xs">
                <ImagePlus className="w-5 h-5 text-stone-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-stone-800">
                  Upload Images
                </p>
                <p className="text-xs text-stone-500">
                  Click to select multiple images &bull; Drag & drop to arrange order after uploading
                </p>
              </div>
              <Button
                type="button"
                disabled={disabled}
                variant="outline"
                size="sm"
                className="bg-white border-stone-300 pointer-events-none"
              >
                Browse Files
              </Button>
            </div>
          );
        }}
      </CldUploadWidget>
    </div>
  );
}
