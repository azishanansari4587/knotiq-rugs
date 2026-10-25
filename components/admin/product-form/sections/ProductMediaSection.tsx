"use client";

import { useState } from "react";
import Image from "next/image";
import { UseFormReturn } from "react-hook-form";
import { CldUploadWidget } from "next-cloudinary";
import {
  ImagePlus,
  Trash2,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  Star,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  UploadCloud,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductFormValues } from "@/schemas/product";
import { ProductImageItem, ProductImageType } from "../types";
import { cn } from "@/lib/utils";

interface ProductMediaSectionProps {
  form: UseFormReturn<ProductFormValues>;
  loading?: boolean;
}

const IMAGE_TYPES: { value: ProductImageType; label: string; desc: string }[] = [
  { value: "hero", label: "Hero / Studio View", desc: "Frontal full-rug display on neutral background" },
  { value: "room scene", label: "In-Situ Room Scene", desc: "Styled in living room, bedroom, or dining room" },
  { value: "texture", label: "Texture & Knot Close-Up", desc: "High-resolution pile, yarn, and weaving detail" },
  { value: "backing", label: "Backing & Canvas", desc: "Reverse side showing finishing and underlay" },
  { value: "scale", label: "Scale & Dimension", desc: "Relative to furniture (sofa, coffee table, chair)" },
];

