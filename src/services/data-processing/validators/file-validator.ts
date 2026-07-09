const ACCEPTED_EXTENSIONS = [".csv", ".xls", ".xlsx"] as const;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export function getFileExtension(fileName: string): string {
  const parts = fileName.split(".");
  return parts.length > 1 ? `.${parts.pop()?.toLowerCase()}` : "";
}

export function isAcceptedExtension(
  extension: string,
): extension is (typeof ACCEPTED_EXTENSIONS)[number] {
  return ACCEPTED_EXTENSIONS.includes(
    extension as (typeof ACCEPTED_EXTENSIONS)[number],
  );
}

export function validateFileMeta(
  fileName: string,
  fileSize: number,
): { valid: true } | { valid: false; code: "unsupported" | "empty" | "oversized"; message: string } {
  const extension = getFileExtension(fileName);

  if (!isAcceptedExtension(extension)) {
    return {
      valid: false,
      code: "unsupported",
      message: `Unsupported file type. Please upload ${ACCEPTED_EXTENSIONS.join(", ")} files.`,
    };
  }

  if (fileSize === 0) {
    return {
      valid: false,
      code: "empty",
      message: "This file appears to be empty. Please choose a file with data.",
    };
  }

  if (fileSize > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      code: "oversized",
      message: "File is too large. Maximum size is 10 MB.",
    };
  }

  return { valid: true };
}

export { ACCEPTED_EXTENSIONS, MAX_FILE_SIZE_BYTES };
