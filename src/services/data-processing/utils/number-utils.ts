const DATE_PATTERNS = [
  /^\d{4}-\d{2}-\d{2}$/,
  /^\d{2}\/\d{2}\/\d{4}$/,
  /^\d{2}-\d{2}-\d{4}$/,
  /^\d{4}\/\d{2}\/\d{2}$/,
  /^\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+\d{4}$/i,
];

export function parseNumericValue(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;

  const str = String(value).trim();
  if (!str) return null;

  const cleaned = str
    .replace(/,/g, "")
    .replace(/[%$€£₹]/g, "")
    .replace(/\(([^)]+)\)/, "-$1")
    .trim();

  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function parseDateValue(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }

  const str = String(value).trim();
  if (!str) return null;

  if (DATE_PATTERNS.some((p) => p.test(str))) {
    const date = new Date(str);
    if (!Number.isNaN(date.getTime())) {
      return date.toISOString().slice(0, 10);
    }
  }

  return null;
}

export function isLikelyNumericColumn(values: unknown[]): boolean {
  let numericCount = 0;
  let checked = 0;

  for (const value of values) {
    if (value === null || value === undefined || value === "") continue;
    checked++;
    if (parseNumericValue(value) !== null) numericCount++;
    if (checked >= 20) break;
  }

  return checked > 0 && numericCount / checked >= 0.6;
}

export function formatNumber(
  value: number,
  options?: { decimals?: number; compact?: boolean },
): string {
  const decimals = options?.decimals ?? 2;

  if (options?.compact && Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }
  if (options?.compact && Math.abs(value) >= 1_000) {
    return `${(value / 1_000).toFixed(1)}K`;
  }

  return value.toLocaleString(undefined, {
    maximumFractionDigits: decimals,
    minimumFractionDigits: 0,
  });
}

export function formatPercent(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatCurrency(value: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency} ${formatNumber(value)}`;
  }
}

export function safeDivide(numerator: number, denominator: number): number {
  if (denominator === 0) return 0;
  return numerator / denominator;
}
