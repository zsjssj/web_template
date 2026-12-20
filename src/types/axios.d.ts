import 'axios';

export {};

declare module 'axios' {
  export interface AxiosRequestConfig {
    loading?: boolean; //是否显示loading

    /* 
      封装api请求返回的成功和失败的处理
      successMsg:覆盖接口成功的信息，errorMsg:覆盖接口无正确返回的错误信息。为空则使用接口返回的错误信息，undefined则不提示
    */
    successMsg?: string; //覆盖接口成功的信息
    errorMsg?: string; //覆盖接口无正确返回的错误信息
    catchErrorMsg?: string; //接口错误时，需要播报的信息
  }
}
