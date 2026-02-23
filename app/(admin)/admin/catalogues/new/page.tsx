/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Upload, FileText } from "lucide-react";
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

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
        <div className="flex-col">
            <div className="flex-1 space-y-4 p-8 pt-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/admin/catalogues">
                        <Button variant="outline" size="icon" className="border-stone-300">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h2 className="text-3xl font-serif font-medium text-stone-900">Add New Catalogue</h2>
                        <p className="text-stone-500 mt-1">Create a new product catalogue with PDF.</p>
                    </div>
                </div>

                <Separator className="bg-stone-200" />

                {/* Form */}
                <Card className="border-stone-200 shadow-sm max-w-7xl">
                    <CardHeader>
                        <CardTitle className="text-stone-900">Catalogue Details</CardTitle>
                        <CardDescription className="text-stone-500">
                            Fill in the information below to create a new catalogue.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Title */}
                            <div className="space-y-2">
                                <Label htmlFor="title" className="text-stone-700">
                                    Title <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="2024 Luxury Rug Collection"
                                    required
                                    className="border-stone-200 focus:border-stone-400"
                                />
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label htmlFor="description" className="text-stone-700">
                                    Description <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Explore our latest collection of handcrafted luxury rugs..."
                                    rows={4}
                                    required
                                    className="border-stone-200 focus:border-stone-400"
                                />
                            </div>

                            {/* Cover Image URL */}
                            <div className="space-y-2">
                                <Label htmlFor="coverImage" className="text-stone-700">
                                    Cover Image URL <span className="text-red-500">*</span>
                                </Label>
                                <ImageUpload
                                    value={formData.coverImage ? [formData.coverImage] : []} // Array expect karta hai
                                    disabled={isPending}
                                    onChange={(url) => setFormData({ ...formData, coverImage: url })}
                                    onRemove={() => setFormData({ ...formData, coverImage: "" })}
                                />
                                <input type="hidden" name="coverImage" value={formData.coverImage} />
                                {/* <Input
                                    id="coverImage"
                                    type="url"
                                    value={formData.coverImage}
                                    onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                                    placeholder="https://example.com/images/catalogue-cover.jpg"
                                    required
                                    className="border-stone-200 focus:border-stone-400"
                                /> */}
                                <p className="text-xs text-stone-500">
                                    Upload image to Cloudinary and paste the URL here
                                </p>
                            </div>

                            {/* PDF URL */}
                            <div className="space-y-2">
                                <Label htmlFor="pdfUrl" className="text-stone-700 flex items-center gap-2">
                                    <FileText className="h-4 w-4" />
                                    PDF File URL <span className="text-red-500">*</span>
                                </Label>
                                <FileUpload
                                    value={formData.pdfUrl} // String expect karta hai
                                    disabled={isPending}
                                    onChange={(url) => setFormData({ ...formData, pdfUrl: url })}
                                    onRemove={() => setFormData({ ...formData, pdfUrl: "" })}
                                />
                                <input type="hidden" name="pdfUrl" value={formData.pdfUrl} />
                                {/* <Input
                                    id="pdfUrl"
                                    type="url"
                                    value={formData.pdfUrl}
                                    onChange={(e) => setFormData({ ...formData, pdfUrl: e.target.value })}
                                    placeholder="https://example.com/catalogues/2024-collection.pdf"
                                    required
                                    className="border-stone-200 focus:border-stone-400"
                                /> */}
                                <p className="text-xs text-stone-500">
                                    Upload PDF to Cloudinary/storage and paste the URL here
                                </p>
                            </div>

                            {/* Status */}
                            <div className="space-y-2">
                                <Label htmlFor="status" className="text-stone-700">
                                    Status <span className="text-red-500">*</span>
                                </Label>
                                <Select value={status} onValueChange={(value: any) => setStatus(value)}>
                                    <SelectTrigger className="border-stone-200">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="DRAFT">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-yellow-500" />
                                                Draft
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="PUBLISHED">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                                Published
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="ARCHIVED">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-stone-500" />
                                                Archived
                                            </div>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-stone-500">
                                    Only published catalogues will be visible to customers
                                </p>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-4 pt-4">
                                <Button
                                    type="submit"
                                    disabled={isPending}
                                    className="bg-stone-900 hover:bg-stone-800 text-white"
                                >
                                    {isPending ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Creating...
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="mr-2 h-4 w-4" />
                                            Create Catalogue
                                        </>
                                    )}
                                </Button>
                                <Link href="/admin/catalogues">
                                    <Button type="button" variant="outline" className="border-stone-300">
                                        Cancel
                                    </Button>
                                </Link>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
