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
export declare class ResizeObserverWrapper {
    private callbacks;
    private dimensions;
    constructor();
    /**
     * 获取当前尺寸信息
     */
    private getCurrentDimensions;
    /**
     * 添加尺寸监听器
     *
     * @param callback - 回调函数，接收 width 和 height
     */
    onResize(callback: SizeCallback): void;
    /**
     * 移除尺寸监听器
     *
     * @param callback - 要移除的回调函数
     */
    offResize(callback: SizeCallback): void;
    /**
     * 触发所有监听器
     */
    private notifyListeners;
    /**
     * 启动监听器（添加事件监听）
     */
    start(): void;
    /**
     * 停止监听器（移除事件监听）
     */
    stop(): void;
    /**
     * 处理 resize 事件
     */
    private handleResize;
    /**
     * 获取当前尺寸
     */
    getCurrentSize(): Dimensions;
    /**
     * 获取宽度
     */
    getWidth(): number;
    /**
     * 获取高度
     */
    getHeight(): number;
    /**
     * 获取像素比例（用于高 DPI 屏幕）
     */
    getPixelRatio(): number;
}
/**
 * 响应式窗口管理器类（整合多个观察者）
 */
export declare class ResponsiveWindowManager {
    private resizeObserver;
    private renderCallbacks;
    private isInitialized;
    constructor();
    /**
     * 初始化窗口管理器
     *
     * @param container - 渲染容器元素
     */
    init(_container: HTMLElement): void;
    /**
     * 处理尺寸变化
     */
    private handleResize;
    /**
     * 注册渲染回调（当窗口大小改变时调用）
     *
     * @param callback - 渲染回调函数
     */
    registerRenderCallback(callback: () => void): void;
    /**
     * 移除渲染回调
     *
     * @param callback - 要移除的回调函数
     */
    unregisterRenderCallback(callback: () => void): void;
    /**
     * 获取窗口尺寸
     */
    getDimensions(): Dimensions;
    /**
     * 销毁管理器
     */
    destroy(): void;
}
/**
 * 创建响应式窗口管理器的工厂函数
 *
 * @returns ResponsiveWindowManager 实例
 */
export declare function createResponsiveWindowManager(): ResponsiveWindowManager;
