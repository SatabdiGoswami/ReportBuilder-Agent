import { UPLOAD_CONSTANTS } from "../config/constants";
import type { FileValidationError } from "../types";
import { getExtension } from "../data/mock/file-summary";

export function validateUploadFile(file: File): FileValidationError | null {
  const extension = getExtension(file.name);
  const isValidExtension = UPLOAD_CONSTANTS.acceptedExtensions.includes(
    extension as (typeof UPLOAD_CONSTANTS.acceptedExtensions)[number],
  );

  if (!isValidExtension) {
    return {
      code: "unsupported",
      message: `Unsupported file type. Please upload ${UPLOAD_CONSTANTS.acceptedExtensions.join(", ")} files.`,
    };
  }

  if (file.size === 0) {
    return {
      code: "empty",
      message: "This file appears to be empty. Please choose a file with data.",
    };
  }

  if (file.size > UPLOAD_CONSTANTS.maxFileSizeBytes) {
    return {
      code: "oversized",
      message: `File is too large. Maximum size is ${UPLOAD_CONSTANTS.maxFileSizeLabel}.`,
    };
  }

  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
