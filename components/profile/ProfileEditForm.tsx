/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { Edit, Loader2, X, Camera, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateUserProfileInfo } from "@/actions/profile";
import { toast } from "sonner";
import PhoneNumber from "../PhoneNumber";
import Image from "next/image";

interface ProfileEditFormProps {
    profile: {
        firstName: string;
        lastName: string | null;
        phone: string | null;
        image: string | null;
    };
}

export default function ProfileEditForm({ profile }: ProfileEditFormProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isUploadingImage, setIsUploadingImage] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(profile.image);
    const [formData, setFormData] = useState({
        firstName: profile.firstName,
        lastName: profile.lastName || "",
        phone: profile.phone || "",
    });

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith("image/")) {
                toast.error("Please select an image file");
                return;
            }

            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                toast.error("Image size should be less than 5MB");
                return;
            }

            setSelectedFile(file);
            // Create preview URL
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const uploadToCloudinary = async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", "splendid_preset");

        try {
            const response = await fetch(
                `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
                {
                    method: "POST",
                    body: formData,
                }
            );

            if (!response.ok) {
                throw new Error("Upload failed");
            }

            const data = await response.json();
            return data.secure_url;
        } catch (error) {
            console.error("Cloudinary upload error:", error);
            throw error;
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.firstName.trim()) {
            toast.error("First name is required");
            return;
        }

        setIsLoading(true);

        try {
            let imageUrl = previewUrl;

            // Step 1: Upload image to Cloudinary if a new file is selected
            if (selectedFile) {
                setIsUploadingImage(true);
                toast.loading("Uploading image...", { id: "image-upload" });

                try {
                    imageUrl = await uploadToCloudinary(selectedFile);
                    toast.success("Image uploaded successfully", { id: "image-upload" });
                } catch (error) {
                    toast.error("Failed to upload image", { id: "image-upload" });
                    setIsUploadingImage(false);
                    setIsLoading(false);
                    return;
                }

                setIsUploadingImage(false);
            }

            // Step 2: Update profile with all data including image URL
            const result = await updateUserProfileInfo({
                firstName: formData.firstName,
                lastName: formData.lastName || undefined,
                phone: formData.phone || undefined,
                image: imageUrl || undefined,
            });

            if (result.success) {
                toast.success(result.message || "Profile updated successfully");
                setIsEditing(false);
                setSelectedFile(null);
                // Refresh the page to show updated data
                window.location.reload();
            } else {
                toast.error(result.error || "Failed to update profile");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            firstName: profile.firstName,
            lastName: profile.lastName || "",
            phone: profile.phone || "",
        });
        setSelectedFile(null);
        setPreviewUrl(profile.image);
        setIsEditing(false);
    };

    if (!isEditing) {
        return (
            <Button
                onClick={() => setIsEditing(true)}
                className="w-full bg-stone-900 hover:bg-stone-800"
            >
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
            </Button>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={handleCancel}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md animate-in fade-in zoom-in duration-300">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-stone-200">
                    <h2 className="text-xl font-serif text-stone-900">Edit Profile</h2>
                    <button
                        onClick={handleCancel}
                        className="text-stone-400 hover:text-stone-600 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Profile Picture Upload */}
                    <div className="flex flex-col items-center mb-4">
                        <div className="relative group">
                            <div className="w-24 h-24 rounded-full overflow-hidden bg-stone-100 flex items-center justify-center">
                                {previewUrl ? (
                                    <Image
                                        src={previewUrl}
                                        alt="Profile"
                                        width={96}
                                        height={96}
                                        className="w-full h-full object-cover"
                                        unoptimized
                                    />
                                ) : (
                                    <User className="w-12 h-12 text-stone-400" />
                                )}
                            </div>

                            {/* Camera Icon Overlay */}
                            <label
                                htmlFor="profile-image"
                                className="absolute bottom-0 right-0 bg-stone-900 hover:bg-stone-800 text-white p-2 rounded-full cursor-pointer transition-colors shadow-lg"
                            >
                                <Camera className="w-4 h-4" />
                                <input
                                    id="profile-image"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileSelect}
                                    className="hidden"
                                    disabled={isLoading}
                                />
                            </label>
                        </div>
                        <p className="text-xs text-stone-500 mt-2">
                            Click camera icon to change photo
                        </p>
                    </div>

                    {/* First Name */}
                    <div className="space-y-2">
                        <Label htmlFor="firstName">First Name *</Label>
                        <Input
                            id="firstName"
                            value={formData.firstName}
                            onChange={(e) =>
                                setFormData({ ...formData, firstName: e.target.value })
                            }
                            placeholder="Enter first name"
                            required
                            disabled={isLoading}
                        />
                    </div>

                    {/* Last Name */}
                    <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                            id="lastName"
                            value={formData.lastName}
                            onChange={(e) =>
                                setFormData({ ...formData, lastName: e.target.value })
                            }
                            placeholder="Enter last name"
                            disabled={isLoading}
                        />
                    </div>

                    {/* Phone */}
                    <PhoneNumber
                        value={formData.phone}
                        onChange={(event) =>
                            setFormData((prev) => ({ ...prev, phone: event.target.value }))
                        }
                        // disabled={isLoading}
                    />

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancel}
                            disabled={isLoading}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading || isUploadingImage}
                            className="flex-1 bg-stone-900 hover:bg-stone-800"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    {isUploadingImage ? "Uploading..." : "Saving..."}
                                </>
                            ) : (
                                "Save Changes"
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
