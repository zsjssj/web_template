// websocket 管理封装

// WebSocket 连接状态
enum SocketStatus {
  CONNECTING = 'CONNECTING', // 连接中
  OPEN = 'OPEN', // 已连接
  CLOSING = 'CLOSING', // 关闭中
  CLOSED = 'CLOSED' // 已关闭
}

// WebSocket 配置选项
interface SocketOptions {
  url?: string; // 服务器地址
  protocols?: string | string[]; // 子协议
  heartbeatInterval?: number; // 心跳间隔(ms)，默认30秒，小于等于0则不启用心跳
  reconnectInterval?: number; // 重连间隔(ms)，默认5秒
  reconnectAttempts?: number; // 最大重连次数，默认5次，0表示无限重连
  autoConnect?: boolean; // 是否自动连接，默认false
  debug?: boolean; // 是否开启调试日志，默认false
}

type MessageHandler = (data: any, event: MessageEvent) => void; // 消息处理器
type EventHandler<E extends Event> = (event: E) => void; // 事件处理器

/**
 * WebSocket 管理类
 *
 * 功能特性：自动重连、心跳保活、离线消息队列、事件订阅、连接状态管理
 */
class MySocket {
  private ws: WebSocket | null = null;
  private config: Required<SocketOptions>;
  private status: SocketStatus = SocketStatus.CLOSED;

  private connectPromise: Promise<void> | null = null; // 连接中的 Promise，避免并发重复建连
  private pendingReject: ((reason?: unknown) => void) | null = null; // 未完成连接的 reject，供连接关闭时终止等待

  private reconnectTimer: ReturnType<typeof setTimeout> | null = null; // 重连定时器
  private reconnectCount = 0; // 当前重连次数
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null; // 心跳定时器

  private manualClose = false; // 主动断开标记，主动断开后不再自动重连
  private messageQueue: any[] = []; // 连接建立前的消息缓存

  private messageHandlers = new Set<MessageHandler>(); // 消息处理器集合
  private openHandlers = new Set<EventHandler<Event>>(); // 连接打开事件处理器集合
  private closeHandlers = new Set<EventHandler<CloseEvent>>(); // 连接关闭事件处理器集合
  private errorHandlers = new Set<EventHandler<Event>>(); // 错误事件处理器集合

  constructor(options: SocketOptions = {}) {
    this.config = {
      url: options.url ?? '',
      protocols: options.protocols ?? [],
      heartbeatInterval: options.heartbeatInterval ?? 30000,
      reconnectInterval: options.reconnectInterval ?? 5000,
      reconnectAttempts: options.reconnectAttempts ?? 5,
      autoConnect: options.autoConnect ?? false,
      debug: options.debug ?? false
    };
    if (this.config.autoConnect && this.config.url) this.connect().catch(() => {});
  }
  private log(...args: any[]) {
    if (this.config.debug) console.log('[WebSocket]', ...args);
  }
  private error(...args: any[]) {
    console.error('[WebSocket]', ...args);
  }

  // 分发事件，单个处理器异常不影响其他处理器
  private emit<E extends Event>(handlers: Set<EventHandler<E>>, event: E) {
    handlers.forEach((handler) => {
      try {
        handler(event);
      } catch (err) {
        this.error('事件处理器错误:', err);
      }
    });
  }

  //连接WebSocket服务器（已连接时直接返回，连接中则复用同一个 Promise）
  public connect(url?: string, protocols?: string | string[]): Promise<void> {
    if (url) this.config.url = url;
    if (protocols) this.config.protocols = protocols;
    if (!this.config.url) {
      const error = new Error('WebSocket URL不能为空');
      this.error(error);
      return Promise.reject(error);
    }
    // 连接状态判断
    if (this.status === SocketStatus.OPEN) return Promise.resolve();
    if (this.connectPromise) return this.connectPromise;
    // 如果已有连接实例，先断开再重新连接
    if (this.ws) this.disconnect(1000, '重新连接');
    this.manualClose = false;
    this.status = SocketStatus.CONNECTING;
    this.log('开始连接:', this.config.url);

    const socket = new WebSocket(this.config.url, this.config.protocols);
    this.ws = socket;

    this.connectPromise = new Promise<void>((resolve, reject) => {
      this.pendingReject = reject;

      // 连接成功
      socket.onopen = (event) => {
        this.status = SocketStatus.OPEN;
        this.reconnectCount = 0;
        this.connectPromise = null;
        this.pendingReject = null; // 清除 pendingReject，避免后续 close 事件误触发 reject
        this.log('连接成功');
        this.startHeartbeat(); // 连接成功后启动心跳
        this.flushMessageQueue(); // 连接成功后发送缓存的消息
        this.emit(this.openHandlers, event);
        resolve();
      };

      // 接收消息
      socket.onmessage = (event) => {
        let data: any = event.data;
        try {
          data = JSON.parse(event.data);
        } catch {
          this.log('消息解析失败，使用原始数据');
        }
        this.messageHandlers.forEach((handler) => {
          try {
            handler(data, event);
          } catch (err) {
            this.error('消息处理器错误:', err);
          }
        });
      };

      // 连接关闭
      socket.onclose = (event) => {
        this.ws = null;
        this.status = SocketStatus.CLOSED;
        this.connectPromise = null;
        this.pendingReject?.(new Error(`连接已关闭(${event.code})`));
        this.pendingReject = null;
        this.stopHeartbeat();
        this.log('连接关闭:', event.code, event.reason);
        this.emit(this.closeHandlers, event);
        if (!this.manualClose) this.scheduleReconnect();
      };
      // 连接错误，重连交给随后的 close 事件处理
      socket.onerror = (event) => {
        this.error('连接错误:', event);
        this.emit(this.errorHandlers, event);
      };
    });
    return this.connectPromise;
  }

