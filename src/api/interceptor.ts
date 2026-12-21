//接口拦截器
import type { AxiosError, AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import eventBus from '@/utils/eventBus/index';
import { handleError } from './error';
import { addLoading, removeLoading } from './loading';
import ReqCancel from './cancel';

type RequestConfig = InternalAxiosRequestConfig & AxiosRequestConfig;

// 生成唯一的请求ID，用于追踪和标识每个请求
function requestId() {
  return typeof crypto?.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// 结束加载状态，移除全局加载指示器
function finishLoading() {
  removeLoading();
}

// 清理取消信号标记
function clearCancelSignal(config?: RequestConfig) {
  if (config) ReqCancel.clearSignal(config, config.signal);
}

// 请求拦截器，在请求发送前进行处理
// 1. 为每个请求创建取消信号（同 key 的新请求会自动取消旧请求，isNoCancel 白名单接口除外）
// 2. 为每个请求添加唯一的 X-Request-ID 用于追踪
// 3. 显示全局加载状态
function requestInterceptor(config: InternalAxiosRequestConfig) {
  const requestConfig = config as RequestConfig;
  if (!requestConfig.headers.has('X-Request-ID')) requestConfig.headers.set('X-Request-ID', requestId());
  const signal = ReqCancel.createSignal(requestConfig, requestConfig.signal);
  if (signal) requestConfig.signal = signal;
  addLoading();
  return requestConfig;
}

// 响应错误拦截器，处理请求失败的情况
// 1. 处理 401 认证失败：直接跳转登录页（isNoAuth 白名单接口除外，如登录接口本身的 401）
// 2. 清理加载状态并返回标准化的错误响应
function responseError(error: AxiosError) {
  const config = error.config as RequestConfig | undefined;
  clearCancelSignal(config);
  finishLoading();
  if (error.response?.status === 401 && !config?.isNoAuth) eventBus.emit('API:ERROR_401');
  return Promise.reject(handleError(error));
}

// 为 Axios 实例设置请求和响应拦截器
export function setupInterceptor(ahttp: AxiosInstance) {
  ahttp.interceptors.request.use(requestInterceptor);
  ahttp.interceptors.response.use(
    (response) => {
      clearCancelSignal(response.config as RequestConfig);
      finishLoading();
      return response.data;
    },
    (error: AxiosError) => responseError(error)
  );
}
