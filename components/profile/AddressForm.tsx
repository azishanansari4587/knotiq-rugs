/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useState, useEffect, useMemo } from "react";
import { X, Loader2 } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { addAddress, updateAddress } from "@/actions/profile";
import { toast } from "sonner";
import { Country, State } from "country-state-city"; // Import Library
import PhoneNumber from "../PhoneNumber";

interface AddressFormProps {
    isOpen: boolean;
    onClose: () => void;
    address?: {
        id: string;
        type: string;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        country: string;
        phone: string;
        isDefault: boolean;
    } | null;
}

export default function AddressForm({ isOpen, onClose, address }: AddressFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    
    // Logic ke liye ISO codes store karenge (e.g., 'IN', 'US')
    const [selectedCountryIso, setSelectedCountryIso] = useState("");
    const [selectedStateIso, setSelectedStateIso] = useState("");

    const [formData, setFormData] = useState({
        type: "HOME",
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "India", // Default Name
        phone: "",
        isDefault: false,
    });

    // Saare Countries fetch kar lo
    const countries = useMemo(() => Country.getAllCountries(), []);
    
    // States filter karo based on Selected Country ISO
    const states = useMemo(() => {
        if (!selectedCountryIso) return [];
        return State.getStatesOfCountry(selectedCountryIso);
    }, [selectedCountryIso]);

    useEffect(() => {
        if (address) {
            // Edit Mode: Existing data set karo
            
            // 1. Country ka ISO code dhundo naam se match karke
            const matchedCountry = countries.find(c => c.name === address.country);
            const countryIso = matchedCountry ? matchedCountry.isoCode : "IN";
            setSelectedCountryIso(countryIso);

            // 2. State ka ISO code dhundo (States fetch hone ke baad match hoga)
            // Hum direct naam set kar rahe hain form data mein
            
            setFormData({
                type: address.type,
                street: address.street,
                city: address.city,
                state: address.state, // Naam database se
                zipCode: address.zipCode,
                country: address.country,
                phone: address.phone,
                isDefault: address.isDefault,
            });
        } else {
            // New Address Mode: Reset
            setSelectedCountryIso("IN"); // Default India
            setFormData({
                type: "HOME",
                street: "",
                city: "",
                state: "",
                zipCode: "",
                country: "India",
                phone: "",
                isDefault: false,
            });
        }
    }, [address, isOpen, countries]);

    // Handle Country Change
    const handleCountryChange = (isoCode: string) => {
        const countryData = Country.getCountryByCode(isoCode);
        setSelectedCountryIso(isoCode);
        setFormData({ 
            ...formData, 
            country: countryData?.name || "", 
            state: "" // Country change hone pe state reset karo
        });
    };

    // Handle State Change
    const handleStateChange = (isoCode: string) => {
        // State list me se naam dhundo
        const stateData = State.getStateByCodeAndCountry(isoCode, selectedCountryIso);
        setSelectedStateIso(isoCode);
        setFormData({ ...formData, state: stateData?.name || "" });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!formData.street || !formData.city || !formData.state || !formData.zipCode || !formData.phone) {
            toast.error("Please fill all required fields");
            return;
        }

        setIsLoading(true);
        try {
            let result;
            if (address) {
                result = await updateAddress(address.id, formData);
            } else {
                result = await addAddress(formData);
            }

            if (result.success) {
                toast.success(result.message || "Address saved successfully");
                onClose();
            } else {
                toast.error(result.error || "Failed to save address");
            }
        } catch (error) {
            toast.error("Something went wrong");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-300">
                <div className="sticky top-0 bg-white border-b border-stone-200 p-6 flex items-center justify-between z-10">
                    <h2 className="text-2xl font-serif text-stone-900">
                        {address ? "Edit Address" : "Add New Address"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-stone-400 hover:text-stone-600 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Address Type */}
                    <div className="space-y-2">
                        <Label htmlFor="type">Address Type *</Label>
                        <Select
                            value={formData.type}
                            onValueChange={(value) => setFormData({ ...formData, type: value })}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="HOME">Home</SelectItem>
                                <SelectItem value="WORK">Work</SelectItem>
                                <SelectItem value="OTHER">Other</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Street Address */}
                    <div className="space-y-2">
                        <Label htmlFor="street">Street Address *</Label>
                        <Input
                            id="street"
                            value={formData.street}
                            onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                            placeholder="House/Flat No., Building Name, Street"
                            required
                        />
                    </div>

                    {/* Country (Changed to Dropdown) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="country">Country *</Label>
                            <Select
                                value={selectedCountryIso}
                                onValueChange={handleCountryChange}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Country" />
                                </SelectTrigger>
                                <SelectContent>
                                    {countries.map((country) => (
                                        <SelectItem key={country.isoCode} value={country.isoCode}>
                                            {country.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* State (Changed to Dropdown) */}
                        <div className="space-y-2">
                            <Label htmlFor="state">State *</Label>
                            <Select
                                value={states.find(s => s.name === formData.state)?.isoCode || ""}
                                onValueChange={handleStateChange}
                                disabled={!selectedCountryIso || states.length === 0}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder={states.length === 0 ? "No states found" : "Select State"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {states.length > 0 ? (
                                        states.map((state) => (
                                            <SelectItem key={state.isoCode} value={state.isoCode}>
                                                {state.name}
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem value="none" disabled>No states available</SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* City and ZIP Code */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="city">City *</Label>
                            <Input
                                id="city"
                                value={formData.city}
                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                placeholder="City"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="zipCode">ZIP / PIN Code *</Label>
                            <Input
                                id="zipCode"
                                value={formData.zipCode}
                                onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                                placeholder="Zip Code"
                                required
                            />
                        </div>
                    </div>

                    {/* Phone */}
                    <PhoneNumber
                        value={formData.phone}
                        onChange={(event) =>
                            setFormData((prev) => ({ ...prev, phone: event.target.value }))
                        }
                        // disabled={isLoading}
                    />


                    {/* Set as Default */}
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="isDefault"
                            checked={formData.isDefault}
                            onCheckedChange={(checked) =>
                                setFormData({ ...formData, isDefault: checked as boolean })
                            }
                        />
                        <Label
                            htmlFor="isDefault"
                            className="text-sm font-normal cursor-pointer"
                        >
                            Set as default address
                        </Label>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isLoading}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 bg-stone-900 hover:bg-stone-800"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                "Save Address"
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}