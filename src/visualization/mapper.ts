// 金融数据到物理参数的映射器
// 将订单簿数据转换为粒子系统的物理参数

import { OrderBookEntry } from '../models/orderbook';

/**
 * 映射配置接口
 */
export interface MapperConfig {
  /** 价格范围（用于归一化） */
  priceRange?: { min: number; max: number };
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
  position: { x: number; y: number; z: number };
  radius: number;
  color: [number, number, number];
  velocity?: { x: number; y: number; z: number };
  mass?: number;
}

/**
 * 默认映射配置
 */
export const DEFAULT_MAPPER_CONFIG: MapperConfig = {
  priceScaleFactor: 10,
  volumeScaleFactor: 0.5,
  minParticleRadius: 2,
  maxParticleRadius: 20,
};

/**
 * 将价格映射为 3D 坐标 Y 轴
 *
 * @param price - 报价价格
 * @param midPrice - 中间价（基准价格）
 * @param config - 映射配置
 * @returns Y 轴坐标值
 */
export function priceToPosition(
  price: number,
  midPrice: number,
  config?: MapperConfig
): number {
  // 计算价格与中间价的偏移量
  const priceOffset = price - midPrice;

  // 应用缩放因子，将价格偏移转换为 Y 轴坐标
  const scaleFactor = config?.priceScaleFactor ?? DEFAULT_MAPPER_CONFIG.priceScaleFactor;
  return priceOffset * (scaleFactor ?? 10);
}

/**
 * 将成交量映射为粒子半径
 *
 * @param volume - 成交量（数量）
 * @param maxVolume - 最大成交量（用于归一化）
 * @param config - 映射配置
 * @returns 粒子半径值
 */
export function volumeToSize(
  quantity: number,
  maxQuantity?: number,
  config?: MapperConfig
): number {
  const minRadius = config?.minParticleRadius ?? DEFAULT_MAPPER_CONFIG.minParticleRadius;
  const maxRadius = config?.maxParticleRadius ?? DEFAULT_MAPPER_CONFIG.maxParticleRadius;

  // 如果没有提供最大值，返回最小半径
  if (!maxQuantity || maxQuantity <= 0) {
    return minRadius ?? 2;
  }

  // 归一化数量（0 到 1）
  const normalizedVolume = Math.min(quantity / maxQuantity, 1);

  // 映射到半径范围
  return (minRadius ?? 2) + ((maxRadius ?? 20) - (minRadius ?? 2)) * normalizedVolume;
}

/**
 * 将买卖方向映射为颜色
 *
 * @param side - 'bid' 或 'ask'
 * @returns RGB 颜色数组 [r, g, b]，每个值在 0-1 范围内
 */
export function sideToColor(side: 'bid' | 'ask'): [number, number, number] {
  // 买单 - 蓝色 (0, 0, 1)
  if (side === 'bid') {
    return [0.2, 0.3, 1.0];
  }

  // 卖单 - 红色 (1, 0, 0)
  // return [1.0, 0.2, 0.2];
  return [1.0, 0.25, 0.25];
}

/**
 * 计算粒子质量（基于数量）
 *
 * @param quantity - 数量
 * @returns 粒子质量
 */
export function quantityToMass(quantity: number): number {
  // 质量与数量成正比
  return Math.max(quantity, 1);
}

/**
 * 归一化价格序列到指定范围
 *
 * @param prices - 价格数组
 * @param range - 目标范围 [min, max]
 * @returns 归一化后的价格数组
 */
export function normalizePrices(
  prices: number[],
  range: [number, number] = [0, 1]
): number[] {
  if (prices.length === 0) return [];

  const min = Math.min(...prices);
  const max = Math.max(...prices);

  if (min === max) {
    // 所有价格相同，返回范围中点
    const mid = (range[0] + range[1]) / 2;
    return prices.map(() => mid);
  }

  const [minRange, maxRange] = range;
  return prices.map(price =>
    minRange + (maxRange - minRange) * ((price - min) / (max - min))
  );
}

/**
 * 从订单簿条目提取物理属性
 *
 * @param entry - 订单簿条目
 * @param midPrice - 中间价
 * @param maxQuantity - 最大数量（用于归一化）
 * @param config - 映射配置
 * @returns 粒子物理属性
 */
export function mapEntryToPhysics(
  entry: OrderBookEntry,
  midPrice: number,
  maxQuantity?: number,
  config: MapperConfig = DEFAULT_MAPPER_CONFIG
): ParticlePhysics {
  const y = priceToPosition(entry.price, midPrice, config);
  const radius = volumeToSize(entry.quantity, maxQuantity, config);
  const color = sideToColor(entry.side);

  return {
    position: { x: 0, y, z: 0 },
    radius,
    color,
    velocity: { x: 0, y: 0, z: 0 }
  };
}

/**
 * 批量映射订单簿条目到粒子物理属性
 *
 * @param entries - 订单簿条目数组（ bids 或 asks）
 * @param midPrice - 中间价
 * @param config - 映射配置
 * @returns 粒子物理属性数组
 */
export function mapOrderBookEntriesToPhysics(
  entries: OrderBookEntry[],
  midPrice: number,
  config: MapperConfig = DEFAULT_MAPPER_CONFIG
): ParticlePhysics[] {
  if (entries.length === 0) return [];

  // 计算最大数量用于归一化
  const maxQuantity = Math.max(...entries.map(e => e.quantity));

  return entries.map(entry =>
    mapEntryToPhysics(entry, midPrice, maxQuantity, config)
  );
}
