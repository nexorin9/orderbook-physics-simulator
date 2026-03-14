import * as THREE from 'three';
/**
 * 分隔器配置接口
 */
export interface SpreadSeparatorConfig {
    /** 分隔屏障颜色（默认：黄色） */
    color?: number | string;
    /** 分隔屏障透明度（默认：0.15） */
    opacity?: number;
    /** 显示价差数值标签（默认：true） */
    showSpreadValue?: boolean;
}
/**
 * 默认分隔器配置
 */
export declare const DEFAULT_SPREAD_SEPARATOR_CONFIG: SpreadSeparatorConfig;
/**
 * 分隔器类 - 创建买卖分区的视觉分隔
 */
export declare class SpreadSeparator {
    private scene;
    private config;
    private barrierMesh;
    private currentBidPrice;
    private currentAskPrice;
    private currentSpread;
    constructor(scene: THREE.Scene, config?: Partial<SpreadSeparatorConfig>);
    /**
     * 初始化分隔屏障
     */
    private initBarrier;
    /**
     * 更新分隔器位置和大小
     *
     * @param bidPrice - 最佳买单价格
     * @param askPrice - 最佳卖单价格
     */
    update(bidPrice: number, askPrice: number): void;
    /**
     * 设置颜色主题
     *
     * @param color - 颜色值（十六进制或 CSS 字符串）
     */
    setColor(color: number | string): void;
    /**
     * 设置透明度
     *
     * @param opacity - 透明度值 (0-1)
     */
    setOpacity(opacity: number): void;
    /**
     * 获取当前价差数据
     */
    getSpreadData(): {
        bid: number | null;
        ask: number | null;
        spread: number | null;
    };
    /**
     * 销毁分隔器
     */
    destroy(): void;
}
/**
 * 创建分隔器的工厂函数
 *
 * @param scene - Three.js 场景
 * @param config - 配置参数
 * @returns SpreadSeparator 实例
 */
export declare function createSpreadSeparator(scene: THREE.Scene, config?: Partial<SpreadSeparatorConfig>): SpreadSeparator;
