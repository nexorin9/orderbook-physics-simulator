import { ConvertedOrderBook } from '../physics/orderbook-converter';
export interface StatusData {
    spread: number;
    totalVolume: number;
    particleCount: number;
}
/**
 * UI 界面控制器配置
 */
export interface InterfaceConfig {
    /** 默认股票代码列表 */
    defaultSymbols?: string[];
    /** 默认时间范围选项 */
    defaultTimeRanges?: string[];
}
/**
 * 默认配置
 */
export declare const DEFAULT_INTERFACE_CONFIG: InterfaceConfig;
/**
 * UI 界面控制器类
 */
export declare class UIInterface {
    private config;
    private container?;
    private statusPanel?;
    private symbolInput?;
    private timeRangeSelect?;
    private dataModeSwitch?;
    private onDemoModeLoad?;
    constructor(config?: Partial<InterfaceConfig>);
    /**
     * 设置 Demo 模式加载回调
     *
     * @param callback - 回调函数，当 Demo 模式切换时调用
     */
    setDemoModeCallback(callback: (symbol: string) => void): void;
    /**
     * 初始化 UI 界面
     *
     * @param container - 主容器元素
     */
    init(container: HTMLElement): void;
    /**
     * 创建主布局
     */
    private createLayout;
    /**
     * 创建数据选择器面板
     */
    private createDataSelectorPanel;
    /**
     * 创建状态面板
     */
    private createStatusPanel;
    /**
     * 绑定事件处理
     */
    private bindEvents;
    /**
     * 更新股票代码建议列表
     *
     * @param value - 输入的股票代码
     */
    private updateSymbolSuggestions;
    /**
     * 更新状态面板
     *
     * @param data - 状态数据
     */
    updateStatus(data: StatusData): void;
    /**
     * 获取当前选择的股票代码
     */
    getSymbol(): string;
    /**
     * 获取当前选择的时间范围
     */
    getTimeRange(): string;
    /**
     * 获取当前模拟模式
     */
    getSimulationMode(): 'live' | 'history' | 'demo';
    /**
     * 设置股票代码
     *
     * @param symbol - 股票代码
     */
    setSymbol(symbol: string): void;
    /**
     * 设置时间范围
     *
     * @param range - 时间范围 (1d, 5d, 1m)
     */
    setTimeRange(range: string): void;
    /**
     * 设置模拟模式
     *
     * @param mode - 模式 (live, history, demo)
     */
    setSimulationMode(mode: 'live' | 'history' | 'demo'): void;
    /**
     * 加载订单簿数据
     *
     * @param converted - 转换后的订单簿数据
     */
    loadOrderBook(converted: ConvertedOrderBook): void;
    /**
     * 销毁界面
     */
    destroy(): void;
    /**
     * 发射股票代码变更事件
     */
    private emitSymbolChange;
    /**
     * 发射时间范围变更事件
     */
    private emitTimeRangeChange;
    /**
     * 发射模式变更事件
     */
    private emitModeChange;
}
/**
 * 创建 UI 界面控制器的工厂函数
 *
 * @param config - 配置参数
 * @returns UIInterface 实例
 */
export declare function createUIInterface(config?: Partial<InterfaceConfig>): UIInterface;
