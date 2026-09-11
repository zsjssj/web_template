import axios from 'axios';

export class ApiError extends Error {
  status?: number;
  code?: string | number;
  details?: unknown;

  constructor(message: string, status?: number, code?: string | number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function handleError(error: unknown): ApiError {
  if (axios.isCancel(error)) return new ApiError('请求已取消', undefined, 'ERR_CANCELED');
  if (!axios.isAxiosError(error)) return new ApiError(error instanceof Error ? error.message : '未知错误');
  if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') return new ApiError('请求超时，请稍后重试', undefined, error.code);
  if (!error.response) return new ApiError('网络异常，请检查网络连接', undefined, error.code);
  const status = error.response.status;
  const data = error.response.data as { message?: string; msg?: string; code?: string | number } | undefined;
  const serverMessage = data?.message ?? data?.msg;

  switch (status) {
    case 401:
      return new ApiError(serverMessage ?? '登录已过期', 401, data?.code, data);
    case 403:
      return new ApiError(serverMessage ?? '没有权限', 403, data?.code, data);
    case 404:
      return new ApiError(serverMessage ?? '接口不存在', 404, data?.code, data);
    case 429:
      return new ApiError(serverMessage ?? '请求过于频繁', 429, data?.code, data);
    case 500:
      return new ApiError(serverMessage ?? '服务器异常', 500, data?.code, data);
    default:
      return new ApiError(serverMessage ?? '请求失败', status, data?.code ?? error.code, data);
  }
}
