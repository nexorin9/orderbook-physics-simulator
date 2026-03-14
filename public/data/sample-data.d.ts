import { OrderBookSnapshot } from '../models/orderbook';
/**
 * 单个股票的示例数据
 */
export interface StockSampleData {
    ticker: string;
    snapshot: OrderBookSnapshot;
    history?: OrderBookSnapshot[];
}
/**
 * 所有示例数据集合
 */
export interface SampleData {
    [ticker: string]: OrderBookSnapshot | {
        snapshots: OrderBookSnapshot[];
    };
}
/**
 * 获取指定股票的示例数据
 *
 * @param ticker - 股票代码
 * @returns 订单簿快照，如果不存在则返回 null
 */
export declare function getSampleData(ticker: string): OrderBookSnapshot | null;
/**
 * 获取所有可用的示例数据列表
 *
 * @returns 股票代码数组
 */
export declare function getAvailableSymbols(): string[];
/**
 * 获取指定股票的历史数据（模拟时间序列）
 *
 * @param ticker - 股票代码
 * @returns 历史快照数组，如果不存在则返回空数组
 */
export declare function getSampleHistory(ticker: string): OrderBookSnapshot[];
/**
 * 获取示例数据的统计信息
 */
export declare function getSampleStats(): Record<string, {
    price: number;
    spread: number;
    volume: number;
}>;