export function ProductMediaSection({ form, loading = false }: ProductMediaSectionProps) {
  const variantGroups = form.watch("variantGroups") || [];
  const [selectedGroupIndex, setSelectedGroupIndex] = useState(0);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  const activeGroup = variantGroups[selectedGroupIndex];
  const colorName = activeGroup?.color || `Color Group ${selectedGroupIndex + 1}`;

  // Helper to normalize images to ProductImageItem[]
  const rawImages = activeGroup?.images || [];
  const normalizedImages: ProductImageItem[] = rawImages.map((img: any, idx: number) => {
    if (typeof img === "string") {
      return {
        url: img,
        altText: "",
        isMain: idx === 0,
        type: idx === 0 ? "hero" : "texture",
      };
    }
    return {
      url: img.url || "",
      altText: img.altText || "",
      isMain: Boolean(img.isMain) || idx === 0,
      type: img.type || (idx === 0 ? "hero" : "texture"),
      color: activeGroup.color,
    };
  });

  const updateImages = (newImages: ProductImageItem[]) => {
    form.setValue(`variantGroups.${selectedGroupIndex}.images`, newImages as any, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleAddUploadedUrl = (url: string) => {
    const isFirst = normalizedImages.length === 0;
    const newImg: ProductImageItem = {
      url,
      altText: form.getValues("name") ? `${form.getValues("name")} handcrafted rug in ${colorName}` : "",
      isMain: isFirst,
      type: isFirst ? "hero" : "room scene",
      color: activeGroup?.color || null,
    };
    updateImages([...normalizedImages, newImg]);
  };

  const handleRemoveImage = (index: number) => {
    const next = normalizedImages.filter((_, i) => i !== index);
    if (next.length > 0 && !next.some((img) => img.isMain)) {
      next[0].isMain = true;
    }
    updateImages(next);
  };

  const handleSetPrimary = (index: number) => {
    const next = normalizedImages.map((img, i) => ({
      ...img,
      isMain: i === index,
    }));
    // Also move to first position
    const [selected] = next.splice(index, 1);
    next.unshift(selected);
    updateImages(next);
  };

  const handleUpdateField = <K extends keyof ProductImageItem>(
    index: number,
    field: K,
    val: ProductImageItem[K]
  ) => {
    const next = [...normalizedImages];
    next[index] = {
      ...next[index],
      [field]: val,
    };
    updateImages(next);
  };

  // Reordering helpers
  const handleMove = (index: number, direction: "left" | "right") => {
    const target = direction === "left" ? index - 1 : index + 1;
    if (target < 0 || target >= normalizedImages.length) return;
    const next = Array.from(normalizedImages);
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateImages(next);
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIdx(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragOverIdx !== index) {
      setDragOverIdx(index);
    }
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === targetIndex) {
      setDraggedIdx(null);
      setDragOverIdx(null);
      return;
    }
    const next = Array.from(normalizedImages);
    const [moved] = next.splice(draggedIdx, 1);
    next.splice(targetIndex, 0, moved);
    updateImages(next);
    setDraggedIdx(null);
    setDragOverIdx(null);
  };

  // Quality check for images
  const missingAltCount = normalizedImages.filter((img) => !img.altText || !img.altText.trim()).length;
  const hasRoomScene = normalizedImages.some((img) => img.type === "room scene");

  return (
    <div className="space-y-6">
      <Card className="border-stone-200 shadow-2xs">
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg font-serif">Product Media &amp; Visual Assets</CardTitle>
              <CardDescription>
                High-resolution imagery, required alt text for SEO accessibility, and contextual view types.
              </CardDescription>
            </div>
            {/* Color Group Selector if multiple color groups */}
            {variantGroups.length > 1 && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-stone-500 font-medium">Color Group:</span>
                <div className="flex items-center gap-1.5 bg-stone-100 dark:bg-stone-800 p-1 rounded-lg">
                  {variantGroups.map((group, idx) => (
                    <Button
                      key={idx}
                      type="button"
                      size="sm"
                      variant={selectedGroupIndex === idx ? "default" : "ghost"}
                      className={cn(
                        "h-7 text-xs px-2.5",
                        selectedGroupIndex === idx
                          ? "bg-stone-900 text-white dark:bg-white dark:text-stone-900 shadow-2xs"
                          : "text-stone-600 hover:text-stone-900"
                      )}
                      onClick={() => setSelectedGroupIndex(idx)}
                    >
                      {group.color || `Color ${idx + 1}`}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Quality Feedback Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div
              className={cn(
                "p-3 rounded-lg border flex items-center gap-2",
                missingAltCount === 0 && normalizedImages.length > 0
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-amber-50 border-amber-200 text-amber-900"
              )}
            >
              {missingAltCount === 0 && normalizedImages.length > 0 ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              )}
              <span>
                {missingAltCount === 0 && normalizedImages.length > 0
                  ? "All images have required SEO alt text."
                  : `${missingAltCount} of ${normalizedImages.length} images are missing required alt text.`}
              </span>
            </div>

            <div
              className={cn(
                "p-3 rounded-lg border flex items-center gap-2",
                hasRoomScene
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-blue-50 border-blue-200 text-blue-900"
              )}
            >
              {hasRoomScene ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
              )}
              <span>
                {hasRoomScene
                  ? "Room scene image tagged for in-situ visualization."
                  : "Tip: Add a 'Room Scene' to showcase how this rug looks in an interior space."}
              </span>
            </div>
          </div>

          {/* Upload Progress Simulation if active */}
          {uploadProgress !== null && (
            <div className="p-3 bg-stone-100 rounded-lg space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading image to Cloudinary CDN...
                </span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-stone-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-stone-900 h-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Image Gallery Cards */}
          {normalizedImages.length === 0 ? (
            <div className="text-center py-12 px-4 border-2 border-dashed border-stone-200 rounded-xl bg-stone-50/50">
              <UploadCloud className="w-10 h-10 text-stone-400 mx-auto mb-3" />
              <h4 className="text-sm font-semibold text-stone-800">No images added for {colorName}</h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 mb-4">
                Upload crisp studio shots, detail textures, and room styling scenes for this rug color.
              </p>
              <CldUploadWidget
                onSuccess={(res: any) => {
                  setUploadProgress(null);
                  if (res?.info?.secure_url) {
                    handleAddUploadedUrl(res.info.secure_url);
                  }
                }}
                onUploadAdded={() => setUploadProgress(50)}
                uploadPreset="splendid_preset"
                options={{ multiple: true, maxFiles: 10 }}
              >
                {({ open }) => (
                  <Button
                    type="button"
                    onClick={() => {
                      setUploadProgress(15);
                      open();
                    }}
                    disabled={loading}
                    className="bg-stone-900 text-white hover:bg-stone-800"
                  >
                    <ImagePlus className="w-4 h-4 mr-2" />
                    Upload First Image
                  </Button>
                )}
              </CldUploadWidget>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {normalizedImages.map((img, index) => {
                  const isPrimary = img.isMain || index === 0;
                  const isAltMissing = !img.altText || !img.altText.trim();

                  return (
                    <div
                      key={img.url || index}
                      draggable={!loading}
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDrop={(e) => handleDrop(e, index)}
                      className={cn(
                        "group relative rounded-xl border p-3.5 bg-white transition-all shadow-2xs flex flex-col justify-between gap-3",
                        isPrimary
                          ? "border-amber-400/90 ring-2 ring-amber-400/20 bg-amber-50/10"
                          : "border-stone-200 hover:border-stone-300",
                        dragOverIdx === index ? "border-stone-900 border-dashed" : ""
                      )}
                    >
                      {/* Top Bar: Reorder + Primary Badge + Delete */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            title="Drag to reorder"
                            className="cursor-grab text-stone-400 hover:text-stone-700 p-1"
                          >
                            <GripVertical className="w-4 h-4" />
                          </button>
                          <span className="text-[11px] font-mono text-stone-400 font-semibold">
                            #{index + 1}
                          </span>
                          {isPrimary ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                              Primary Image
                            </span>
                          ) : (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-6 text-[11px] px-2 text-stone-500 hover:text-stone-900"
                              onClick={() => handleSetPrimary(index)}
                            >
                              Make Primary
                            </Button>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={index === 0}
                            onClick={() => handleMove(index, "left")}
                            className="h-7 w-7 text-stone-500 hover:text-stone-900"
                            title="Move earlier"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={index === normalizedImages.length - 1}
                            onClick={() => handleMove(index, "right")}
                            className="h-7 w-7 text-stone-500 hover:text-stone-900"
                            title="Move later"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveImage(index)}
                            className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50"
                            title="Remove image"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>

                      {/* Content: Thumbnail & Controls */}
                      <div className="flex gap-3">
                        <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-stone-200 shrink-0 bg-stone-50">
                          <Image
                            src={img.url}
                            alt={img.altText || "Product photo"}
                            fill
                            className="object-cover"
                          />
                        </div>

                        <div className="flex-1 space-y-2.5">
                          {/* Image Type Tag Selector */}
                          <div>
                            <Label className="text-[11px] font-semibold text-stone-700">
                              Image Classification
                            </Label>
                            <Select
                              value={img.type || "hero"}
                              onValueChange={(val) =>
                                handleUpdateField(index, "type", val as ProductImageType)
                              }
                            >
                              <SelectTrigger className="h-7 text-xs">
                                <SelectValue placeholder="Image Type" />
                              </SelectTrigger>
                              <SelectContent>
                                {IMAGE_TYPES.map((t) => (
                                  <SelectItem key={t.value} value={t.value}>
                                    <div className="flex flex-col text-left">
                                      <span className="font-medium">{t.label}</span>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          {/* REQUIRED Alt Text */}
                          <div>
                            <Label className="text-[11px] font-semibold flex items-center justify-between text-stone-700">
                              <span>
                                Alt Text <span className="text-red-500">*</span>
                              </span>
                              {isAltMissing && (
                                <span className="text-[10px] text-red-600 font-medium">Required</span>
                              )}
                            </Label>
                            <Input
                              value={img.altText || ""}
                              onChange={(e) => handleUpdateField(index, "altText", e.target.value)}
                              placeholder="e.g. Traditional Bhadohi wool rug in living room"
                              className={cn(
                                "h-7 text-xs mt-1",
                                isAltMissing ? "border-red-300 focus:border-red-500 bg-red-50/20" : ""
                              )}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add More Button */}
              <div className="flex justify-end pt-2">
                <CldUploadWidget
                  onSuccess={(res: any) => {
                    setUploadProgress(null);
                    if (res?.info?.secure_url) {
                      handleAddUploadedUrl(res.info.secure_url);
                    }
                  }}
                  onUploadAdded={() => setUploadProgress(50)}
                  uploadPreset="splendid_preset"
                  options={{ multiple: true, maxFiles: 10 }}
                >
                  {({ open }) => (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => open()}
                      disabled={loading}
                      className="border-stone-300 hover:bg-stone-50"
                    >
                      <ImagePlus className="w-4 h-4 mr-2" />
                      Add More Photos to {colorName}
                    </Button>
                  )}
                </CldUploadWidget>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
