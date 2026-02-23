"use client";

import { User, Mail, Phone, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface ProfileInfoProps {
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
    };
}

export default function ProfileInfo({ profile }: ProfileInfoProps) {
    const fullName = `${profile.firstName} ${profile.lastName || ""}`.trim();

    return (
        <div className="space-y-6">
            {/* Profile Card */}
            <div className="bg-white border border-stone-200 rounded-lg p-6">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center">
                        <User className="w-8 h-8 text-stone-600" />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-stone-900">
                            {fullName}
                        </h2>
                        <Badge variant="outline" className="mt-1">
                            {profile.role}
                        </Badge>
                    </div>
                </div>

                <Separator className="my-4" />

                <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                        <Mail className="w-4 h-4 text-stone-500" />
                        <span className="text-stone-900">{profile.email}</span>
                    </div>
                    {profile.phone && (
                        <div className="flex items-center gap-3 text-sm">
                            <Phone className="w-4 h-4 text-stone-500" />
                            <span className="text-stone-900">{profile.phone}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-3 text-sm">
                        <Calendar className="w-4 h-4 text-stone-500" />
                        <span className="text-stone-600">
                            Member since{" "}
                            {new Date(profile.createdAt).toLocaleDateString("en-IN", {
                                month: "long",
                                year: "numeric",
                            })}
                        </span>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white border border-stone-200 rounded-lg p-6">
                <h3 className="font-semibold text-stone-900 mb-4">Account Status</h3>
                <div className="space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-stone-600">Email Verified</span>
                        <Badge variant={profile.emailVerified ? "default" : "secondary"}>
                            {profile.emailVerified ? "Yes" : "No"}
                        </Badge>
                    </div>
                </div>
            </div>
        </div>
    );
}
