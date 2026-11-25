// websocket管理封装

/**
 * WebSocket连接状态
 */
enum SocketStatus {
  CONNECTING = 'CONNECTING', // 连接中
  OPEN = 'OPEN', // 已连接
  CLOSING = 'CLOSING', // 关闭中
  CLOSED = 'CLOSED' // 已关闭
}

// WebSocket配置选项 
interface SocketOptions {
  url?: string; // WebSocket服务器地址
  protocols?: string | string[]; // 子协议
  heartbeatInterval?: number; // 心跳间隔(ms)，默认30秒
  heartbeatTimeout?: number; // 心跳超时时间(ms)，默认10秒
  reconnectInterval?: number; // 重连间隔(ms)，默认5秒
  reconnectAttempts?: number; // 最大重连次数，默认5次，0表示无限重连
  autoConnect?: boolean; // 是否自动连接，默认false
  debug?: boolean; // 是否开启调试日志，默认false
}

// 消息处理器类型
type MessageHandler = (data: any, event: MessageEvent) => void;

/**
 * 企业级WebSocket管理类
 *
 * 功能特性：
 * - 自动重连机制
 * - 心跳检测保活
 * - 消息队列管理
 * - 事件订阅机制
 * - 连接状态管理
 * - 错误处理与日志
 */
class MySocket {







  
  private ws: WebSocket | null = null;
  private config: Required<SocketOptions>;
  private status: SocketStatus = SocketStatus.CLOSED;

  // 重连相关
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private reconnectCount = 0; //重连次数

  // 心跳相关
  private heartbeatTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatTimeoutTimer: ReturnType<typeof setTimeout> | null = null;
  private isHeartbeatAlive = true;

  // 消息队列(连接建立前的消息缓存)
  private messageQueue: any[] = [];

  // 事件处理器
  private messageHandlers: Set<MessageHandler> = new Set();
  private openHandlers: Set<(event: Event) => void> = new Set();
  private closeHandlers: Set<(event: CloseEvent) => void> = new Set();
  private errorHandlers: Set<(event: Event) => void> = new Set();

  /**
   * 构造函数
   * @param options WebSocket配置选项
   */
  constructor(options: SocketOptions = {}) {
    this.config = {
      url: options.url || '',
      protocols: options.protocols || [],
      heartbeatInterval: options.heartbeatInterval || 30000,
      heartbeatTimeout: options.heartbeatTimeout || 10000,
      reconnectInterval: options.reconnectInterval || 5000,
      reconnectAttempts: options.reconnectAttempts ?? 5,
      autoConnect: options.autoConnect ?? false,
      debug: options.debug ?? false
    };

    if (this.config.autoConnect && this.config.url) this.connect(this.config.url);
  }

  /**
   * 日志输出
   */
  private log(...args: any[]) {
    if (this.config.debug) console.log('[WebSocket]', ...args);
  }

  /**
   * 错误日志输出
   */
  private error(...args: any[]) {
    console.error('[WebSocket]', ...args);
  }

