const MAX_FIELD_LENGTH = 2000;
const CONTROL_CHAR_REGEX = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

export function sanitizeString(value: string, maxLength = MAX_FIELD_LENGTH): string {
  return value
    .replace(CONTROL_CHAR_REGEX, "")
    .replace(/```/g, "")
    .trim()
    .slice(0, maxLength);
}

export function sanitizeInput<T extends Record<string, unknown>>(input: T): T {
  const result = { ...input };

  for (const key of Object.keys(result)) {
    const value = result[key];
    if (typeof value === "string") {
      (result as Record<string, unknown>)[key] = sanitizeString(value);
    } else if (Array.isArray(value)) {
      (result as Record<string, unknown>)[key] = value.map((item) =>
        typeof item === "string" ? sanitizeString(item, 500) : item,
      );
    }
  }

  return result;
}
