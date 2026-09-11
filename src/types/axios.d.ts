import 'axios';

export {};

declare module 'axios' {
  export interface AxiosRequestConfig {
    /**
     * 是否显示loading
     */
    loading?: boolean;

    /**
     * 是否自动重试
     */
    retry?: boolean;

    /**
     * 重试次数
     */
    retryCount?: number;

    /**
     * 跳过 401 会话刷新，例如登录、注册、刷新会话接口
     */
    skipRefresh?: boolean;

    /**
     * 请求唯一key
     */
    requestKey?: string;

    /**
     * 作为接口取消判断的唯一key
     */
    cancelKey?: string;

    /* 
      封装api请求返回的成功和失败的处理
      successMsg:覆盖接口成功的信息，errorMsg:覆盖接口无正确返回的错误信息。为空则使用接口返回的错误信息，undefined则不提示
    */
    /**
     *  覆盖接口成功的信息
     */
    successMsg?: string;
    /**
     *  覆盖接口无正确返回的错误信息
     */
    errorMsg?: string;
    /**
     *  接口错误时，需要播报的信息
     */
    catchErrorMsg?: string;

    /** 以下字段由请求层内部维护 */
    _retryCount?: number;
    _authRetried?: boolean;
    _loadingStarted?: boolean;
  }
}
