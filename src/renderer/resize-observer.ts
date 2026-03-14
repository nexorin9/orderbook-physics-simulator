// 响应式窗口管理器 - 处理窗口大小变化和 resize 事件
// Responsive Window Manager - Handle window resize events and size changes

/**
 * 尺寸监听器回调接口
 */
export interface SizeCallback {
  (width: number, height: number): void;
}

/**
 * 尺寸信息接口
 */
export interface Dimensions {
  width: number;
  height: number;
  pixelRatio: number;
}

/**
 * 响应式观察器类
 */
export class ResizeObserverWrapper {
  private callbacks: SizeCallback[] = [];
  private dimensions: Dimensions;

  
  constructor() {
    this.dimensions = this.getCurrentDimensions();
  }

  /**
   * 获取当前尺寸信息
   */
  private getCurrentDimensions(): Dimensions {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const pixelRatio = window.devicePixelRatio || 1;

    return { width, height, pixelRatio };
  }

  /**
   * 添加尺寸监听器
   *
   * @param callback - 回调函数，接收 width 和 height
   */
  onResize(callback: SizeCallback): void {
    this.callbacks.push(callback);
  }

  /**
   * 移除尺寸监听器
   *
   * @param callback - 要移除的回调函数
   */
  offResize(callback: SizeCallback): void {
    const index = this.callbacks.indexOf(callback);
    if (index !== -1) {
      this.callbacks.splice(index, 1);
    }
  }

  /**
   * 触发所有监听器
   */
  private notifyListeners(): void {
    const newDimensions = this.getCurrentDimensions();

    // 只在尺寸变化时触发
    if (
      newDimensions.width !== this.dimensions.width ||
      newDimensions.height !== this.dimensions.height
    ) {
      this.dimensions = newDimensions;

      for (const callback of this.callbacks) {
        callback(newDimensions.width, newDimensions.height);
      }
    }
  }

  /**
   * 启动监听器（添加事件监听）
   */
  start(): void {
    window.addEventListener('resize', this.handleResize.bind(this));
  }

  /**
   * 停止监听器（移除事件监听）
   */
  stop(): void {
    window.removeEventListener('resize', this.handleResize.bind(this));
  }

  /**
   * 处理 resize 事件
   */
  private handleResize(): void {
    this.notifyListeners();
  }

  /**
   * 获取当前尺寸
   */
  getCurrentSize(): Dimensions {
    return { ...this.dimensions };
  }

  /**
   * 获取宽度
   */
  getWidth(): number {
    return this.dimensions.width;
  }

  /**
   * 获取高度
   */
  getHeight(): number {
    return this.dimensions.height;
  }

  /**
   * 获取像素比例（用于高 DPI 屏幕）
   */
  getPixelRatio(): number {
    return this.dimensions.pixelRatio;
  }
}

/**
 * 响应式窗口管理器类（整合多个观察者）
 */
export class ResponsiveWindowManager {
  private resizeObserver: ResizeObserverWrapper;
  private renderCallbacks: Array<() => void> = [];
  private isInitialized: boolean = false;

  constructor() {
    this.resizeObserver = new ResizeObserverWrapper();
  }

  /**
   * 初始化窗口管理器
   *
   * @param container - 渲染容器元素
   */
   
  init(_container: HTMLElement): void {
    if (this.isInitialized) return;

    // 启动 resize 监听
    this.resizeObserver.start();

    // 初始尺寸设置
    const size = this.resizeObserver.getCurrentSize();
    this.handleResize(size.width, size.height);

    this.isInitialized = true;
  }

  /**
   * 处理尺寸变化
   */
  private handleResize(_width: number, _height: number): void {
    // Note: Parameters intentionally unused (reserved for potential future features)
    // 更新所有渲染器的尺寸
    for (const callback of this.renderCallbacks) {
      callback();
    }
  }

  /**
   * 注册渲染回调（当窗口大小改变时调用）
   *
   * @param callback - 渲染回调函数
   */
  registerRenderCallback(callback: () => void): void {
    this.renderCallbacks.push(callback);
  }

  /**
   * 移除渲染回调
   *
   * @param callback - 要移除的回调函数
   */
  unregisterRenderCallback(callback: () => void): void {
    const index = this.renderCallbacks.indexOf(callback);
    if (index !== -1) {
      this.renderCallbacks.splice(index, 1);
    }
  }

  /**
   * 获取窗口尺寸
   */
  getDimensions(): Dimensions {
    return this.resizeObserver.getCurrentSize();
  }

  /**
   * 销毁管理器
   */
  destroy(): void {
    this.resizeObserver.stop();
    this.renderCallbacks = [];
    this.isInitialized = false;
  }
}

/**
 * 创建响应式窗口管理器的工厂函数
 *
 * @returns ResponsiveWindowManager 实例
 */
export function createResponsiveWindowManager(): ResponsiveWindowManager {
  return new ResponsiveWindowManager();
}
