import { Particle } from './particle';
import { OrderBookSnapshot, OrderBookEntry } from '../models/orderbook';
import { MapperConfig } from '../visualization/mapper';
/**
 * 流动性集群（能量云）配置
 */
export interface LiquidityCluster {
    id: string;
    centerPrice: number;
    totalQuantity: number;
    spread: number;
    side: 'bid' | 'ask';
}
/**
 * 订单簿转换器配置
 */
export interface OrderBookConverterConfig extends MapperConfig {
    /** 粒子最大生命周期（帧数） */
    particleMaxLifetime?: number;
    /** 是否启用流动性集群检测 */
    enableLiquidityClusters?: boolean;
    /** 流动性集群检测阈值（相邻订单间距小于该值视为集群） */
    liquidityThreshold?: number;
    /** 集群最小总数量 */
    minClusterQuantity?: number;
    /** 粒子初始速度偏移 */
    initialVelocityOffset?: number;
}
/**
 * 默认转换器配置
 */
export declare const DEFAULT_CONVERTER_CONFIG: OrderBookConverterConfig;
/**
 * 订单簿条目转换结果
 */
export interface ConvertedEntry {
    particleId: string;
    physics: ParticlePhysics;
    entry: OrderBookEntry;
}
/**
 * 完整的订单簿转换结果
 */
export interface ConvertedOrderBook {
    ticker: string;
    timestamp: number;
    midPrice: number;
    spread: number;
    bidParticles: ConvertedEntry[];
    askParticles: ConvertedEntry[];
    liquidityClusters: LiquidityCluster[];
    totalParticles: number;
}
/**
 * 粒子物理属性（扩展版本）
 */
interface ParticlePhysics {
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
 * 订单簿转换器类
 */
export declare class OrderBookConverter {
    private config;
    private particleCounter;
    constructor(config?: Partial<OrderBookConverterConfig>);
    /**
     * 将订单簿快照转换为粒子系统
     *
     * @param snapshot - 订单簿快照数据
     * @returns 转换结果，包含 bid/ask 粒子和流动性集群
     */
    convert(snapshot: OrderBookSnapshot): ConvertedOrderBook;
    /**
     * 计算订单簿中的最大数量（用于归一化）
     */
    private calculateMaxQuantity;
    /**
     * 转换单个订单簿条目为粒子
     *
     * @param entry - 订单簿条目
     * @param side - 'bid' 或 'ask'
     * @param midPrice - 中间价（基准价格）
     * @param maxQuantity - 最大数量（用于归一化）
     * @param index - 索引位置（影响 X 轴偏移）
     * @returns 转换结果
     */
    private convertEntry;
    /**
     * 检测流动性集群（能量云）
     *
     * @param entries - 订单簿条目数组（已按价格排序）
     * @param side - 'bid' 或 'ask'
     * @returns 流动性集群数组
     */
    detectLiquidityClusters(entries: OrderBookEntry[], side: 'bid' | 'ask'): LiquidityCluster[];
    /**
     * 从价格和数量数组创建流动性集群
     */
    private createClusterFromEntries;
    /**
     * 将转换结果应用到粒子系统
     *
     * @param converted - 转换结果
     * @param simulation - 物理模拟实例
     * @returns 创建的粒子数组
     */
    applyToSimulation(converted: ConvertedOrderBook, simulation: import('./simulation').Simulation): Particle[];
    /**
     * 从转换条目创建粒子
     */
    private createParticleFromEntry;
    /**
     * 为流动性集群创建高亮粒子（能量云效果）
     */
    private createClusterParticle;
    /**
     * 将订单簿快照转换为粒子系统（便捷方法）
     *
     * @param snapshot - 订单簿快照数据
     * @returns 转换结果
     */
    convertToParticles(snapshot: OrderBookSnapshot): ConvertedOrderBook;
    /**
     * 重置转换器计数器
     */
    resetCounter(): void;
}
/**
 * 创建新的订单簿转换器
 *
 * @param config - 配置参数
 * @returns OrderBookConverter 实例
 */
export declare function createOrderBookConverter(config?: Partial<OrderBookConverterConfig>): OrderBookConverter;
export {};
