"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createArtisan, updateArtisan } from "@/actions/artisan";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ArrowLeft, Sparkles, MapPin, Award, AlertCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { StickySaveBar } from "./product-form/StickySaveBar";

interface ArtisanFormProps {
  initialData?: {
    id: string;
    name: string;
    title: string;
    experience: string;
    location: string;
    bio: string | null;
    imageUrl: string | null;
    signature: string | null;
    isActive: boolean;
  } | null;
}

export default function ArtisanForm({ initialData }: ArtisanFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [nameError, setNameError] = useState("");

  const initialValues = {
    name: initialData?.name || "",
    title: initialData?.title || "Master Weaver",
    experience: initialData?.experience || "20 Years",
    location: initialData?.location || "Bhadohi, India",
    bio: initialData?.bio || "",
    imageUrl: initialData?.imageUrl || "",
    signature: initialData?.signature || "",
    isActive: initialData?.isActive !== undefined ? initialData?.isActive : true,
  };

  const [formData, setFormData] = useState(initialValues);

  const isDirty =
    formData.name !== initialValues.name ||
    formData.title !== initialValues.title ||
    formData.experience !== initialValues.experience ||
    formData.location !== initialValues.location ||
    formData.bio !== initialValues.bio ||
    formData.imageUrl !== initialValues.imageUrl ||
    formData.signature !== initialValues.signature ||
    formData.isActive !== initialValues.isActive;

  // Unsaved changes browser prompt
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handleDiscard = () => {
    if (confirm("Discard all unsaved changes to this artisan profile?")) {
      setFormData(initialValues);
      setNameError("");
      toast.info("Changes discarded.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setNameError("Please enter artisan name");
      toast.error("Please enter artisan name");
      return;
    }
    setNameError("");

    setLoading(true);
    try {
      if (initialData?.id) {
        const res = await updateArtisan(initialData.id, formData);
        if (res.success) {
          toast.success("Artisan profile updated successfully!");
          router.push("/admin/artisans");
          router.refresh();
        } else {
          toast.error(res.error || "Failed to update artisan");
        }
      } else {
        const res = await createArtisan(formData);
        if (res.success) {
          toast.success("Artisan profile created successfully!");
          router.push("/admin/artisans");
          router.refresh();
        } else {
          toast.error(res.error || "Failed to create artisan");
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white dark:bg-stone-900 rounded-2xl shadow-sm border border-stone-200 dark:border-stone-800 pb-20">
      <div className="flex items-center justify-between pb-6 border-b border-stone-200 dark:border-stone-800 mb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/artisans"
            className="p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            title="Back to artisans"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <PageHeader
            title={initialData ? "Edit Artisan Profile" : "Add Master Artisan"}
            description="Create authentic craftsperson cards to build customer trust & showcase weaving heritage."
            className="flex-1 space-y-0"
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Artisan Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-semibold">
              Artisan Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              placeholder="e.g. Mohammed Arif"
              value={formData.name}
              onChange={(e) => {
                setFormData({ ...formData, name: e.target.value });
                if (e.target.value.trim()) setNameError("");
              }}
              required
              className={nameError ? "border-red-400 focus-visible:ring-red-400" : ""}
            />
            {nameError && (
              <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {nameError}
              </p>
            )}
          </div>

          {/* Specialization / Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-semibold">
              Specialization / Title
            </Label>
            <Input
              id="title"
              placeholder="e.g. Master Silk & Wool Weaver"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          {/* Experience */}
          <div className="space-y-2">
            <Label htmlFor="experience" className="text-sm font-semibold flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              Experience (Years)
            </Label>
            <Input
              id="experience"
              placeholder="e.g. 22 Years"
              value={formData.experience}
              onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
            />
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label htmlFor="location" className="text-sm font-semibold flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-rose-500" />
              Location
            </Label>
            <Input
              id="location"
              placeholder="e.g. Bhadohi, India"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>

          {/* Image URL */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="imageUrl" className="text-sm font-semibold">
              Portrait Photo URL
            </Label>
            <Input
              id="imageUrl"
              placeholder="https://images.unsplash.com/... or Cloudinary URL"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            />
            {formData.imageUrl && (
              <div className="mt-2 flex items-center gap-3 p-3 bg-stone-50 dark:bg-stone-800/50 rounded-xl border border-stone-200 dark:border-stone-700">
                <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 border border-amber-500/40">
                  <Image
                    src={formData.imageUrl}
                    alt="Artisan Preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <div className="text-xs text-stone-500">
                  <p className="font-semibold text-stone-800 dark:text-stone-200">Portrait Preview</p>
                  <p>Will be displayed on rug product cards & artisan directory.</p>
                </div>
              </div>
            )}
          </div>

          {/* Signature Phrase / Quote */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="signature" className="text-sm font-semibold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Craftsmanship Quote / Signature Phrase
            </Label>
            <Input
              id="signature"
              placeholder="e.g. Every knot carries a story of patience, passion, and perfection."
              value={formData.signature}
              onChange={(e) => setFormData({ ...formData, signature: e.target.value })}
            />
          </div>

          {/* Biography / Story */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="bio" className="text-sm font-semibold">
              Biography & Weaving Story
            </Label>
            <Textarea
              id="bio"
              rows={4}
              placeholder="Share their weaving heritage, traditional loom techniques, family legacy, and dedication to carpet making..."
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            />
          </div>

          {/* Is Active Toggle */}
          <div className="flex items-center justify-between p-4 bg-stone-50 dark:bg-stone-800/50 rounded-xl border border-stone-200 dark:border-stone-700 md:col-span-2">
            <div>
              <Label className="text-sm font-semibold cursor-pointer">Active Profile</Label>
              <p className="text-xs text-stone-500">
                Enable to show this artisan on storefront & product detail cards.
              </p>
            </div>
            <Switch
              checked={formData.isActive}
              onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
            />
          </div>
        </div>

        {/* Sticky Save Bar */}
        <StickySaveBar
          isDirty={isDirty}
          isLoading={loading}
          onDiscard={handleDiscard}
          actionLabel={initialData ? "Update Artisan" : "Create Artisan"}
          submitButtonId="artisan-submit-btn"
        />
      </form>
    </div>
  );
}
