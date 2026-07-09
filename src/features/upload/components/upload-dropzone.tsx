"use client";

import { useRef } from "react";
import { m, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  FileSpreadsheet,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";

import { Button, Progress } from "@/components/ui";
import { UPLOAD_CONSTANTS } from "../config/constants";
import { formatFileSize } from "../utils/file-validation";
import type { useFileUpload } from "../hooks/use-file-upload";

type UploadDropzoneProps = ReturnType<typeof useFileUpload>;

export function UploadDropzone({
  file,
  summary,
  error,
  uploadProgress,
  isUploading,
  isDragging,
  inputRef,
  handleInputChange,
  handleDrop,
  handleDragOver,
  handleDragLeave,
  removeFile,
  replaceFile,
  openFilePicker,
}: UploadDropzoneProps) {
  const dropzoneRef = useRef<HTMLDivElement>(null);

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept={UPLOAD_CONSTANTS.acceptAttribute}
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Upload CSV or Excel file"
      />

      <AnimatePresence>
        {error && (
          <m.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{error.message}</p>
          </m.div>
        )}
      </AnimatePresence>

      {!file ? (
        <m.div
          ref={dropzoneRef}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openFilePicker();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Drag and drop zone for file upload"
          animate={{
            scale: isDragging ? 1.02 : 1,
            borderColor: isDragging
              ? "hsl(var(--primary) / 0.5)"
              : "hsl(0 0% 100% / 0.08)",
          }}
          transition={{ duration: 0.2 }}
          className="glass-panel flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition-shadow hover:shadow-glow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={openFilePicker}
        >
          <m.div
            animate={{ y: isDragging ? -4 : 0 }}
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/20"
          >
            <Upload className="h-8 w-8 text-primary" aria-hidden="true" />
          </m.div>

          <h3 className="mt-6 text-lg font-semibold tracking-tight">
            Drag & drop your file here
          </h3>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            or click to browse from your computer
          </p>

          <Button
            type="button"
            className="mt-6"
            onClick={(e) => {
              e.stopPropagation();
              openFilePicker();
            }}
          >
            Browse Files
          </Button>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground">
            <span>CSV, XLS, XLSX</span>
            <span aria-hidden="true">·</span>
            <span>Max {UPLOAD_CONSTANTS.maxFileSizeLabel}</span>
          </div>
        </m.div>
      ) : (
        <m.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel rounded-2xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
              <FileSpreadsheet className="h-6 w-6 text-primary" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{file.name}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {formatFileSize(file.size)}
                {summary && (
                  <span className="ml-2 text-success">· Ready</span>
                )}
              </p>

              {(isUploading || uploadProgress < 100) && (
                <div className="mt-4">
                  <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-1.5" />
                </div>
              )}
            </div>
            <div className="flex shrink-0 gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={replaceFile}
                aria-label="Replace file"
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={removeFile}
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </m.div>
      )}
    </div>
  );
}
