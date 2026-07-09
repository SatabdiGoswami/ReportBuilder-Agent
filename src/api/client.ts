import type { ApiErrorResponse, HttpMethod, RequestConfig } from "@/api/types";

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: Record<string, string[]>;

  constructor(status: number, message: string, payload?: ApiErrorResponse) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = payload?.code;
    this.details = payload?.details;
  }
}

function buildUrl(
  path: string,
  params?: RequestConfig["params"],
): string {
  const url = path.startsWith("http") ? new URL(path) : new URL(path, window.location.origin);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

export async function apiClient<T>(
  path: string,
  method: HttpMethod = "GET",
  config?: RequestConfig & { body?: unknown },
): Promise<T> {
  const { params, body, headers, ...init } = config ?? {};

  const response = await fetch(buildUrl(path, params), {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...init,
  });

  const contentType = response.headers.get("content-type");
  const isJson = contentType?.includes("application/json");
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const errorPayload =
      typeof payload === "object" && payload !== null
        ? (payload as ApiErrorResponse)
        : undefined;

    throw new ApiError(
      response.status,
      errorPayload?.error ?? `Request failed with status ${response.status}`,
      errorPayload,
    );
  }

  return payload as T;
}
