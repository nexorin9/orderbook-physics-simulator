// 订单簿数据模型
// 定义订单簿结构和基本操作
/**
 * 订单簿状态枚举
 */
export var OrderBookStatus;
(function (OrderBookStatus) {
    OrderBookStatus["ACTIVE"] = "active";
    OrderBookStatus["SUSPENDED"] = "suspended";
    OrderBookStatus["CANCELLED"] = "cancelled";
    OrderBookStatus["CLOSED"] = "closed";
})(OrderBookStatus || (OrderBookStatus = {}));
/**
 * 订单簿类 - 管理订单簿数据和状态
 */
export class OrderBook {
    constructor(ticker) {
        Object.defineProperty(this, "ticker", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "timestamp", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "bids", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "asks", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "status", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: OrderBookStatus.ACTIVE
        });
        /**
         * 更新买卖价差
         */
        Object.defineProperty(this, "spread", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        /**
         * 更新中间价
         */
        Object.defineProperty(this, "midPrice", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.ticker = ticker;
        this.timestamp = Date.now();
    }
    /**
     * 更新订单簿快照
     */
    update(snapshot) {
        this.timestamp = snapshot.timestamp || Date.now();
        this.bids = snapshot.bid || [];
        this.asks = snapshot.ask || [];
        // 计算价差和中间价
        if (snapshot.spread !== undefined) {
            this.spread = snapshot.spread;
        }
        if (snapshot.midPrice !== undefined) {
            this.midPrice = snapshot.midPrice;
        }
        // 自动计算价差（如果没有提供）
        if (!this.spread && this.bids.length > 0 && this.asks.length > 0) {
            const bestBid = this.bids[0].price;
            const bestAsk = this.asks[0].price;
            this.spread = bestAsk - bestBid;
            this.midPrice = (bestBid + bestAsk) / 2;
        }
    }
    /**
     * 添加买单
     */
    addBid(entry) {
        this.bids.push({ ...entry, side: 'bid', timestamp: Date.now() });
        this.bids.sort((a, b) => b.price - a.price); // 按价格降序排列（最高价优先）
    }
    /**
     * 添加卖单
     */
    addAsk(entry) {
        this.asks.push({ ...entry, side: 'ask', timestamp: Date.now() });
        this.asks.sort((a, b) => a.price - b.price); // 按价格升序排列（最低价优先）
    }
    /**
     * 获取最佳买入价
     */
    getBestBid() {
        return this.bids.length > 0 ? this.bids[0].price : null;
    }
    /**
     * 获取最佳卖出价
     */
    getBestAsk() {
        return this.asks.length > 0 ? this.asks[0].price : null;
    }
    /**
     * 获取买方总数量
     */
    getTotalBidQuantity() {
        return this.bids.reduce((sum, entry) => sum + entry.quantity, 0);
    }
    /**
     * 获取卖方总数量
     */
    getTotalAskQuantity() {
        return this.asks.reduce((sum, entry) => sum + entry.quantity, 0);
    }
    /**
     * 获取买方订单数量
     */
    getBidCount() {
        return this.bids.length;
    }
    /**
     * 获取卖方订单数量
     */
    getAskCount() {
        return this.asks.length;
    }
    /**
     * 截断订单簿（保留前 N 级）
     */
    truncate(levels) {
        return {
            ticker: this.ticker,
            timestamp: this.timestamp,
            bid: this.bids.slice(0, levels),
            ask: this.asks.slice(0, levels),
            spread: this.spread,
            midPrice: this.midPrice
        };
    }
    /**
     * 清空订单簿
     */
    clear() {
        this.bids = [];
        this.asks = [];
        this.timestamp = Date.now();
        delete this.spread;
        delete this.midPrice;
    }
}
//# sourceMappingURL=orderbook.js.map