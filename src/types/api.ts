export type PaginatedResponse<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type SortDirection = "asc" | "desc";

export type PaginationParams = {
  page?: number;
  pageSize?: number;
};

export type SortParams = {
  sortBy?: string;
  sortDirection?: SortDirection;
};

export type ListQueryParams = PaginationParams & SortParams;
