//接口拦截器
import axios from 'axios';
import type { AxiosError, AxiosInstance, GenericAbortSignal, InternalAxiosRequestConfig } from 'axios';
import { handleError } from './error';
import { addLoading, removeLoading } from './loading';

type RequestConfig = InternalAxiosRequestConfig & {
  skipRefresh?: boolean;
  retry?: boolean;
  retryCount?: number;
  _retryCount?: number;
  _authRetried?: boolean;
  _loadingStarted?: boolean;
};

const RETRY_STATUS = new Set([408, 429, 500, 502, 503, 504]);
const IDEMPOTENT_METHODS = new Set(['get', 'head', 'options', 'put', 'delete']);

// const refreshHttp = axios.create({
//   baseURL: '/serverapi',
//   timeout: 10000,
//   withCredentials: true,
//   withXSRFToken: true,
//   xsrfCookieName: 'XSRF-TOKEN',
//   xsrfHeaderName: 'X-XSRF-TOKEN'
// });

// let refreshPromise: Promise<void> | null = null;

// 生成唯一的请求ID，用于追踪和标识每个请求
function requestId() {
  return typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// 刷新用户会话，通过发送刷新请求获取新的认证token
// 使用单例模式确保同时只有一个刷新请求在进行中，避免并发问题
// function refreshSession() {
//   if (!refreshPromise) {
//     refreshPromise = refreshHttp
//       .post('/auth/refresh')
//       .then(() => undefined)
//       .finally(() => {
//         refreshPromise = null;
//       });
//   }
//   return refreshPromise;
// }

// 结束加载状态，移除全局加载指示器
function finishLoading(_config?: RequestConfig) {
  // if (!config?._loadingStarted) return;
  // config._loadingStarted = false;
  removeLoading();
}

// 计算请求重试的延迟时间
// 1. 优先使用服务器返回的 Retry-After 响应头（支持秒数和日期格式）
// 2. 如果没有该响应头，使用指数退避算法加随机抖动避免大量客户端同时重试
function retryAfterMs(error: AxiosError, attempt: number) {
  const value = error.response?.headers?.['retry-after'];
  if (value) {
    const seconds = Number(value);
    if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
    const date = Date.parse(String(value));
    if (!Number.isNaN(date)) return Math.max(0, date - Date.now());
  }
  // 指数退避并增加少量抖动，避免大量客户端同时重试。
  return 200 * 2 ** (attempt - 1) + Math.floor(Math.random() * 100);
}

// 异步等待指定毫秒数，支持通过 AbortSignal 提前中止
function wait(ms: number, signal?: GenericAbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new axios.CanceledError());
      return;
    }
    const timer = window.setTimeout(resolve, ms);
    signal?.addEventListener?.(
      'abort',
      () => {
        window.clearTimeout(timer);
        reject(new axios.CanceledError());
      },
      { once: true }
    );
  });
}

// 请求拦截器，在请求发送前进行处理
// 1. 为每个请求添加唯一的 X-Request-ID 用于追踪
// 2. 如果配置了加载指示器，则显示全局加载状态
function requestInterceptor(config: InternalAxiosRequestConfig) {
  const requestConfig = config as RequestConfig;
  if (!requestConfig.headers.has('X-Request-ID')) requestConfig.headers.set('X-Request-ID', requestId());
  // if (requestConfig.loading && !requestConfig._loadingStarted) {
  //   requestConfig._loadingStarted = true;
  //   addLoading();
  // }
  addLoading();
  return requestConfig;
}

// 响应错误拦截器，处理请求失败的情况
// 1. 处理 401 认证失败：自动刷新会话并重试
// 2. 处理可重试的错误：使用指数退避策略进行重试（幂等方法）
// 3. 清理加载状态并返回标准化的错误响应
async function responseError(ahttp: AxiosInstance, error: AxiosError) {
  const config = error.config as RequestConfig | undefined;
  if (axios.isCancel(error)) {
    finishLoading(config);
    return Promise.reject(handleError(error));
  }
  // 刷新服务端会话，浏览器会自动携带更新后的 Cookie。
  // if (error.response?.status === 401 && config && !config.skipRefresh && !config._authRetried && !config.url?.includes('/auth/refresh')) {
  //   config._authRetried = true;
  //   try {
  //     await refreshSession();
  //     return ahttp(config);
  //   } catch (refreshError) {
  //     finishLoading(config);
  //     const event = new CustomEvent('auth:expired', { cancelable: true });
  //     const shouldUseDefaultRedirect = window.dispatchEvent(event);
  //     if (shouldUseDefaultRedirect && location.pathname !== '/login') location.assign('/login');
  //     return Promise.reject(handleError(refreshError));
  //   }
  // }

  if (config && config.retry !== false) {
    const status = error.response?.status;
    const method = (config.method ?? 'get').toLowerCase();
    const retryable = !error.response || (status !== undefined && RETRY_STATUS.has(status));
    const maxRetries = config.retryCount ?? (config.retry ? 3 : 0);
    config._retryCount ??= 0;
    if (retryable && IDEMPOTENT_METHODS.has(method) && config._retryCount < maxRetries) {
      config._retryCount += 1;
      try {
        await wait(retryAfterMs(error, config._retryCount), config.signal);
        return ahttp(config);
      } catch (waitError) {
        finishLoading(config);
        return Promise.reject(handleError(waitError));
      }
    }
  }
  finishLoading(config);
  return Promise.reject(handleError(error));
}

// 为 Axios 实例设置请求和响应拦截器
export function setupInterceptor(ahttp: AxiosInstance) {
  ahttp.interceptors.request.use(requestInterceptor);
  ahttp.interceptors.response.use(
    (response) => {
      finishLoading(response.config as RequestConfig);
      return response.data;
    },
    (error: AxiosError) => responseError(ahttp, error)
  );
}
