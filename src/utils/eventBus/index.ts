/*
 * 事件总线(利用中间层减少api、router、UI之间的耦合)
 * 用于监听全局事件，如用户
 * 未登录、无权限、500等事件监听
 * 其他组件的监听
 */
const eventNames = [
  'API:ERROR_401',
  'API:ERROR_403',
  'API:ERROR_500',
  'ROUTER:PUSH',
  'DIGITAL:DISTRIBUTION_CLICK',
  'DIGITAL:SEND_DATA', //发送展馆/连接厅为单位的环境数据
  'DIGITAL:SEND_LIGHT_STATE', // 发送灯状态数量
  'WEATHER:OPEN_DIALOG_MICRO'
] as const;
type EventName = (typeof eventNames)[number];

class EventMap {
  private listeners: Record<EventName, Set<Function>> = eventNames.reduce(
    (acc, pre) => {
      acc[pre] = new Set();
      return acc;
    },
    <Record<EventName, Set<Function>>>{}
  );
  on(eventName: EventName, listener: Function): () => void {
    this.listeners[eventName].add(listener);
    return () => {
      this.listeners[eventName].delete(listener);
    };
  }
  off(eventName: EventName, listener: Function) {
    this.listeners[eventName].delete(listener);
  }
  emit(eventName: EventName, ...args: any[]) {
    this.listeners[eventName].forEach((listener) => listener(...args));
  }
}
const eventBus = new EventMap();
export default eventBus;
