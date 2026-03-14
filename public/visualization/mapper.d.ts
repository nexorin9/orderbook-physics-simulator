import { OrderBookEntry } from '../models/orderbook';
/**
 * 映射配置接口
 */
export interface MapperConfig {
    /** 价格范围（用于归一化） */
    priceRange?: {
        min: number;
        max: number;
    };
    /** 价格到 Y 轴的缩放因子 */
    priceScaleFactor?: number;
    /** 体积到粒子大小的缩放因子 */
    volumeScaleFactor?: number;
    /** 最小粒子半径 */
    minParticleRadius?: number;
    /** 最大粒子半径 */
    maxParticleRadius?: number;
}
/**
 * 粒子物理属性
 */
export interface ParticlePhysics {
    position: {
        x: number;
        y: number;
        z: number;
    };
    radius: number;
    color: [number, number, number];
    velocity?: {
        x: number;
        y: number;
        z: number;
    };
    mass?: number;
}
/**
 * 默认映射配置
 */
export declare const DEFAULT_MAPPER_CONFIG: MapperConfig;
/**
 * 将价格映射为 3D 坐标 Y 轴
 *
 * @param price - 报价价格
 * @param midPrice - 中间价（基准价格）
 * @param config - 映射配置
 * @returns Y 轴坐标值
 */
export declare function priceToPosition(price: number, midPrice: number, config?: MapperConfig): number;
/**
 * 将成交量映射为粒子半径
 *
 * @param volume - 成交量（数量）
 * @param maxVolume - 最大成交量（用于归一化）
 * @param config - 映射配置
 * @returns 粒子半径值
 */
export declare function volumeToSize(quantity: number, maxQuantity?: number, config?: MapperConfig): number;
/**
 * 将买卖方向映射为颜色
 *
 * @param side - 'bid' 或 'ask'
 * @returns RGB 颜色数组 [r, g, b]，每个值在 0-1 范围内
 */
export declare function sideToColor(side: 'bid' | 'ask'): [number, number, number];
/**
 * 计算粒子质量（基于数量）
 *
 * @param quantity - 数量
 * @returns 粒子质量
 */
export declare function quantityToMass(quantity: number): number;
/**
 * 归一化价格序列到指定范围
 *
 * @param prices - 价格数组
 * @param range - 目标范围 [min, max]
 * @returns 归一化后的价格数组
 */
export declare function normalizePrices(prices: number[], range?: [number, number]): number[];
/**
 * 从订单簿条目提取物理属性
 *
 * @param entry - 订单簿条目
 * @param midPrice - 中间价
 * @param maxQuantity - 最大数量（用于归一化）
 * @param config - 映射配置
 * @returns 粒子物理属性
 */
export declare function mapEntryToPhysics(entry: OrderBookEntry, midPrice: number, maxQuantity?: number, config?: MapperConfig): ParticlePhysics;
/**
 * 批量映射订单簿条目到粒子物理属性
 *
 * @param entries - 订单簿条目数组（ bids 或 asks）
 * @param midPrice - 中间价
 * @param config - 映射配置
 * @returns 粒子物理属性数组
 */
export declare function mapOrderBookEntriesToPhysics(entries: OrderBookEntry[], midPrice: number, config?: MapperConfig): ParticlePhysics[];
