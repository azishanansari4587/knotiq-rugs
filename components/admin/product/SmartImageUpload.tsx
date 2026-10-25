/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { CldUploadWidget } from "next-cloudinary";
import { useEffect, useState } from "react";
import { ImagePlus, Trash } from "lucide-react";
import Image from "next/image";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface SmartImageUploadProps {
    disabled?: boolean;
    onChange: (value: string) => void;
    onRemove: (value: string) => void;
    onColorUpdate: (url: string, color: string | null) => void;
    value: { url: string; color?: string | null }[];
    colors: string[]; // List of available color values (e.g. ["Red", "Blue"])
}

export default function SmartImageUpload({
    disabled,
    onChange,
    onRemove,
    onColorUpdate,
    value,
    colors = [],
}: SmartImageUploadProps) {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) {
        return null;
    }

    const onUpload = (result: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
        onChange(result.info.secure_url);
    };

    return (
        <div>
            <div className="mb-4 flex flex-wrap gap-4">
                {value.map((item) => (
                    <div
                        key={item.url}
                        className="relative w-50 flex flex-col gap-2"
                    >
                        <div className="relative w-50 h-50 rounded-md overflow-hidden border">
                            <div className="z-10 absolute top-2 right-2">
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => onRemove(item.url)}
                                    className="h-7 w-7"
                                    disabled={disabled}
                                >
                                    <Trash className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                            <Image fill className="object-cover" alt="Image" src={item.url} />
                        </div>

                        {/* Color Selector */}
                        <Select
                            disabled={disabled}
                            onValueChange={(val) => onColorUpdate(item.url, val === "all" ? null : val)}
                            value={item.color || "all"}
                        >
                            <SelectTrigger className="w-full h-8 text-xs">
                                <SelectValue placeholder="Assign Color" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">General (All)</SelectItem>
                                {colors.map((color) => (
                                    <SelectItem key={color} value={color}>
                                        {color}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                ))}
            </div>
            <CldUploadWidget
                onSuccess={onUpload}
                uploadPreset="splendid_preset"
                options={{
                    multiple: true,
                    maxFiles: 10,
                }}
            >
                {({ open }) => {
                    const onClick = () => {
                        open();
                    };

                    return (
                        <Button
                            type="button"
                            disabled={disabled}
                            variant="secondary"
                            onClick={onClick}
                        >
                            <ImagePlus className="mr-2 h-4 w-4" />
                            Upload Images
                        </Button>
                    );
                }}
            </CldUploadWidget>
        </div>
    );
}
