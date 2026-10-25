/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen, AlertCircle } from "lucide-react";
import { toast } from "sonner";

import { createCatalogue } from "@/actions/catalogue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import ImageUpload from "@/components/ui/image-upload";
import FileUpload from "@/components/ui/file-upload";
import { StickySaveBar } from "@/components/admin/product-form/StickySaveBar";

export default function NewCataloguePage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">("DRAFT");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    coverImage: "",
    pdfUrl: "",
  });

  const [titleError, setTitleError] = useState("");
  const [coverError, setCoverError] = useState("");
  const [pdfError, setPdfError] = useState("");

  const isDirty =
    Boolean(formData.title.trim()) ||
    Boolean(formData.description.trim()) ||
    Boolean(formData.coverImage) ||
    Boolean(formData.pdfUrl) ||
    status !== "DRAFT";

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
    if (confirm("Discard all entries for this new catalogue?")) {
      setFormData({
        title: "",
        description: "",
        coverImage: "",
        pdfUrl: "",
      });
      setStatus("DRAFT");
      setTitleError("");
      setCoverError("");
      setPdfError("");
      toast.info("Entries reset.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let valid = true;
    if (!formData.title.trim()) {
      setTitleError("Catalogue title is required.");
      valid = false;
    } else {
      setTitleError("");
    }

    if (!formData.coverImage) {
      setCoverError("Cover image is required.");
      valid = false;
    } else {
      setCoverError("");
    }

    if (!formData.pdfUrl) {
      setPdfError("PDF file is required.");
      valid = false;
    } else {
      setPdfError("");
    }

    if (!valid) {
      toast.error("Please fill in all required fields.");
      return;
    }

    startTransition(async () => {
      const result = await createCatalogue({
        ...formData,
        status,
      });

      if (result.success) {
        toast.success(result.message);
        router.push("/admin/catalogues");
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="flex-col pb-20">
      <div className="flex-1 space-y-6 p-6 pt-4 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Link href="/admin/catalogues">
            <Button variant="outline" size="icon" className="border-stone-300">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h2 className="text-2xl font-serif font-bold text-stone-900">Add New Catalogue</h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Publish a digital rug lookbook and trade wholesale PDF brochure.
            </p>
          </div>
        </div>

        <Separator className="bg-stone-200" />

        {/* Form Card */}
        <Card className="border-stone-200 shadow-2xs">
          <CardHeader>
            <CardTitle className="text-lg font-serif flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-stone-700" />
              Catalogue Publication Details
            </CardTitle>
            <CardDescription>
              Provide editorial summary, high-res cover art, and the hosted PDF asset.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title */}
              <div className="space-y-1.5">
                <Label htmlFor="title" className="text-xs font-semibold text-stone-700">
                  Catalogue Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => {
                    setFormData({ ...formData, title: e.target.value });
                    if (e.target.value.trim()) setTitleError("");
                  }}
                  placeholder="e.g. 2025 Bespoke Luxury Hand-Knotted Collection"
                  required
                  className={titleError ? "border-red-400 focus-visible:ring-red-400" : ""}
                />
                {titleError && (
                  <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {titleError}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-xs font-semibold text-stone-700">
                  Description <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Overview of weaving collections, materials, and custom specifications highlighted in this catalogue..."
                  rows={4}
                  required
                  className="text-xs leading-relaxed"
                />
              </div>

              {/* Cover Image */}
              <div className="space-y-2 border border-stone-200 p-4 rounded-xl bg-stone-50/50">
                <Label className="text-xs font-semibold text-stone-900">
                  Cover Art Image <span className="text-red-500">*</span>
                </Label>
                <ImageUpload
                  value={formData.coverImage ? [formData.coverImage] : []}
                  disabled={isPending}
                  onChange={(url) => {
                    setFormData({ ...formData, coverImage: url });
                    setCoverError("");
                  }}
                  onRemove={() => setFormData({ ...formData, coverImage: "" })}
                />
                {coverError && (
                  <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {coverError}
                  </p>
                )}
              </div>

              {/* PDF Document Upload */}
              <div className="space-y-2 border border-stone-200 p-4 rounded-xl bg-stone-50/50">
                <Label className="text-xs font-semibold text-stone-900">
                  PDF Lookbook Document <span className="text-red-500">*</span>
                </Label>
                <FileUpload
                  value={formData.pdfUrl}
                  disabled={isPending}
                  onChange={(url) => {
                    setFormData({ ...formData, pdfUrl: url });
                    setPdfError("");
                  }}
                  onRemove={() => setFormData({ ...formData, pdfUrl: "" })}
                />
                {pdfError && (
                  <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {pdfError}
                  </p>
                )}
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="status" className="text-xs font-semibold text-stone-700">
                  Publication Status <span className="text-red-500">*</span>
                </Label>
                <Select value={status} onValueChange={(value: any) => setStatus(value)}>
                  <SelectTrigger className="border-stone-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-yellow-500" />
                        <span>Draft (Internal staging)</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="PUBLISHED">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span>Published (Live for client download)</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="ARCHIVED">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-stone-500" />
                        <span>Archived (Hidden from catalog)</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Sticky Save Bar */}
              <StickySaveBar
                isDirty={isDirty}
                isLoading={isPending}
                onDiscard={handleDiscard}
                actionLabel="Create Catalogue"
                submitButtonId="catalogue-submit-btn"
              />
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
