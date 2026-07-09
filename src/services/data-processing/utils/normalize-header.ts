export function normalizeHeader(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/[%$#@]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function normalizeHeaders(
  headers: string[],
): { normalized: string[]; mapping: Record<string, string> } {
  const mapping: Record<string, string> = {};
  const used = new Map<string, number>();
  const normalized: string[] = [];

  for (const header of headers) {
    const base = normalizeHeader(header) || "column";
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    const key = count === 0 ? base : `${base}_${count + 1}`;
    mapping[key] = header;
    normalized.push(key);
  }

  return { normalized, mapping };
}
