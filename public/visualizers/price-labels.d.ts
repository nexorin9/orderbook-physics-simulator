import * as THREE from 'three';
/**
 * 价格标签配置接口
 */
export interface PriceLabelConfig {
    /** 标签字体大小（默认：14px） */
    fontSize?: string;
    /** 标签颜色（默认：#ffffff） */
    color?: string;
    /** 背景色（默认：rgba(0, 0, 0, 0.7)） */
    backgroundColor?: string;
    /** 是否显示买卖分区标签（默认：true） */
    showSpreadLabel?: boolean;
    /** 标签偏移量（像素） */
    offset?: number;
}
/**
 * 默认价格标签配置
 */
export declare const DEFAULT_PRICE_LABEL_CONFIG: PriceLabelConfig;
/**
 * 价格标签管理器类
 */
export declare class PriceLabelManager {
    private scene;
    private camera;
    private config;
    private labelRenderer;
    private container;
    private bidLabels;
    private askLabels;
    private spreadBarrier;
    private spreadLabel;
    constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera, config?: Partial<PriceLabelConfig>);
    /**
     * 初始化 CSS2DRenderer
     */
    private initLabelRenderer;
    /**
     * 设置渲染容器（通常为 main container）
     *
     * @param container - DOM 容器元素
     */
    setContainer(container: HTMLElement): void;
    /**
     * 创建价格标签 DOM 元素
     *
     * @param price - 价格数值
     * @param side - 标签侧（'bid' 或 'ask'）
     * @returns HTMLDivElement
     */
    private createPriceLabelElement;
    /**
     * 更新买单标签
     *
     * @param prices - 买单价格数组
     */
    updateBidLabels(prices: number[]): void;
    /**
     * 更新卖单标签
     *
     * @param prices - 卖单价格数组
     */
    updateAskLabels(prices: number[]): void;
    /**
     * 创建买卖价差屏障（半透明屏障）
     *
     * @param bidPrice - 最佳买单价格
     * @param askPrice - 最佳卖单价格
     */
    updateSpreadBarrier(bidPrice: number, askPrice: number): void;
    /**
     * 更新所有价格标签
     *
     * @param bidPrices - 买单价格数组
     * @param askPrices - 卖单价格数组
     */
    updatePrices(bidPrices: number[], askPrices: number[]): void;
    /**
     * 清空所有价格标签
     */
    clearLabels(): void;
    /**
     * 渲染标签（需要在 Three.js 主循环中调用）
     */
    renderLabels(): void;
    /**
     * 销毁价格标签管理器
     */
    destroy(): void;
}
/**
 * 创建价格标签管理器的工厂函数
 *
 * @param scene - Three.js 场景
 * @param camera - 相机实例
 * @param config - 配置参数
 * @returns PriceLabelManager 实例
 */
export declare function createPriceLabelManager(scene: THREE.Scene, camera: THREE.PerspectiveCamera, config?: Partial<PriceLabelConfig>): PriceLabelManager;
