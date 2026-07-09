"use client";

import { useCallback, useRef, useState } from "react";

import {
  buildFileSummaryFromParsed,
  isParseError,
  parseUploadFile,
} from "@/services/data-processing";
import type { CleanDataset } from "@/services/data-processing/types";

import type { FileSummary, FileValidationError } from "../types";
import { validateUploadFile } from "../utils/file-validation";

export function useFileUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<FileSummary | null>(null);
  const [cleanDataset, setCleanDataset] = useState<CleanDataset | null>(null);
  const [error, setError] = useState<FileValidationError | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const parseIdRef = useRef(0);

  const clearProgressTimer = useCallback(() => {
    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  }, []);

  const startProgressAnimation = useCallback(() => {
    clearProgressTimer();
    setIsUploading(true);
    setUploadProgress(0);

    progressTimerRef.current = setInterval(() => {
      setUploadProgress((prev) => (prev >= 90 ? prev : prev + 6));
    }, 100);
  }, [clearProgressTimer]);

  const finishProgress = useCallback(() => {
    clearProgressTimer();
    setUploadProgress(100);
    setTimeout(() => {
      setIsUploading(false);
    }, 300);
  }, [clearProgressTimer]);

  const processFile = useCallback(
    async (selected: File) => {
      const validationError = validateUploadFile(selected);
      if (validationError) {
        setError(validationError);
        setFile(null);
        setSummary(null);
        setCleanDataset(null);
        setUploadProgress(0);
        return;
      }

      const parseId = ++parseIdRef.current;
      setError(null);
      setFile(selected);
      setSummary(null);
      setCleanDataset(null);
      startProgressAnimation();

      try {
        const parsed = await parseUploadFile(selected);
        if (parseId !== parseIdRef.current) return;

        setCleanDataset(parsed.dataset);
        setSummary(buildFileSummaryFromParsed(parsed));
        finishProgress();
      } catch (caught) {
        if (parseId !== parseIdRef.current) return;

        clearProgressTimer();
        setIsUploading(false);
        setUploadProgress(0);
        setFile(null);
        setSummary(null);
        setCleanDataset(null);

        if (isParseError(caught)) {
          setError({ code: caught.code, message: caught.message });
        } else {
          setError({
            code: "unknown",
            message: "An unexpected error occurred while processing the file.",
          });
        }
      }
    },
    [clearProgressTimer, finishProgress, startProgressAnimation],
  );

  const handleFileSelect = useCallback(
    (selected: File | null) => {
      if (!selected) return;
      void processFile(selected);
    },
    [processFile],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0];
      if (selected) handleFileSelect(selected);
      e.target.value = "";
    },
    [handleFileSelect],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files?.[0];
      if (dropped) handleFileSelect(dropped);
    },
    [handleFileSelect],
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const removeFile = useCallback(() => {
    parseIdRef.current++;
    clearProgressTimer();
    setFile(null);
    setSummary(null);
    setCleanDataset(null);
    setError(null);
    setUploadProgress(0);
    setIsUploading(false);
  }, [clearProgressTimer]);

  const replaceFile = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const openFilePicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  return {
    file,
    summary,
    cleanDataset,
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
  };
}
