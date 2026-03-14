import { OrderBookSnapshot } from '../models/orderbook';
/**
 * Mock 数据生成器
 */
export declare class MockOrderBookGenerator {
    private basePrice;
    private volatility;
    private random;
    constructor(basePrice?: number, volatility?: number, seed?: number);
    /**
     * 生成订单簿快照
     */
    generateSnapshot(ticker: string): OrderBookSnapshot;
    /**
     * 生成多级订单簿数据（用于模拟市场深度）
     */
    generateMultiLevelData(ticker: string, levels?: number): OrderBookSnapshot;
    /**
     * 模拟订单簿变化（模拟市场动态）
     */
    simulateChanges(snapshot: OrderBookSnapshot, changeCount?: number): OrderBookSnapshot;
    /**
     * 生成流动性集群（能量云）数据
     */
    generateLiquidityClusters(ticker: string, clusterCount?: number): OrderBookSnapshot;
}
export declare const defaultMockGenerator: MockOrderBookGenerator;
