"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  Check,
  CloudUpload,
  Copy,
  Loader2,
  Trash2,
} from "lucide-react";

interface CloudinaryUploaderProps {
  folder?: string;
  value: string;
  publicId?: string;
  onChange: (url: string, publicId: string) => void;
  label?: string;
}

export default function CloudinaryUploader({
  folder = "hospil/uploads",
  value,
  publicId = "",
  onChange,
  label = "Upload Image to Cloudinary",
}: CloudinaryUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleFile(file: File) {
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }
      onChange(data.image.url, data.image.publicId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove() {
    if (publicId) {
      await fetch(`/api/upload?publicId=${encodeURIComponent(publicId)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
    onChange("", "");
  }

  function handleCopy() {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700">
        {label}
      </label>

      {value ? (
        <div className="rounded-2xl border border-slate-200 p-3 bg-slate-50 flex items-center gap-4">
          <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0">
            <Image
              src={value}
              alt="Uploaded preview"
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs font-semibold text-teal-700">
              Hosted on Cloudinary
            </p>
            <p className="text-[11px] text-slate-500 truncate">{value}</p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-teal-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copied ? "Copied" : "Copy URL"}
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 text-xs font-medium text-red-600 hover:bg-red-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
          className="cursor-pointer rounded-2xl border-2 border-dashed border-slate-300 hover:border-teal-500 bg-slate-50 hover:bg-teal-50/40 p-6 text-center transition-colors"
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          {uploading ? (
            <div className="flex flex-col items-center gap-2 text-teal-700">
              <Loader2 className="w-7 h-7 animate-spin" />
              <p className="text-xs font-semibold">Uploading to Cloudinary...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-slate-600">
              <CloudUpload className="w-7 h-7 text-teal-600" />
              <p className="text-xs font-semibold text-slate-800">
                Click or drag an image here
              </p>
              <p className="text-[11px] text-slate-500">
                PNG, JPG, WEBP up to 10MB · Folder: <code>{folder}</code>
              </p>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
