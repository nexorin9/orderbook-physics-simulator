// Sample Data Module - 离线演示数据模块
// 提供预生成的订单簿数据用于 Demo 模式
// 预生成的示例订单簿数据（用于离线演示）
const SAMPLE_DATA = {
    AAPL: {
        ticker: 'AAPL',
        timestamp: Date.now(),
        bid: [
            { price: 172.45, quantity: 100, timestamp: Date.now(), side: 'bid' },
            { price: 172.40, quantity: 250, timestamp: Date.now(), side: 'bid' },
            { price: 172.35, quantity: 180, timestamp: Date.now(), side: 'bid' },
            { price: 172.30, quantity: 420, timestamp: Date.now(), side: 'bid' },
            { price: 172.25, quantity: 350, timestamp: Date.now(), side: 'bid' },
        ],
        ask: [
            { price: 172.50, quantity: 150, timestamp: Date.now(), side: 'ask' },
            { price: 172.55, quantity: 200, timestamp: Date.now(), side: 'ask' },
            { price: 172.60, quantity: 180, timestamp: Date.now(), side: 'ask' },
            { price: 172.65, quantity: 300, timestamp: Date.now(), side: 'ask' },
            { price: 172.70, quantity: 250, timestamp: Date.now(), side: 'ask' },
        ],
        spread: 0.25,
        midPrice: 172.475
    },
    TSLA: {
        ticker: 'TSLA',
        timestamp: Date.now(),
        bid: [
            { price: 248.30, quantity: 300, timestamp: Date.now(), side: 'bid' },
            { price: 248.25, quantity: 450, timestamp: Date.now(), side: 'bid' },
            { price: 248.20, quantity: 200, timestamp: Date.now(), side: 'bid' },
            { price: 248.15, quantity: 380, timestamp: Date.now(), side: 'bid' },
            { price: 248.10, quantity: 520, timestamp: Date.now(), side: 'bid' },
        ],
        ask: [
            { price: 248.40, quantity: 250, timestamp: Date.now(), side: 'ask' },
            { price: 248.50, quantity: 300, timestamp: Date.now(), side: 'ask' },
            { price: 248.60, quantity: 180, timestamp: Date.now(), side: 'ask' },
            { price: 248.70, quantity: 400, timestamp: Date.now(), side: 'ask' },
            { price: 248.80, quantity: 350, timestamp: Date.now(), side: 'ask' },
        ],
        spread: 0.10,
        midPrice: 248.35
    },
    GOOGL: {
        ticker: 'GOOGL',
        timestamp: Date.now(),
        bid: [
            { price: 145.60, quantity: 200, timestamp: Date.now(), side: 'bid' },
            { price: 145.55, quantity: 350, timestamp: Date.now(), side: 'bid' },
            { price: 145.50, quantity: 280, timestamp: Date.now(), side: 'bid' },
            { price: 145.45, quantity: 420, timestamp: Date.now(), side: 'bid' },
            { price: 145.40, quantity: 300, timestamp: Date.now(), side: 'bid' },
        ],
        ask: [
            { price: 145.70, quantity: 180, timestamp: Date.now(), side: 'ask' },
            { price: 145.80, quantity: 250, timestamp: Date.now(), side: 'ask' },
            { price: 145.90, quantity: 320, timestamp: Date.now(), side: 'ask' },
            { price: 146.00, quantity: 280, timestamp: Date.now(), side: 'ask' },
            { price: 146.10, quantity: 400, timestamp: Date.now(), side: 'ask' },
        ],
        spread: 0.15,
        midPrice: 145.65
    },
    BTC: {
        ticker: 'BTC',
        timestamp: Date.now(),
        bid: [
            { price: 45230.50, quantity: 1000, timestamp: Date.now(), side: 'bid' },
            { price: 45225.00, quantity: 1500, timestamp: Date.now(), side: 'bid' },
            { price: 45220.00, quantity: 800, timestamp: Date.now(), side: 'bid' },
            { price: 45215.00, quantity: 2000, timestamp: Date.now(), side: 'bid' },
            { price: 45210.00, quantity: 1200, timestamp: Date.now(), side: 'bid' },
        ],
        ask: [
            { price: 45235.00, quantity: 900, timestamp: Date.now(), side: 'ask' },
            { price: 45240.00, quantity: 1100, timestamp: Date.now(), side: 'ask' },
            { price: 45245.00, quantity: 750, timestamp: Date.now(), side: 'ask' },
            { price: 45250.00, quantity: 1300, timestamp: Date.now(), side: 'ask' },
            { price: 45255.00, quantity: 950, timestamp: Date.now(), side: 'ask' },
        ],
        spread: 4.5,
        midPrice: 45232.5
    }
};
/**
 * 获取指定股票的示例数据
 *
 * @param ticker - 股票代码
 * @returns 订单簿快照，如果不存在则返回 null
 */
