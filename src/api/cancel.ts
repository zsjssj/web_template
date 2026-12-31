import type { AxiosRequestConfig, GenericAbortSignal } from 'axios';

class ReqCancel {
  /* 存放有取消机制的接口,无论实例化多少个对象，名单共用一份 */
  private static reqMap = new Map<string, AbortController>();
  /* 格式化地址 */
  private static normalizeUrl(url?: string) {
    return url?.split('?')[0];
  }
  /**
   * 获取请求的取消 key
   *
   * 按 "METHOD 路径" 生成，相同接口的新请求会自动取消旧请求；
   * 请求配置 isNoCancel 为 true 时自动加入白名单，命中白名单的接口跳过取消机制
   */
  getKey(config: AxiosRequestConfig): string | undefined {
    const url = ReqCancel.normalizeUrl(config.url);
    if (!url) return undefined;
    if (config.isNoCancel) return undefined;
    return `${(config.method ?? 'get').toUpperCase()}:${url}`;
  }

  /**
   * 创建signal
   *
   * 如果同key存在, 自动取消旧请求；命中白名单时直接返回外部signal
   */
  createSignal(config: AxiosRequestConfig, externalSignal?: GenericAbortSignal): GenericAbortSignal | undefined {
    const key = this.getKey(config);
    if (!key) return externalSignal;
    this.cancelRequest(key); //取消旧请求
    const controller = new AbortController();
    ReqCancel.reqMap.set(key, controller);
    if (externalSignal) {
      if (externalSignal.aborted) controller.abort();
      else externalSignal.addEventListener?.('abort', () => controller.abort(), { once: true });
    }
    return controller.signal;
  }

  /* 清除信号标记 */
  clearSignal(config: AxiosRequestConfig, signal?: GenericAbortSignal) {
    const key = this.getKey(config);
    if (!key) return;
    const current = ReqCancel.reqMap.get(key);
    if (!current || (signal && current.signal !== signal)) return;
    ReqCancel.reqMap.delete(key);
  }

  /*  取消接口请求，key 格式为 "METHOD 路径"（如 'GET /users'） */
  cancelRequest(key: string) {
    const controller = ReqCancel.reqMap.get(key);
    if (controller) {
      controller.abort();
      ReqCancel.reqMap.delete(key);
    }
  }

  /* 取消所有接口请求 */
  cancelRequestAll() {
    const controllers = [...ReqCancel.reqMap.values()];
    // 先清空记录，避免 abort 回调中发起的新请求被误清或误取消
    ReqCancel.reqMap.clear();
    controllers.forEach((controller) => controller.abort());
  }
}

export default new ReqCancel();
