"use client";

import * as React from "react";
import { Upload, X, FileImage, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MediaUploaderProps {
  value: string[];
  onChange: (urls: string[]) => void;
  maxFiles?: number;
  disabled?: boolean;
}

export function MediaUploader({
  value = [],
  onChange,
  maxFiles = 4,
  disabled = false,
}: MediaUploaderProps) {
  const [isUploading, setIsUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      onChange([...value, data.url]);
    } catch (err: any) {
      setError(err.message || "Failed to upload file.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    // Check file size (e.g. 4MB max)
    if (file.size > 4 * 1024 * 1024) {
      setError("File exceeds 4MB size limit.");
      return;
    }

    handleUpload(file);
  };

  const removeImage = (indexToRemove: number) => {
    onChange(value.filter((_, index) => index !== indexToRemove));
  };

  const triggerSelect = () => {
    if (disabled || isUploading || value.length >= maxFiles) return;
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Media Attachments
        </label>
        <span className="text-xs text-slate-400">
          {value.length}/{maxFiles} images (Max 4MB each)
        </span>
      </div>

      {error && (
        <p className="text-xs font-semibold text-red-500 bg-red-50 border border-red-200/50 rounded-lg p-2.5">
          {error}
        </p>
      )}

      {/* Grid of uploaded images + upload button */}
      <div className="grid grid-cols-4 gap-3">
        {value.map((url, index) => (
          <div
            key={index}
            className="group relative aspect-square rounded-xl border border-slate-200 bg-slate-50 overflow-hidden shadow-2xs"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={`Upload ${index + 1}`}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
            />
            {!disabled && (
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute right-1.5 top-1.5 rounded-full bg-slate-900/60 p-1 text-white hover:bg-slate-900 transition-colors shadow-sm cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}

        {/* Upload Button Box */}
        {value.length < maxFiles && (
          <div
            onClick={triggerSelect}
            className={cn(
              "flex aspect-square flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-white p-3 text-center transition-all duration-150 shadow-2xs cursor-pointer hover:border-accent/40 hover:bg-slate-50/50",
              (disabled || isUploading) && "pointer-events-none opacity-50 bg-slate-50 border-slate-100"
            )}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
              disabled={disabled || isUploading}
            />

            {isUploading ? (
              <Loader2 className="h-5 w-5 animate-spin text-accent" />
            ) : (
              <Upload className="h-5 w-5 text-slate-400 group-hover:text-slate-500" />
            )}
            <span className="mt-1.5 text-[10px] font-semibold text-slate-500">
              {isUploading ? "Uploading..." : "Add Image"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
