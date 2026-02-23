"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import AddressCard from "./AddressCard";
import AddressForm from "./AddressForm";

interface Address {
    id: string;
    type: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    phone: string;
    isDefault: boolean;
}

interface AddressManagementProps {
    addresses: Address[];
}

export default function AddressManagement({ addresses }: AddressManagementProps) {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);

    const handleAddNew = () => {
        setEditingAddress(null);
        setIsFormOpen(true);
    };

    const handleEdit = (address: Address) => {
        setEditingAddress(address);
        setIsFormOpen(true);
    };

    const handleCloseForm = () => {
        setIsFormOpen(false);
        setEditingAddress(null);
    };

    return (
        <>
            {/* Add New Address Button */}
            <Button
                onClick={handleAddNew}
                className="w-full mb-6 bg-stone-900 hover:bg-stone-800"
            >
                <Plus className="w-4 h-4 mr-2" />
                Add New Address
            </Button>

            {/* Addresses Grid */}
            {addresses.length === 0 ? (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Plus className="w-8 h-8 text-stone-400" />
                    </div>
                    <h3 className="text-lg font-medium text-stone-900 mb-2">
                        No addresses saved
                    </h3>
                    <p className="text-stone-600 mb-4">
                        Add your first address to get started
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((address) => (
                        <AddressCard
                            key={address.id}
                            address={address}
                            onEdit={() => handleEdit(address)}
                        />
                    ))}
                </div>
            )}

            {/* Address Form Modal */}
            <AddressForm
                isOpen={isFormOpen}
                onClose={handleCloseForm}
                address={editingAddress}
            />
        </>
    );
}
