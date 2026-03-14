// Mock 数据生成器
// 用于离线测试的订单簿数据模拟
/**
 * 简单的随机数生成器（可复现）
 */
class PseudoRandom {
    constructor(seed = 42) {
        Object.defineProperty(this, "seed", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.seed = seed;
    }
    next() {
        // Linear congruential generator
        this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
        return this.seed / 4294967296;
    }
    nextBetween(min, max) {
        return min + (this.next() * (max - min));
    }
    nextInt(min, max) {
        return Math.floor(this.nextBetween(min, max));
    }
}
/**
 * Mock 数据生成器
 */
export class MockOrderBookGenerator {
    constructor(basePrice = 100, volatility = 0.02, seed = 42) {
        Object.defineProperty(this, "basePrice", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "volatility", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "random", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.basePrice = basePrice;
        this.volatility = volatility;
        this.random = new PseudoRandom(seed);
    }
    // Note: generateEntry method is intentionally unused in current implementation.
    // Reserved for potential future features like order entry generation.
    /**
     * 生成订单簿快照
     */
    generateSnapshot(ticker) {
        const levels = this.random.nextInt(3, 10); // 3-10 级深度
        // 生成买单（从最高价到最低价）
        const bids = [];
        for (let i = 0; i < levels; i++) {
            const price = this.basePrice - (i * 0.5 + this.random.next() * 0.5);
            const quantity = Math.floor(this.random.nextBetween(100, 5000));
            bids.push({
                price,
                quantity,
                timestamp: Date.now(),
                side: 'bid'
            });
        }
        // 生成卖单（从最低价到最高价）
        const asks = [];
        for (let i = 0; i < levels; i++) {
            const price = this.basePrice + (i * 0.5 + this.random.next() * 0.5);
            const quantity = Math.floor(this.random.nextBetween(100, 5000));
            asks.push({
                price,
                quantity,
                timestamp: Date.now(),
                side: 'ask'
            });
        }
        // 计算价差和中间价
        const bestBid = bids[0]?.price || this.basePrice;
        const bestAsk = asks[0]?.price || this.basePrice;
        const spread = bestAsk - bestBid;
        const midPrice = (bestBid + bestAsk) / 2;
        return {
            ticker: ticker.toUpperCase(),
            timestamp: Date.now(),
            bid: bids,
            ask: asks,
            spread,
            midPrice
        };
    }
    /**
     * 生成多级订单簿数据（用于模拟市场深度）
     */
    generateMultiLevelData(ticker, levels = 5) {
        const bids = [];
        const asks = [];
        for (let i = 0; i < levels; i++) {
            // 买单：价格递减
            const bidPrice = this.basePrice - (i + 1) * 0.25;
            bids.push({
                price: bidPrice,
                quantity: Math.floor(this.random.nextBetween(100, 2000)),
                timestamp: Date.now(),
                side: 'bid'
            });
            // 卖单：价格递增
            const askPrice = this.basePrice + (i + 1) * 0.25;
            asks.push({
                price: askPrice,
                quantity: Math.floor(this.random.nextBetween(100, 2000)),
                timestamp: Date.now(),
                side: 'ask'
            });
        }
        const bestBid = bids[0].price;
        const bestAsk = asks[0].price;
        return {
            ticker: ticker.toUpperCase(),
            timestamp: Date.now(),
            bid: bids,
            ask: asks,
            spread: bestAsk - bestBid,
            midPrice: (bestBid + bestAsk) / 2
        };
    }
    /**
     * 模拟订单簿变化（模拟市场动态）
     */
    simulateChanges(snapshot, changeCount = 3) {
        const newSnapshot = { ...snapshot };
        // 随机修改部分买单
        for (let i = 0; i < Math.min(changeCount, snapshot.bid.length); i++) {
            if (snapshot.bid[i]) {
                newSnapshot.bid[i] = {
                    ...snapshot.bid[i],
                    quantity: Math.floor(snapshot.bid[i].quantity * (1 + (this.random.next() - 0.5) * 0.2)),
                    timestamp: Date.now()
                };
            }
        }
        // 随机修改部分卖单
        for (let i = 0; i < Math.min(changeCount, snapshot.ask.length); i++) {
            if (snapshot.ask[i]) {
                newSnapshot.ask[i] = {
                    ...snapshot.ask[i],
                    quantity: Math.floor(snapshot.ask[i].quantity * (1 + (this.random.next() - 0.5) * 0.2)),
                    timestamp: Date.now()
                };
            }
        }
        return newSnapshot;
    }
    /**
     * 生成流动性集群（能量云）数据
     */
    generateLiquidityClusters(ticker, clusterCount = 3) {
        const clusters = [];
        for (let i = 0; i < clusterCount; i++) {
            const centerPrice = this.basePrice + (this.random.next() - 0.5) * this.volatility * this.basePrice;
            const clusterQuantity = Math.floor(this.random.nextBetween(1000, 10000));
            // 每个集群包含多个价位
            for (let j = -2; j <= 2; j++) {
                clusters.push({
                    price: centerPrice + j * 0.1,
                    quantity: Math.floor(clusterQuantity / 5),
                    timestamp: Date.now(),
                    side: this.random.next() > 0.5 ? 'bid' : 'ask'
                });
            }
        }
        // 按侧别排序
        const bids = clusters.filter(c => c.side === 'bid').sort((a, b) => b.price - a.price);
        const asks = clusters.filter(c => c.side === 'ask').sort((a, b) => a.price - b.price);
        return {
            ticker: ticker.toUpperCase(),
            timestamp: Date.now(),
            bid: bids.slice(0, 10),
            ask: asks.slice(0, 10),
            spread: asks[0]?.price - bids[0]?.price,
            midPrice: (bids[0]?.price + asks[0]?.price) / 2
        };
    }
}
// 默认生成器实例
export const defaultMockGenerator = new MockOrderBookGenerator(100, 0.02);
//# sourceMappingURL=mock-data.js.map