  /**
   * 连接WebSocket服务器
   * @param url WebSocket服务器地址
   * @param protocols 子协议
   */
  public connect(url?: string, protocols?: string | string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // 如果已经连接，先断开
        if (this.ws && this.status !== SocketStatus.CLOSED) {
          this.log('已存在连接，先断开旧连接');
          this.disconnect();
        }
        const wsUrl = url || this.config.url;
        const wsProtocols = protocols || this.config.protocols;
        if (!wsUrl) {
          const error = new Error('WebSocket URL不能为空');
          this.error(error);
          reject(error);
          return;
        }
        this.config.url = wsUrl;
        this.status = SocketStatus.CONNECTING;
        this.log('开始连接:', wsUrl);

        // 创建WebSocket连接
        this.ws = new WebSocket(wsUrl, wsProtocols);
        // 连接成功
        this.ws.onopen = (event) => {
          this.status = SocketStatus.OPEN;
          this.reconnectCount = 0;
          this.isHeartbeatAlive = true;
          this.log('连接成功');

          // 启动心跳
          this.startHeartbeat();
          // 发送队列中的消息
          this.flushMessageQueue();
          // 触发open事件
          this.openHandlers.forEach((handler) => {
            try {
              handler(event);
            } catch (err) {
              this.error('open事件处理器错误:', err);
            }
          });

          resolve();
        };

        // 接收消息
        this.ws.onmessage = (event) => {
          // 解析消息
          let data = event.data;
          let parsedData = data;
          try {
            parsedData = JSON.parse(event.data);
            this.log('解析后的消息:', parsedData);
          } catch {
            // 如果解析失败，保持原始数据
            this.log('消息解析失败，使用原始数据');
          }

          // 处理心跳响应（使用解析后的数据判断）
          if (this.isHeartbeatMessage(parsedData)) {
            this.log('收到心跳响应');
            this.handleHeartbeatResponse();
            return;
          }
          this.log('触发消息处理器，处理器数量:', this.messageHandlers.size);
          // 触发消息处理器
          this.messageHandlers.forEach((handler) => {
            try {
              handler(parsedData, event);
            } catch (err) {
              this.error('消息处理器错误:', err);
            }
          });
        };

        // 连接关闭
        this.ws.onclose = (event) => {
          this.status = SocketStatus.CLOSED;
          this.log('连接关闭:', event.code, event.reason);

          this.stopHeartbeat(); // 停止心跳
          // 触发close事件
          this.closeHandlers.forEach((handler) => {
            try {
              handler(event);
            } catch (err) {
              this.error('close事件处理器错误:', err);
            }
          });
          // 非正常关闭，尝试重连
          if (event.code !== 1000 && event.code !== 1005) {
            this.attemptReconnect();
          }
        };

        // 连接错误
        this.ws.onerror = (event) => {
          this.error('连接错误:', event);
          this.status = SocketStatus.CLOSED;
          // 触发error事件
          this.errorHandlers.forEach((handler) => {
            try {
              handler(event);
            } catch (err) {
              this.error('error事件处理器错误:', err);
            }
          });
          reject(event);
        };
      } catch (err) {
        this.error('创建连接失败:', err);
        this.status = SocketStatus.CLOSED;
        reject(err);
      }
    });
  }

  /**
   * 断开连接
   * @param code 关闭代码
   * @param reason 关闭原因
   */
  public disconnect(code = 1000, reason = '客户端主动关闭'): void {
    this.log('主动断开连接');
    // 清除重连定时器
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    // 停止心跳
    this.stopHeartbeat();
    // 关闭连接
    if (this.ws) {
      this.status = SocketStatus.CLOSING;
      try {
        this.ws.close(code, reason);
      } catch (err) {
        this.error('关闭连接出错:', err);
      }
      this.ws = null;
    }

    this.status = SocketStatus.CLOSED;
  }

  /**
   * 发送消息
   * @param data 要发送的数据
   */
  public send(data: any): boolean {
    if (this.status !== SocketStatus.OPEN || !this.ws) {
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

  /**
   * 刷新消息队列
   */
  private flushMessageQueue(): void {
    if (this.messageQueue.length === 0) return;
    this.log(`发送队列中的${this.messageQueue.length}条消息`);
    while (this.messageQueue.length > 0) {
      const data = this.messageQueue.shift();
      this.send(data);
    }
  }

  /**
   * 尝试重连
   */
  private attemptReconnect(): void {
    if (this.config.reconnectAttempts !== 0 && this.reconnectCount >= this.config.reconnectAttempts) {
      this.error(`重连失败，已达到最大重连次数(${this.config.reconnectAttempts})`);
      return;
    }
    this.reconnectCount++;
    this.log(`${this.config.reconnectInterval / 1000}秒后尝试第${this.reconnectCount}次重连`);
    this.reconnectTimer = setTimeout(() => {
      this.log(`开始第${this.reconnectCount}次重连`);
      this.connect().catch((err) => {
        this.error('重连失败:', err);
      });
    }, this.config.reconnectInterval);
  }

  /**
   * 启动心跳
   * 简化版：只发送心跳，不等待响应
   */
  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      // 直接发送心跳，不检测响应
      this.sendHeartbeat();
    }, this.config.heartbeatInterval);
  }

  /**
   * 停止心跳
   */
  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    // 无需清理超时定时器，因为不再使用
  }

  /**
   * 发送心跳消息
   * 发送纯文本 "ping" 字符串
   */
  private sendHeartbeat(): void {
    if (this.ws && this.status === SocketStatus.OPEN) {
      try {
        this.ws.send('ping');
        this.log('发送心跳: ping');
      } catch (err) {
        this.error('发送心跳失败:', err);
      }
    }
  }

  /**
   * 判断是否为心跳消息
   * 简化版：不再过滤心跳消息，所有消息都传递给处理器
   */
  private isHeartbeatMessage(_data: any): boolean {
    // 始终返回 false，不过滤任何消息
    return false;
  }

  /**
   * 处理心跳响应
   * 简化版：不再处理心跳响应
   */
  private handleHeartbeatResponse(): void {
    // 不再需要处理心跳响应
  }

  /**
   * 订阅消息
   * @param handler 消息处理器
   */
  public onMessage(handler: MessageHandler): () => void {
    this.messageHandlers.add(handler);
    // 返回取消订阅函数
    return () => {
      this.messageHandlers.delete(handler);
    };
  }

  /**
   * 订阅连接打开事件
   * @param handler 事件处理器
   */
  public onOpen(handler: (event: Event) => void): () => void {
    this.openHandlers.add(handler);
    return () => {
      this.openHandlers.delete(handler);
    };
  }

  /**
   * 订阅连接关闭事件
   * @param handler 事件处理器
   */
  public onClose(handler: (event: CloseEvent) => void): () => void {
    this.closeHandlers.add(handler);
    return () => {
      this.closeHandlers.delete(handler);
    };
  }

  /**
   * 订阅错误事件
   * @param handler 事件处理器
   */
  public onError(handler: (event: Event) => void): () => void {
    this.errorHandlers.add(handler);
    return () => {
      this.errorHandlers.delete(handler);
    };
  }

  /**
   * 获取连接状态
   */
  public getStatus(): SocketStatus {
    return this.status;
  }

  /**
   * 是否已连接
   */
  public isConnected(): boolean {
    return this.status === SocketStatus.OPEN;
  }

  /**
   * 获取WebSocket实例
   */
  public getSocket(): WebSocket | null {
    return this.ws;
  }

  /**
   * 获取重连次数
   */
  public getReconnectCount(): number {
    return this.reconnectCount;
  }

  /**
   * 更新配置
   * @param options 新的配置选项
   */
  public updateConfig(options: Partial<SocketOptions>): void {
    this.config = { ...this.config, ...options };
    this.log('配置已更新:', this.config);
  }

  /**
   * 清空消息队列
   */
  public clearMessageQueue(): void {
    this.messageQueue = [];
    this.log('消息队列已清空');
  }

  /**
   * 销毁实例
   */
  public destroy(): void {
    this.log('销毁WebSocket实例');
    this.disconnect();
    this.messageHandlers.clear();
    this.openHandlers.clear();
    this.closeHandlers.clear();
    this.errorHandlers.clear();
    this.clearMessageQueue();
  }
}

// 导出单例
export default new MySocket();

// 导出类，支持创建多个实例
export { MySocket, SocketStatus };
export type { SocketOptions, MessageHandler };
