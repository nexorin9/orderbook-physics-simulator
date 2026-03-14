// 订单簿到物理系统的转换器
// OrderBook to Physics Converter - Converts orderbook data to particle physics system
//
// Bid side particles: 价格→Y 轴负方向，数量→大小
// Ask side particles: 价格→Y 轴正方向，数量→大小
import { Particle } from './particle';
import { priceToPosition, volumeToSize, sideToColor, quantityToMass, DEFAULT_MAPPER_CONFIG, } from '../visualization/mapper';
/**
 * 默认转换器配置
 */
export const DEFAULT_CONVERTER_CONFIG = {
    ...DEFAULT_MAPPER_CONFIG,
    particleMaxLifetime: 1000,
    enableLiquidityClusters: true,
    liquidityThreshold: 0.5, // 价格单位
    minClusterQuantity: 500,
    initialVelocityOffset: 0.05,
};
/**
 * 订单簿转换器类
 */
export class OrderBookConverter {
    constructor(config = {}) {
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "particleCounter", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        this.config = { ...DEFAULT_CONVERTER_CONFIG, ...config };
    }
    /**
     * 将订单簿快照转换为粒子系统
     *
     * @param snapshot - 订单簿快照数据
     * @returns 转换结果，包含 bid/ask 粒子和流动性集群
     */
    convert(snapshot) {
        // 计算中间价（如果快照中没有提供）
        const calculatedMidPrice = snapshot.midPrice ?? (snapshot.bid.length > 0 && snapshot.ask.length > 0
            ? (snapshot.bid[0].price + snapshot.ask[0].price) / 2
            : 100);
        const { spread = 0 } = snapshot;
        const maxQuantity = this.calculateMaxQuantity(snapshot);
        // 转换买单
        const bidParticles = snapshot.bid.map((entry, index) => this.convertEntry(entry, 'bid', calculatedMidPrice, maxQuantity, index));
        // 转换卖单
        const askParticles = snapshot.ask.map((entry, index) => this.convertEntry(entry, 'ask', calculatedMidPrice, maxQuantity, index));
        // 检测流动性集群（能量云）
        let liquidityClusters = [];
        if (this.config.enableLiquidityClusters) {
            liquidityClusters = [
                ...this.detectLiquidityClusters(snapshot.bid, 'bid'),
                ...this.detectLiquidityClusters(snapshot.ask, 'ask'),
            ];
        }
        return {
            ticker: snapshot.ticker,
            timestamp: snapshot.timestamp,
            midPrice: calculatedMidPrice,
            spread: spread ?? 0,
            bidParticles,
            askParticles,
            liquidityClusters,
            totalParticles: bidParticles.length + askParticles.length,
        };
    }
    /**
     * 计算订单簿中的最大数量（用于归一化）
     */
    calculateMaxQuantity(snapshot) {
        const allQuantities = [
            ...snapshot.bid.map(e => e.quantity),
            ...snapshot.ask.map(e => e.quantity),
        ];
        const max = Math.max(...allQuantities);
        return max > 0 ? max : 1;
    }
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
    convertEntry(entry, side, midPrice, maxQuantity, index) {
        const { price, quantity } = entry;
        // 计算物理属性
        const yPosition = priceToPosition(price, midPrice, this.config);
        const radius = volumeToSize(quantity, maxQuantity, this.config);
        // X 轴偏移：根据索引位置排列成扇形
        const xOffset = (index - 5) * 2; // 默认每级间距 2 单位
        // Z 轴偏移：bid 和 ask 分开到不同平面
        const zOffset = side === 'bid' ? -5 : 5;
        // 颜色映射（买单蓝色，卖单红色）
        const color = sideToColor(side);
        // 质量计算
        const mass = quantityToMass(quantity);
        // 初始速度：根据买卖方向和价格偏离中间价程度决定
        const priceDeviation = (price - midPrice) / midPrice;
        const velocityY = -priceDeviation * (this.config.initialVelocityOffset || 0.05);
        const physics = {
            position: { x: xOffset, y: yPosition, z: zOffset },
            radius,
            color,
            velocity: { x: 0, y: velocityY, z: 0 },
            mass,
        };
        // 生成粒子 ID
        this.particleCounter++;
        const particleId = `${side}-${this.particleCounter}`;
        return {
            particleId,
            physics,
            entry,
        };
    }
    /**
     * 检测流动性集群（能量云）
     *
     * @param entries - 订单簿条目数组（已按价格排序）
     * @param side - 'bid' 或 'ask'
     * @returns 流动性集群数组
     */
    detectLiquidityClusters(entries, side) {
        if (entries.length < 2)
            return [];
        const clusters = [];
        let currentCluster = null;
        const threshold = this.config.liquidityThreshold || 0.5;
        for (let i = 0; i < entries.length; i++) {
            const entry = entries[i];
            if (!currentCluster) {
                // 开始新集群
                currentCluster = { prices: [entry.price], quantities: [entry.quantity] };
            }
            else {
                const lastPrice = currentCluster.prices[currentCluster.prices.length - 1];
                const priceDiff = Math.abs(entry.price - lastPrice);
                if (priceDiff <= threshold) {
                    // 属于同一集群
                    currentCluster.prices.push(entry.price);
                    currentCluster.quantities.push(entry.quantity);
                }
                else {
                    // 结束当前集群，检查是否足够大
                    const totalQuantity = currentCluster.quantities.reduce((sum, q) => sum + q, 0);
                    if (totalQuantity >= (this.config.minClusterQuantity || 500)) {
                        clusters.push(this.createClusterFromEntries(currentCluster.prices, currentCluster.quantities, side));
                    }
                    // 开始新集群
                    currentCluster = { prices: [entry.price], quantities: [entry.quantity] };
                }
            }
            // 处理最后一个条目
            if (i === entries.length - 1 && currentCluster) {
                const totalQuantity = currentCluster.quantities.reduce((sum, q) => sum + q, 0);
                if (totalQuantity >= (this.config.minClusterQuantity || 500)) {
                    clusters.push(this.createClusterFromEntries(currentCluster.prices, currentCluster.quantities, side));
                }
            }
        }
        return clusters;
    }
    /**
     * 从价格和数量数组创建流动性集群
     */
    createClusterFromEntries(prices, quantities, side) {
        const centerPrice = prices.reduce((sum, p) => sum + p, 0) / prices.length;
        const totalQuantity = quantities.reduce((sum, q) => sum + q, 0);
        const priceRange = Math.max(...prices) - Math.min(...prices);
        return {
            id: `cluster-${this.particleCounter}-${Math.random().toString(36).substr(2, 8)}`,
            centerPrice,
            totalQuantity,
            spread: priceRange,
            side,
        };
    }
    /**
     * 将转换结果应用到粒子系统
     *
     * @param converted - 转换结果
     * @param simulation - 物理模拟实例
     * @returns 创建的粒子数组
     */
    applyToSimulation(converted, simulation) {
        const { bidParticles, askParticles } = converted;
        const allEntries = [...bidParticles, ...askParticles];
        const particles = [];
        for (const entry of allEntries) {
            const particle = this.createParticleFromEntry(entry);
            simulation.addParticle(particle);
            particles.push(particle);
        }
        // 为流动性集群创建高亮粒子
        for (const cluster of converted.liquidityClusters) {
            const clusterParticle = this.createClusterParticle(cluster, converted.midPrice);
            if (clusterParticle) {
                simulation.addParticle(clusterParticle);
                particles.push(clusterParticle);
            }
        }
        return particles;
    }
    /**
     * 从转换条目创建粒子
     */
    createParticleFromEntry(entry) {
        const { particleId, physics } = entry;
        // 根据买卖方向设置电荷（用于电磁力）
        const charge = entry.entry.side === 'bid' ? -1 : 1;
        return new Particle(particleId, {
            initialPosition: { ...physics.position },
            position: { ...physics.position },
            velocity: { ...entry.physics.velocity },
            radius: physics.radius,
            color: physics.color,
            mass: physics.mass || 100,
            charge,
            status: 'active',
            lifetime: this.config.particleMaxLifetime || 1000,
            maxLifetime: this.config.particleMaxLifetime || 1000,
        });
    }
    /**
     * 为流动性集群创建高亮粒子（能量云效果）
     */
    createClusterParticle(cluster, midPrice) {
        // 计算集群在物理空间中的位置
        const yPosition = priceToPosition(cluster.centerPrice, midPrice, this.config);
        // 集群粒子更大，更亮
        const baseRadius = volumeToSize(cluster.totalQuantity, cluster.totalQuantity * 2);
        const radius = baseRadius * 1.5; // 集群粒子放大 1.5 倍
        // 集群粒子颜色：橙色/黄色（高亮）
        const color = [1.0, 0.65, 0.0]; // 橙色
        const charge = cluster.side === 'bid' ? -2 : 2;
        return new Particle(`cluster-${cluster.id}`, {
            initialPosition: { x: 0, y: yPosition, z: cluster.side === 'bid' ? -10 : 10 },
            position: { x: 0, y: yPosition, z: cluster.side === 'bid' ? -10 : 10 },
            velocity: { x: 0, y: 0, z: 0 },
            radius,
            color,
            mass: cluster.totalQuantity / 50,
            charge,
            status: 'active',
            lifetime: this.config.particleMaxLifetime || 1000,
            maxLifetime: this.config.particleMaxLifetime || 1000,
        });
    }
    /**
     * 将订单簿快照转换为粒子系统（便捷方法）
     *
     * @param snapshot - 订单簿快照数据
     * @returns 转换结果
     */
    convertToParticles(snapshot) {
        return this.convert(snapshot);
    }
    /**
     * 重置转换器计数器
     */
    resetCounter() {
        this.particleCounter = 0;
    }
}
/**
 * 创建新的订单簿转换器
 *
 * @param config - 配置参数
 * @returns OrderBookConverter 实例
 */
export function createOrderBookConverter(config = {}) {
    return new OrderBookConverter(config);
}
//# sourceMappingURL=orderbook-converter.js.map