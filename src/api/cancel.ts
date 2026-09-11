import type { GenericAbortSignal } from 'axios';
const requests = new Map<string, AbortController>();

/**
 * 创建signal
 *
 * 如果同key存在
 * 自动取消旧请求
 */
export function createSignal(key: string, externalSignal?: GenericAbortSignal) {
  const old = requests.get(key);
  if (old) old.abort();
  const controller = new AbortController();
  requests.set(key, controller);
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener?.('abort', () => controller.abort(), { once: true });
  }
  return controller.signal;
}

//清除信号标记
export function clearSignal(key: string, signal?: GenericAbortSignal) {
  const current = requests.get(key);
  if (!current || (signal && current.signal !== signal)) return;
  requests.delete(key);
}

//取消接口请求
export function cancelRequest(key: string) {
  const controller = requests.get(key);
  if (controller) {
    controller.abort();
    requests.delete(key);
  }
}
