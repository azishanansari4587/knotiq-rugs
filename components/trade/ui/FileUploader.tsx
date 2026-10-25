"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, X } from "lucide-react";

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  onFileRemove?: () => void;
  accept?: string;
  maxSizeMb?: number;
  label?: string;
  helperText?: string;
  isUploading?: boolean;
  uploadProgress?: number;
  selectedFile?: File | null;
  className?: string;
}

export function FileUploader({
  onFileSelect,
  onFileRemove,
  accept = ".pdf,.jpg,.jpeg,.png,.webp",
  maxSizeMb = 10,
  label = "Upload Document or Verification Proof",
  helperText = "Accepted: PDF, JPG, PNG, WEBP up to 10MB",
  isUploading = false,
  uploadProgress,
  selectedFile,
  className = "",
}: FileUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndPass = (file: File) => {
    setErrorMessage(null);
    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > maxSizeMb) {
      setErrorMessage(`File size (${sizeMb.toFixed(1)}MB) exceeds maximum limit of ${maxSizeMb}MB.`);
      return;
    }

    const acceptedTypes = accept
      .split(",")
      .map((ext) => ext.trim().toLowerCase().replace(".", ""));
    const fileExt = file.name.split(".").pop()?.toLowerCase();

    if (fileExt && !acceptedTypes.includes(fileExt) && !accept.includes(file.type)) {
      setErrorMessage(`File format .${fileExt} is not permitted. Allowed: ${accept}`);
      return;
    }

    onFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndPass(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndPass(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setErrorMessage(null);
    if (onFileRemove) onFileRemove();
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
          {label}
        </label>
      )}

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-all ${
          isDragOver
            ? "border-amber-500 bg-amber-50/50 dark:bg-amber-950/20"
            : selectedFile
            ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/15"
            : "border-stone-200 dark:border-stone-700 hover:border-stone-400 dark:hover:border-stone-600 bg-stone-50/50 dark:bg-stone-900/40"
        }`}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            fileInputRef.current?.click();
          }
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
          disabled={isUploading}
        />

        {selectedFile ? (
          <div className="flex items-center justify-between gap-3 text-left">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-stone-900 dark:text-stone-100 truncate">
                  {selectedFile.name}
                </p>
                <p className="text-[10px] text-stone-500 dark:text-stone-400 font-mono">
                  {(selectedFile.size / 1024).toFixed(0)} KB &bull; Ready
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRemove}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              aria-label="Remove selected file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 mx-auto flex items-center justify-center">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-stone-800 dark:text-stone-200">
                <span className="text-amber-700 dark:text-amber-400 font-semibold underline underline-offset-2">
                  Click to browse
                </span>{" "}
                or drag & drop here
              </p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                {helperText}
              </p>
            </div>
          </div>
        )}

        {/* Upload Progress Bar */}
        {isUploading && (
          <div className="mt-3">
            <div className="w-full h-1.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-600 transition-all duration-300"
                style={{ width: `${uploadProgress ?? 65}%` }}
              />
            </div>
            <p className="text-[10px] text-amber-700 dark:text-amber-400 mt-1 font-mono text-right">
              Uploading... {uploadProgress ? `${uploadProgress}%` : ""}
            </p>
          </div>
        )}
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
