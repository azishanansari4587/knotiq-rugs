/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Trash, UploadCloud } from "lucide-react"; // Icons import
import { CldUploadWidget } from "next-cloudinary";
import Link from "next/link";

interface FileUploadProps {
  disabled?: boolean;
  onChange: (value: string) => void;
  onRemove: (value: string) => void;
  value: string; // PDF sirf ek URL string hoga
}

export default function FileUpload({
  disabled,
  onChange,
  onRemove,
  value,
}: FileUploadProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  const onUpload = (result: any) => {
    // PDF ka URL parent ko bhej do
    onChange(result.info.secure_url);
  };

  return (
    <div>
      {/* --- PREVIEW SECTION (Agar PDF uploaded hai) --- */}
      {value && (
        <div className="mb-4 flex items-center p-4 w-full max-w-md bg-stone-50 border border-stone-200 rounded-md shadow-sm">
            <FileText className="h-10 w-10 text-red-500 mr-4" />
            <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium text-stone-900 truncate">
                    PDF Document Uploaded
                </p>
                <Link 
                    href={value} 
                    target="_blank" 
                    className="text-xs text-blue-600 hover:underline truncate block"
                >
                    View PDF
                </Link>
            </div>
            
            {/* DELETE BUTTON */}
            <Button
                type="button"
                onClick={() => onRemove(value)}
                variant="ghost"
                size="icon"
                className="ml-2 text-stone-500 hover:text-red-600"
            >
                <Trash className="h-5 w-5" />
            </Button>
        </div>
      )}

      {/* --- UPLOAD BUTTON (Cloudinary) --- */}
      {/* Agar value nahi hai tabhi upload button dikhayenge */}
      {!value && (
          <CldUploadWidget
            onSuccess={onUpload}
            uploadPreset="splendid_preset" // Apna preset name check karlena
            options={{
              maxFiles: 1, // Sirf 1 PDF allow karenge
              resourceType: "auto", // ⚠️ IMPORTANT: Taaki Cloudinary PDF detect kar sake
              clientAllowedFormats: ["pdf"], // Sirf PDF files allow hongi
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
                  variant="outline"
                  onClick={onClick}
                  className="border-dashed border-2 border-stone-300 bg-stone-50 hover:bg-stone-100 text-stone-600 w-full py-8 h-auto flex flex-col gap-2"
                >
                  <UploadCloud className="h-8 w-8 text-stone-400" />
                  <span>Click to Upload PDF Catalogue</span>
                  <span className="text-xs font-normal text-stone-400">(PDF files only)</span>
                </Button>
              );
            }}
          </CldUploadWidget>
      )}
    </div>
  );
}