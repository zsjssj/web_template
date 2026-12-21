import 'axios';

export {};

declare module 'axios' {
  export interface AxiosRequestConfig {
    loading?: boolean; //是否显示loading
    isNoCancel?: boolean; //是否是 取消机制白名单[少数接口需要]，默认false
    isNoAuth?: boolean; //是否是 认证白名单[少数接口需要]，默认false
    /* 
      封装api请求返回的成功和失败的处理
      successMsg:覆盖接口成功的信息，errorMsg:覆盖接口无正确返回的错误信息。为空则使用接口返回的错误信息，undefined则不提示
    */
    successMsg?: string; //覆盖接口成功的信息
    errorMsg?: string; //覆盖接口无正确返回的错误信息
    catchErrorMsg?: string; //接口错误时，需要播报的信息
  }
}