export function getSampleData(ticker) {
    const key = ticker.toUpperCase();
    const data = SAMPLE_DATA[key];
    if (!data)
        return null;
    // 确保数据是 OrderBookSnapshot 格式
    if ('bid' in data && 'ask' in data) {
        return data;
    }
    // 如果是历史数据，返回最新快照
    if (Array.isArray(data.snapshots)) {
        return data.snapshots[0];
    }
    return null;
}
/**
 * 获取所有可用的示例数据列表
 *
 * @returns 股票代码数组
 */
export function getAvailableSymbols() {
    return Object.keys(SAMPLE_DATA);
}
/**
 * 获取指定股票的历史数据（模拟时间序列）
 *
 * @param ticker - 股票代码
 * @returns 历史快照数组，如果不存在则返回空数组
 */
export function getSampleHistory(ticker) {
    const key = ticker.toUpperCase();
    // AAPL 历史数据（模拟）
    if (key === 'AAPL') {
        return [
            {
                ticker: 'AAPL',
                timestamp: Date.now() - 60 * 1000,
                bid: [
                    { price: 172.35, quantity: 100, timestamp: Date.now(), side: 'bid' },
                    { price: 172.30, quantity: 250, timestamp: Date.now(), side: 'bid' },
                    { price: 172.25, quantity: 180, timestamp: Date.now(), side: 'bid' },
                ],
                ask: [
                    { price: 172.45, quantity: 150, timestamp: Date.now(), side: 'ask' },
                    { price: 172.50, quantity: 200, timestamp: Date.now(), side: 'ask' },
                ],
                spread: 0.20,
                midPrice: 172.375
            },
            {
                ticker: 'AAPL',
                timestamp: Date.now() - 120 * 1000,
                bid: [
                    { price: 172.25, quantity: 100, timestamp: Date.now(), side: 'bid' },
                    { price: 172.20, quantity: 250, timestamp: Date.now(), side: 'bid' },
                ],
                ask: [
                    { price: 172.35, quantity: 150, timestamp: Date.now(), side: 'ask' },
                ],
                spread: 0.15,
                midPrice: 172.275
            }
        ];
    }
    // TSLA 历史数据（模拟）
    if (key === 'TSLA') {
        return [
            {
                ticker: 'TSLA',
                timestamp: Date.now() - 60 * 1000,
                bid: [
                    { price: 248.20, quantity: 300, timestamp: Date.now(), side: 'bid' },
                ],
                ask: [
                    { price: 248.35, quantity: 250, timestamp: Date.now(), side: 'ask' },
                ],
                spread: 0.15,
                midPrice: 248.275
            }
        ];
    }
    // BTC 历史数据（模拟）
    if (key === 'BTC') {
        return [
            {
                ticker: 'BTC',
                timestamp: Date.now() - 60 * 1000,
                bid: [
                    { price: 45225.00, quantity: 1000, timestamp: Date.now(), side: 'bid' },
                ],
                ask: [
                    { price: 45230.00, quantity: 900, timestamp: Date.now(), side: 'ask' },
                ],
                spread: 5.0,
                midPrice: 45227.5
            }
        ];
    }
    return [];
}
/**
 * 获取示例数据的统计信息
 */
export function getSampleStats() {
    const stats = {};
    Object.entries(SAMPLE_DATA).forEach(([ticker, data]) => {
        if ('bid' in data && 'ask' in data) {
            const snapshot = data;
            const bidTotal = snapshot.bid.reduce((sum, e) => sum + e.quantity, 0);
            const askTotal = snapshot.ask.reduce((sum, e) => sum + e.quantity, 0);
            stats[ticker] = {
                price: snapshot.midPrice ?? 0,
                spread: snapshot.spread ?? 0,
                volume: bidTotal + askTotal
            };
        }
    });
    return stats;
}
//# sourceMappingURL=sample-data.js.map