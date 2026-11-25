//接口实例创建以及配置
import axios from 'axios';
import type { AxiosInstance } from 'axios';
import { setupInterceptor } from './interceptor';

const http: AxiosInstance = axios.create({
  baseURL: '/serverapi',
  timeout: 30000,
  // Cookie 会话是项目默认认证方式；跨域时由浏览器携带 Cookie。
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    // 不全局固定 Content-Type，Axios 会按 JSON、FormData 等数据类型正确设置。
    Accept: 'application/json'
  },
  paramsSerializer: { indexes: null },
  transitional: { clarifyTimeoutError: true },
  // 默认只有 2xx 进入成功
  validateStatus(status) {
    return status >= 200 && status < 300;
  }
  // 避免错误日志序列化时意外暴露认证信息。
  // redact: ['authorization', 'cookie', 'password']
});
setupInterceptor(http);

export default http;
