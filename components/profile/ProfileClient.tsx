"use client";

import { User, Mail, Phone, Calendar, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ProfileEditForm from "@/components/profile/ProfileEditForm";
import AddressManagement from "@/components/profile/AddressManagement";
import NextImage from "next/image";

interface ProfileClientProps {
    profile: {
        id: string;
        firstName: string;
        lastName: string | null;
        email: string;
        phone: string | null;
        image: string | null;
        role: string;
        emailVerified: Date | null;
        createdAt: Date;
        addresses: any[];
    };
}

export default function ProfileClient({ profile }: ProfileClientProps) {
    const fullName = `${profile.firstName} ${profile.lastName || ""}`.trim();

    return (
        <div className="min-h-screen bg-stone-50 pt-32 pb-16">
            <div className="container mx-auto px-4 lg:px-8 max-w-6xl">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-serif text-stone-900 mb-2">
                        My Profile
                    </h1>
                    <p className="text-stone-600">
                        Manage your personal information and addresses
                    </p>
                </div>

                {/* Profile Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Profile Info */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Profile Card */}
                        <div className="bg-white border border-stone-200 rounded-lg p-6">
                            {/* Profile Picture */}
                            <div className="flex flex-col items-center mb-6">
                                <div className="w-24 h-24 bg-stone-100 rounded-full flex items-center justify-center mb-3">
                                    {profile.image ? (
                                        <NextImage
                                            src={profile.image}
                                            alt={fullName}
                                            width={96}
                                            height={96}
                                            className="w-24 h-24 rounded-full object-cover"
                                        />
                                    ) : (
                                        <User className="w-12 h-12 text-stone-400" />
                                    )}
                                </div>
                                <h2 className="text-xl font-semibold text-stone-900">
                                    {fullName}
                                </h2>
                                <Badge variant="outline" className="mt-2 capitalize">
                                    {profile.role.toLowerCase()}
                                </Badge>
                            </div>

                            <Separator className="my-4" />

                            {/* Contact Info */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-stone-700">
                                    <Mail className="w-4 h-4 shrink-0" />
                                    <div className="text-sm">
                                        <p className="text-xs text-stone-500">Email</p>
                                        <p className="break-all">{profile.email}</p>
                                    </div>
                                </div>

                                {profile.phone && (
                                    <div className="flex items-center gap-3 text-stone-700">
                                        <Phone className="w-4 h-4 shrink-0" />
                                        <div className="text-sm">
                                            <p className="text-xs text-stone-500">Phone</p>
                                            <p>{profile.phone}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center gap-3 text-stone-700">
                                    <Calendar className="w-4 h-4 shrink-0" />
                                    <div className="text-sm">
                                        <p className="text-xs text-stone-500">Member Since</p>
                                        <p>
                                            {new Date(profile.createdAt).toLocaleDateString("en-IN", {
                                                month: "long",
                                                year: "numeric",
                                            })}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <Separator className="my-4" />

                            {/* Edit Profile Button */}
                            <ProfileEditForm profile={profile} />
                        </div>

                        {/* Quick Stats */}
                        <div className="bg-white border border-stone-200 rounded-lg p-6">
                            <h3 className="font-semibold text-stone-900 mb-4">Quick Stats</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-stone-600">Saved Addresses</span>
                                    <Badge variant="secondary">{profile.addresses.length}</Badge>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-stone-600">Email Verified</span>
                                    <Badge
                                        variant={profile.emailVerified ? "default" : "destructive"}
                                        className={profile.emailVerified ? "bg-green-600" : ""}
                                    >
                                        {profile.emailVerified ? "Yes" : "No"}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Addresses */}
                    <div className="lg:col-span-2">
                        <div className="bg-white border border-stone-200 rounded-lg p-6">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-stone-600" />
                                    <h2 className="text-2xl font-serif text-stone-900">
                                        Saved Addresses
                                    </h2>
                                </div>
                            </div>

                            {/* Address Management Component */}
                            <AddressManagement addresses={profile.addresses} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
