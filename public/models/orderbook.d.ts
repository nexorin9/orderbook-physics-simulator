/**
 * 订单簿条目
 */
export interface OrderBookEntry {
    price: number;
    quantity: number;
    timestamp: number;
    side: 'bid' | 'ask';
}
/**
 * 完整的订单簿快照
 */
export interface OrderBookSnapshot {
    ticker: string;
    timestamp: number;
    bid: OrderBookEntry[];
    ask: OrderBookEntry[];
    spread?: number;
    midPrice?: number;
}
/**
 * 订单簿状态枚举
 */
export declare enum OrderBookStatus {
    ACTIVE = "active",
    SUSPENDED = "suspended",
    CANCELLED = "cancelled",
    CLOSED = "closed"
}
/**
 * 订单簿类 - 管理订单簿数据和状态
 */
export declare class OrderBook {
    ticker: string;
    timestamp: number;
    bids: OrderBookEntry[];
    asks: OrderBookEntry[];
    status: OrderBookStatus;
    constructor(ticker: string);
    /**
     * 更新订单簿快照
     */
    update(snapshot: OrderBookSnapshot): void;
    /**
     * 添加买单
     */
    addBid(entry: OrderBookEntry): void;
    /**
     * 添加卖单
     */
    addAsk(entry: OrderBookEntry): void;
    /**
     * 更新买卖价差
     */
    spread?: number;
    /**
     * 更新中间价
     */
    midPrice?: number;
    /**
     * 获取最佳买入价
     */
    getBestBid(): number | null;
    /**
     * 获取最佳卖出价
     */
    getBestAsk(): number | null;
    /**
     * 获取买方总数量
     */
    getTotalBidQuantity(): number;
    /**
     * 获取卖方总数量
     */
    getTotalAskQuantity(): number;
    /**
     * 获取买方订单数量
     */
    getBidCount(): number;
    /**
     * 获取卖方订单数量
     */
    getAskCount(): number;
    /**
     * 截断订单簿（保留前 N 级）
     */
    truncate(levels: number): OrderBookSnapshot;
    /**
     * 清空订单簿
     */
    clear(): void;
}
