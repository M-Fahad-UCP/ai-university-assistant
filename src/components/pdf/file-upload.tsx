"use client";

import { useState, useCallback } from "react";
import { Upload, File, X, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/utils";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { PDFUploadResponse } from "@/types";

interface FileUploadProps {
  onUploadSuccess?: (result: PDFUploadResponse) => void;
}

type UploadState = "idle" | "uploading" | "success" | "error";

export function FileUpload({ onUploadSuccess }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [progress, setProgress] = useState(0);

  const validateFile = (file: File): string | null => {
    if (!file.name.toLowerCase().endsWith(".pdf")) return "Only PDF files are supported";
    if (file.size > 10 * 1024 * 1024) return "File must be under 10 MB";
    return null;
  };

  const handleFile = useCallback((file: File) => {
    const error = validateFile(file);
    if (error) {
      toast.error(error);
      return;
    }
    setSelectedFile(file);
    setUploadState("idle");
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || uploadState === "uploading") return;

    setUploadState("uploading");
    setProgress(0);

    const formData = new FormData();
    formData.append("file", selectedFile);

    // Simulate progress (actual upload is a single POST)
    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 10, 85));
    }, 200);

    try {
      const response = await fetch("/api/pdf", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error ?? "Upload failed");
      }

      const result: PDFUploadResponse = await response.json();
      setUploadState("success");
      toast.success(`"${selectedFile.name}" processed — ${result.chunkCount} chunks created`);
      onUploadSuccess?.(result);
    } catch (error) {
      clearInterval(progressInterval);
      setUploadState("error");
      toast.error((error as Error).message ?? "Upload failed");
    }
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={cn(
          "relative border-2 border-dashed rounded-xl p-8 text-center transition-all",
          dragActive
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-muted/50",
          "cursor-pointer"
        )}
        onClick={() => document.getElementById("file-input")?.click()}
      >
        <input
          id="file-input"
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={handleInputChange}
        />
        <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
        <p className="text-sm font-medium">Drop your PDF here or click to browse</p>
        <p className="text-xs text-muted-foreground mt-1">Supports PDF files up to 10 MB</p>
      </div>

      {/* Selected file preview */}
      {selectedFile && (
        <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
          <File className="w-8 h-8 text-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{selectedFile.name}</p>
            <p className="text-xs text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
          </div>

          {uploadState === "success" && (
            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
          )}
          {uploadState === "error" && (
            <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
          )}
          {uploadState === "idle" && (
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Progress bar */}
      {uploadState === "uploading" && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Extracting text...</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Upload button */}
      {selectedFile && uploadState !== "success" && (
        <Button
          onClick={handleUpload}
          disabled={uploadState === "uploading"}
          className="w-full"
        >
          {uploadState === "uploading" ? "Processing..." : "Upload & Process PDF"}
        </Button>
      )}
    </div>
  );
}
