export interface ApiSuccessResponse<T> {
  success: true;
  statusCode: number;
  data: T;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  errors?: string[];
  path: string;
  timestamp: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isApiErrorResponse(data: unknown): data is ApiErrorResponse {
  return (
    isRecord(data) && data.success === false && typeof data.message === 'string'
  );
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Đã có lỗi xảy ra. Vui lòng thử lại.',
): string {
  if (!isRecord(error)) {
    return fallback;
  }

  if (error.status === 'FETCH_ERROR') {
    return 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng hoặc backend.';
  }

  if (error.status === 'TIMEOUT_ERROR') {
    return 'Kết nối quá thời gian chờ. Vui lòng thử lại.';
  }

  if ('data' in error && isApiErrorResponse(error.data)) {
    if (Array.isArray(error.data.errors) && error.data.errors.length > 0) {
      return error.data.errors[0];
    }
    return error.data.message;
  }

  if ('message' in error && typeof error.message === 'string') {
    return error.message;
  }

  return fallback;
}
