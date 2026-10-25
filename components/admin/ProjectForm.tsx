"use client";

import { useState, useTransition, useEffect } from "react";
import { Image as ImageIcon, Palette, ArrowLeft, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createProject, updateProject } from "@/actions/project";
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
import ImageUpload from "@/components/ui/image-upload";
import { Project } from "@prisma/client";
import { StickySaveBar } from "./product-form/StickySaveBar";

interface ProjectFormProps {
  initialData?: Project;
}

export default function ProjectForm({ initialData }: ProjectFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || "");
  const [location, setLocation] = useState(initialData?.location || "");
  const [year, setYear] = useState(initialData?.year || "2024");
  const [description, setDescription] = useState(initialData?.description || "");
  const [colorTheme, setColorTheme] = useState(
    initialData?.colorTheme || "bg-[#1c1917] text-stone-100"
  );
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || "");
  const [gallery, setGallery] = useState<string[]>(
    initialData?.gallery ? (initialData.gallery as string[]) : []
  );

  const [coverImageError, setCoverImageError] = useState("");

  const isEdit = Boolean(initialData);
  const actionLabel = isEdit ? "Save Changes" : "Create Project";
  const titleLabel = isEdit ? "Edit Portfolio Project" : "Add New Project";

  const isDirty =
    (initialData?.title || "") !== title ||
    (initialData?.slug || "") !== slug ||
    (initialData?.subtitle || "") !== subtitle ||
    (initialData?.location || "") !== location ||
    (initialData?.year || "") !== year ||
    (initialData?.description || "") !== description ||
    (initialData?.colorTheme || "bg-[#1c1917] text-stone-100") !== colorTheme ||
    (initialData?.coverImage || "") !== coverImage ||
    JSON.stringify(initialData?.gallery || []) !== JSON.stringify(gallery);

  // Auto-slug from title if creating
  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (!isEdit) {
      setSlug(
        newTitle
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)+/g, "")
      );
    }
  };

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
    if (confirm("Discard all unsaved changes to this portfolio project?")) {
      setTitle(initialData?.title || "");
      setSlug(initialData?.slug || "");
      setSubtitle(initialData?.subtitle || "");
      setLocation(initialData?.location || "");
      setYear(initialData?.year || "2024");
      setDescription(initialData?.description || "");
      setColorTheme(initialData?.colorTheme || "bg-[#1c1917] text-stone-100");
      setCoverImage(initialData?.coverImage || "");
      setGallery(initialData?.gallery ? (initialData.gallery as string[]) : []);
      setCoverImageError("");
      toast.info("Changes discarded.");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!coverImage) {
      setCoverImageError("Please upload a hero cover image for this project.");
      toast.error("Please upload a cover image");
      return;
    }
    setCoverImageError("");

    const formData = new FormData();
    formData.set("title", title.trim());
    formData.set("slug", slug.trim());
    formData.set("subtitle", subtitle.trim());
    formData.set("location", location.trim());
    formData.set("year", year.trim());
    formData.set("description", description.trim());
    formData.set("colorTheme", colorTheme);
    formData.set("coverImage", coverImage);
    formData.set("gallery", gallery.join(","));

    if (initialData?.id) {
      formData.append("id", initialData.id);
    }

    startTransition(async () => {
      const result = isEdit
        ? await updateProject(formData)
        : await createProject(formData);

      if (result.success) {
        toast.success(result.message);
        router.push("/admin/projects");
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="space-y-6 max-w-4xl pb-20">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/projects"
          className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:text-stone-900 hover:bg-stone-50 transition-colors"
          title="Back to projects"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h2 className="text-2xl font-serif font-bold text-stone-900">{titleLabel}</h2>
          <p className="text-xs text-stone-500">
            Showcase bespoke architectural and residential interior design case studies.
          </p>
        </div>
      </div>

      <Card className="border-stone-200 shadow-2xs">
        <CardHeader>
          <CardTitle className="text-lg font-serif flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-stone-700" />
            Project Details &amp; Narrative
          </CardTitle>
          <CardDescription>
            Specify interior designer attribution, project location, year completed, and editorial story.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title & Slug */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="title" className="text-xs font-semibold text-stone-700">
                  Project Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  name="title"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Minimalist Penthouse Villa"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="slug" className="text-xs font-semibold text-stone-700">
                  URL Slug <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="slug"
                  name="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="minimalist-penthouse-villa"
                  required
                />
              </div>
            </div>

            {/* Designer Name */}
            <div className="space-y-1.5">
              <Label htmlFor="subtitle" className="text-xs font-semibold text-stone-700">
                Interior Designer / Architecture Studio <span className="text-red-500">*</span>
              </Label>
              <Input
                id="subtitle"
                name="subtitle"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="e.g. Studio Lotus Interiors"
                required
              />
            </div>

            {/* Location & Year */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="location" className="text-xs font-semibold text-stone-700">
                  Location <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="location"
                  name="location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Mumbai, India"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="year" className="text-xs font-semibold text-stone-700">
                  Year Completed <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="year"
                  name="year"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="2024"
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-xs font-semibold text-stone-700">
                Case Study Story &amp; Rug Placement <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="description"
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe how custom Knotiq rugs were specified for this residential space..."
                rows={5}
                required
                className="text-xs leading-relaxed"
              />
            </div>

            {/* Cover Image */}
            <div className="space-y-2 border border-stone-200 p-4 rounded-xl bg-stone-50/50">
              <Label className="text-xs font-semibold text-stone-900">
                Hero Cover Image <span className="text-red-500">*</span>
              </Label>
              <ImageUpload
                value={coverImage ? [coverImage] : []}
                disabled={isPending}
                onChange={(url) => {
                  setCoverImage(url);
                  setCoverImageError("");
                }}
                onRemove={() => setCoverImage("")}
              />
              {coverImageError && (
                <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {coverImageError}
                </p>
              )}
            </div>

            {/* Gallery Images */}
            <div className="space-y-2 border border-stone-200 p-4 rounded-xl bg-stone-50/50">
              <Label className="text-xs font-semibold text-stone-900">
                Gallery Interior Shots
              </Label>
              <ImageUpload
                value={gallery}
                disabled={isPending}
                onChange={(url) => setGallery((prev) => [...prev, url])}
                onRemove={(url) => setGallery((prev) => prev.filter((item) => item !== url))}
                onReorder={(newOrder) => setGallery(newOrder)}
              />
            </div>

            {/* Color Theme */}
            <div className="space-y-2">
              <Label htmlFor="colorTheme" className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                <Palette className="h-4 w-4" /> Showcase Card Accent Theme <span className="text-red-500">*</span>
              </Label>
              <Select name="colorTheme" value={colorTheme} onValueChange={setColorTheme} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select a color theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bg-[#1c1917] text-stone-100">
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded bg-[#1c1917] border border-stone-300" />
                      <span>Dark Charcoal</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-[#f5f5f4] text-stone-900">
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded bg-[#f5f5f4] border border-stone-300" />
                      <span>Light Stone</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-[#0f172a] text-blue-50">
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded bg-[#0f172a] border border-stone-300" />
                      <span>Midnight Navy</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-[#2c3328] text-[#e8e8e3]">
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded bg-[#2c3328] border border-stone-300" />
                      <span>Olive Drab</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="bg-[#450a0a] text-stone-100">
                    <div className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded bg-[#450a0a] border border-stone-300" />
                      <span>Royal Burgundy</span>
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
              actionLabel={actionLabel}
              submitButtonId="project-submit-btn"
            />
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
