import axios from 'axios';
// import eventBus from '@/utils/eventBus/index';
// import { ElNotification } from 'element-plus';
import ApiHttp from '@/api/request';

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

const DEFAULT_ERROR_MSG = {
  401: '登录已过期',
  403: '没有权限',
  404: '接口不存在',
  429: '请求过于频繁',
  500: '服务器异常',
  default: '请求失败'
} as const;

export function handleError(error: unknown): ApiError {
  if (axios.isCancel(error)) return new ApiError('请求已取消', undefined, 'ERR_CANCELED');
  if (!axios.isAxiosError(error)) return new ApiError(error instanceof Error ? error.message : '未知错误');
  if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
    ApiHttp.showError('请求超时，请稍后重试');
    return new ApiError('请求超时，请稍后重试', undefined, error.code);
  }
  if (!error.response) return new ApiError('网络异常，请检查网络连接', undefined, error.code);
  const status = error.response.status;
  const data = error.response.data as { message?: string; msg?: string; code?: string | number } | undefined;
  const serverMessage = data?.message ?? data?.msg;
  switch (status) {
    case 401:
      ApiHttp.showError(serverMessage ?? DEFAULT_ERROR_MSG[status]);
      return new ApiError(serverMessage ?? DEFAULT_ERROR_MSG[status], status, data?.code, data);
    case 403:
      ApiHttp.showError(serverMessage ?? DEFAULT_ERROR_MSG[status]);
      return new ApiError(serverMessage ?? DEFAULT_ERROR_MSG[status], status, data?.code, data);
    case 404:
      ApiHttp.showError(serverMessage ?? DEFAULT_ERROR_MSG[status]);
      return new ApiError(serverMessage ?? DEFAULT_ERROR_MSG[status], status, data?.code, data);
    case 429:
      ApiHttp.showError(serverMessage ?? DEFAULT_ERROR_MSG[status]);
      return new ApiError(serverMessage ?? DEFAULT_ERROR_MSG[status], status, data?.code, data);
    case 500:
      ApiHttp.showError(serverMessage ?? DEFAULT_ERROR_MSG[status]);
      return new ApiError(serverMessage ?? DEFAULT_ERROR_MSG[status], status, data?.code, data);
    default:
      ApiHttp.showError(serverMessage ?? DEFAULT_ERROR_MSG.default);
      return new ApiError(serverMessage ?? DEFAULT_ERROR_MSG.default, status, data?.code ?? error.code, data);
  }
}
