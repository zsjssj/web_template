import 'axios';

export {};

declare module 'axios' {
  export interface AxiosRequestConfig {
    loading?: boolean; //是否显示loading
    retry?: boolean; //是否自动重试
    retryCount?: number; //重试次数
    skipRefresh?: boolean; //跳过 401 会话刷新，例如登录、注册、刷新会话接口
    requestKey?: string; //请求唯一key
    cancelKey?: string; // 作为接口取消判断的唯一key

    /* 
      封装api请求返回的成功和失败的处理
      successMsg:覆盖接口成功的信息，errorMsg:覆盖接口无正确返回的错误信息。为空则使用接口返回的错误信息，undefined则不提示
    */
    successMsg?: string; //覆盖接口成功的信息
    errorMsg?: string; //覆盖接口无正确返回的错误信息
    catchErrorMsg?: string; //接口错误时，需要播报的信息

    /** 以下字段由请求层内部维护 */
    _retryCount?: number; //重试次数
    _authRetried?: boolean; //是否已尝试刷新会话
    _loadingStarted?: boolean; //
  }
}
