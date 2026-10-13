// / <reference path="../types/api.d.ts" />
//请求调用提供
import http from './index';
import { createSignal, clearSignal } from './cancel';
import type { AxiosRequestConfig } from 'axios';
import { ElNotification } from 'element-plus';
import type { ApiError } from './error';

//封装api请求返回的成功和失败的处理
//successMsg:覆盖接口成功的信息，errorMsg:覆盖接口无正确返回的错误信息。为空则使用接口返回的错误信息，undefined则不提示
type typeMsg = { successMsg?: string; errorMsg?: string; catchErrorMsg?: string };

export class ApiHttp {
  private lastErrorMessage = '';
  private lastErrorTime = 0;
  constructor() {}

  showError(message: string) {
    const now = Date.now();
    if (message === this.lastErrorMessage && now - this.lastErrorTime < 2000) return; //如果是短时间内的同一个类型错误信息，则直接跳过
    this.lastErrorMessage = message;
    this.lastErrorTime = now;
    ElNotification({ message: message, type: 'error' });
  }

  private splitConfig(config: AxiosRequestConfig = {}) {
    const { successMsg, errorMsg, catchErrorMsg, ...requestConfig } = config;
    return { messages: { successMsg, errorMsg, catchErrorMsg }, requestConfig };
  }

  /**
   * api请求预处理，统一处理成功和失败的提示信息
   * @param promise api请求返回的Promise对象，类型为Promise<Api.Res<T>>
   * @param param1 typeMsg对象，包含successMsg、errorMsg和catchErrorMsg三个可选属性
   * @return Promise对象，类型为Promise<Api.Res<T>>
   * @example
   * apiRequest(api.getUserInfo(), { successMsg: '获取用户信息成功', errorMsg: '获取用户信息失败' })
   * .then(res => {
   *   //处理成功的逻辑
   * })
   * .catch(err => {
   *  //处理失败的逻辑
   * })
   */
  private async apiRequest<T>(promise: Promise<Api.Res<T>>, { successMsg, errorMsg, catchErrorMsg }: typeMsg): Promise<Api.Res<T>> {
    try {
      const res = await promise;
      const msg = res.msg ?? res.message ?? '';
      // 优先判断业务码；没有业务码时兼容项目原有的消息判断方式。
      // const isSuccess = res.code !== undefined ? res.code === 0 || res.code === 200 : !msg || msg.toLowerCase() === 'ok' || msg.includes('成功');
      const isSuccess = msg.toLowerCase() === 'ok' || msg.includes('成功');
      if (!isSuccess) {
        if (typeof errorMsg === 'string') this.showError(errorMsg || msg || '请求失败');
        return Promise.reject(res);
      }
      if (typeof successMsg === 'string') ElNotification({ message: successMsg || msg || '操作成功', type: 'success' });
      return res;
    } catch (error) {
      let msg = (error as ApiError).message || '接口调用失败';
      if (typeof catchErrorMsg === 'string') this.showError(catchErrorMsg || msg);
      return Promise.reject(error);
    }
  }

  // 通用请求，适合文件下载类的调用
  request<T>(config: AxiosRequestConfig): Promise<T> {
    const signal = config.cancelKey ? createSignal(config.cancelKey, config.signal) : config.signal;
    const finalConfig = signal ? { ...config, signal } : config;
    return http.request<any, T>(finalConfig).finally(() => {
      if (config.cancelKey) clearSignal(config.cancelKey, signal);
    }) as Promise<T>;
  }

  get<T>(url: string, config: AxiosRequestConfig = {}) {
    const { messages, requestConfig } = this.splitConfig(config);
    return this.apiRequest<T>(this.request<Api.Res<T>>({ ...requestConfig, method: 'GET', url }), messages);
  }

  post<T, D = unknown>(url: string, data?: D, config: AxiosRequestConfig<D> = {}) {
    const { messages, requestConfig } = this.splitConfig(config);
    return this.apiRequest<T>(this.request<Api.Res<T>>({ ...requestConfig, method: 'POST', url, data }), messages);
  }

  put<T, D = unknown>(url: string, data?: D, config: AxiosRequestConfig<D> = {}) {
    const { messages, requestConfig } = this.splitConfig(config);
    return this.apiRequest<T>(this.request<Api.Res<T>>({ ...requestConfig, method: 'PUT', url, data }), messages);
  }

  del<T>(url: string, config: AxiosRequestConfig = {}) {
    const { messages, requestConfig } = this.splitConfig(config);
    return this.apiRequest<T>(this.request<Api.Res<T>>({ ...requestConfig, method: 'DELETE', url }), messages);
  }
}
export default new ApiHttp();
