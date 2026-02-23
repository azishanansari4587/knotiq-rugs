/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState } from "react";
import { MapPin, Phone, Trash2, Edit, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { deleteAddress, setDefaultAddress } from "@/actions/profile";
import { toast } from "sonner";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface AddressCardProps {
    address: {
        id: string;
        type: string;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
        phone: string;
        isDefault: boolean;
    };
    onEdit: () => void;
}

export default function AddressCard({ address, onEdit }: AddressCardProps) {
    const [isDeleting, setIsDeleting] = useState(false);
    const [isSettingDefault, setIsSettingDefault] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            const result = await deleteAddress(address.id);
            if (result.success) {
                toast.success(result.message || "Address deleted");
                setShowDeleteDialog(false);
            } else {
                toast.error(result.error || "Failed to delete address");
                setIsDeleting(false);
            }
        } catch (error) {
            toast.error("Something went wrong");
            setIsDeleting(false);
        }
    };

    const handleSetDefault = async () => {
        if (address.isDefault) return;

        setIsSettingDefault(true);
        try {
            const result = await setDefaultAddress(address.id);
            if (result.success) {
                toast.success(result.message || "Default address updated");
            } else {
                toast.error(result.error || "Failed to update default address");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsSettingDefault(false);
        }
    };

    return (
        <>
            <div className="bg-white border border-stone-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Badge
                            variant={address.isDefault ? "default" : "outline"}
                            className={address.isDefault ? "bg-stone-900" : ""}
                        >
                            {address.type}
                        </Badge>
                        {address.isDefault && (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">
                                <Check className="w-3 h-3 mr-1" />
                                Default
                            </Badge>
                        )}
                    </div>

                    <div className="flex gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onEdit}
                            className="text-stone-600 hover:text-stone-900"
                        >
                            <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setShowDeleteDialog(true)}
                            className="text-stone-600 hover:text-red-600"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                </div>

                {/* Address Details */}
                <div className="space-y-2 mb-4">
                    <div className="flex items-start gap-2 text-stone-700">
                        <MapPin className="w-4 h-4 mt-1 shrink-0" />
                        <div className="text-sm">
                            <p>{address.street}</p>
                            <p>
                                {address.city}, {address.state} {address.zipCode}
                            </p>
                            <p>{address.country}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-stone-700">
                        <Phone className="w-4 h-4 shrink-0" />
                        <p className="text-sm">{address.phone}</p>
                    </div>
                </div>

                {/* Set as Default Button */}
                {!address.isDefault && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSetDefault}
                        disabled={isSettingDefault}
                        className="w-full"
                    >
                        {isSettingDefault ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Setting...
                            </>
                        ) : (
                            "Set as Default"
                        )}
                    </Button>
                )}
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Address</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this address? This action cannot be
                            undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            disabled={isDeleting}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {isDeleting ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                "Delete"
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