  //断开连接（主动断开不会触发重连）
  public disconnect(code = 1000, reason = '客户端主动关闭'): void {
    this.log('主动断开连接');
    this.manualClose = true; // 标记为主动断开，避免触发重连
    this.clearReconnectTimer(); // 清除重连定时器，避免断开后仍然触发重连
    this.stopHeartbeat(); // 停止心跳，避免断开后仍然发送心跳
    this.status = SocketStatus.CLOSED;

    const socket = this.ws;
    this.ws = null;
    if (!socket) return;

    const rejectPending = this.pendingReject;
    this.pendingReject = null;
    this.connectPromise = null;

    // 只保留关闭事件用于通知，避免旧连接的异步事件影响后续连接
    socket.onopen = socket.onmessage = socket.onerror = null;
    socket.onclose = (event) => {
      rejectPending?.(new Error(`连接已关闭(${event.code})`));
      this.emit(this.closeHandlers, event);
    };
    try {
      socket.close(code, reason);
    } catch (err) {
      this.error('关闭连接出错:', err);
    }
  }

  //发送消息（连接未就绪时先入队，连接成功后自动发送）
  public send(data: any): boolean {
    if (!this.ws || this.status !== SocketStatus.OPEN) {
      this.log('连接未就绪，消息加入队列');
      this.messageQueue.push(data);
      return false;
    }
    try {
      const message = typeof data === 'string' ? data : JSON.stringify(data);
      this.ws.send(message);
      this.log('发送消息:', message);
      return true;
    } catch (err) {
      this.error('发送消息失败:', err);
      return false;
    }
  }
  // 发送连接建立前缓存的消息
  private flushMessageQueue(): void {
    if (this.messageQueue.length === 0) return;
    const queue = this.messageQueue;
    this.messageQueue = [];
    this.log(`发送队列中的${queue.length}条消息`);
    queue.forEach((data) => this.send(data));
  }
  // 清除重连定时器
  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  // 断开后按配置延时重连
  private scheduleReconnect(): void {
    const { reconnectAttempts, reconnectInterval } = this.config;
    if (reconnectAttempts !== 0 && this.reconnectCount >= reconnectAttempts) {
      this.error(`重连失败，已达到最大重连次数(${reconnectAttempts})`);
      return;
    }
    this.clearReconnectTimer();
    this.reconnectCount++;
    this.log(`${reconnectInterval / 1000}秒后尝试第${this.reconnectCount}次重连`);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect().catch((err) => this.error('重连失败:', err));
    }, reconnectInterval);
  }
  // 启动心跳
  private startHeartbeat(): void {
    this.stopHeartbeat(); // 停止已有心跳，避免重复启动
    if (this.config.heartbeatInterval <= 0) return;
    this.heartbeatTimer = setInterval(() => {
      if (!this.ws || this.status !== SocketStatus.OPEN) return;
      try {
        this.ws.send('ping');
        this.log('发送心跳: ping');
      } catch (err) {
        this.error('发送心跳失败:', err);
      }
    }, this.config.heartbeatInterval);
  }
  // 停止心跳
  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // 订阅事件，返回取消订阅函数
  private subscribe<E extends Event>(handlers: Set<EventHandler<E>>, handler: EventHandler<E>): () => void {
    handlers.add(handler);
    return () => {
      handlers.delete(handler);
    };
  }
  // 订阅消息;
  public onMessage(handler: MessageHandler): () => void {
    this.messageHandlers.add(handler);
    return () => {
      this.messageHandlers.delete(handler);
    };
  }
  //订阅连接打开事件
  public onOpen(handler: EventHandler<Event>): () => void {
    return this.subscribe(this.openHandlers, handler);
  }
  //订阅连接关闭事件
  public onClose(handler: EventHandler<CloseEvent>): () => void {
    return this.subscribe(this.closeHandlers, handler);
  }
  //订阅错误事件
  public onError(handler: EventHandler<Event>): () => void {
    return this.subscribe(this.errorHandlers, handler);
  }

  //获取连接状态
  public getStatus(): SocketStatus {
    return this.status;
  }
  //是否已连接
  public isConnected(): boolean {
    return this.status === SocketStatus.OPEN;
  }
  //获取WebSocket实例
  public getSocket(): WebSocket | null {
    return this.ws;
  }
  //获取重连次数
  public getReconnectCount(): number {
    return this.reconnectCount;
  }
  //更新配置
  public updateConfig(options: Partial<SocketOptions>): void {
    this.config = { ...this.config, ...options };
    this.log('配置已更新:', this.config);
  }
  //清空消息队列
  public clearMessageQueue(): void {
    this.messageQueue.length = 0;
    this.log('消息队列已清空');
  }
  //销毁实例
  public destroy(): void {
    this.log('销毁WebSocket实例');
    this.disconnect(); // 主动断开连接
    this.messageHandlers.clear(); // 清空消息处理器集合
    this.openHandlers.clear(); // 清空连接打开事件处理器集合
    this.closeHandlers.clear(); // 清空连接关闭事件处理器集合
    this.errorHandlers.clear(); // 清空错误事件处理器集合
    this.clearMessageQueue(); // 清空消息队列
  }
}

// 导出单例
export default new MySocket();
// 导出类，支持创建多个实例
export { MySocket, SocketStatus };
export type { SocketOptions, MessageHandler };
