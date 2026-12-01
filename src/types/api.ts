export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiFieldError {
  field?: string;
  path?: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: (string | ApiFieldError)[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
