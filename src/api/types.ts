export type ApiErrorResponse = {
  error: string;
  code?: string;
  details?: Record<string, string[]>;
};

export type ApiSuccessResponse<T> = {
  data: T;
};

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestConfig = Omit<RequestInit, "method" | "body"> & {
  params?: Record<string, string | number | boolean | undefined>;
};
