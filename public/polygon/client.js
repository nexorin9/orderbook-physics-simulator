// Polygon.io API Client Wrapper
// 提供股票实时行情和历史 K 线数据的封装
const BASE_URL = 'https://api.polygon.io';
// 模拟数据生成器（用于离线测试）
export class MockDataGenerator {
    constructor() {
        Object.defineProperty(this, "seed", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 100
        });
    }
    rand() {
        this.seed = (this.seed * 930447654321) % 1000000007;
        return (this.seed % 10000) / 10000;
    }
    generateSampleAggregate(timestamp, basePrice = 100) {
        const volatility = basePrice * 0.02;
        const open = basePrice + (this.rand() - 0.5) * volatility * 0.5;
        const close = open + (this.rand() - 0.5) * volatility;
        const high = Math.max(open, close) + this.rand() * volatility * 0.5;
        const low = Math.min(open, close) - this.rand() * volatility * 0.5;
        const volume = Math.floor(this.rand() * 1000000);
        return {
            avg: (high + low) / 2,
            close,
            high,
            low,
            open,
            timestamp,
            volume,
            vwap: close + (this.rand() - 0.5) * volatility * 0.1
        };
    }
    generateSampleQuote() {
        return {
            ask_price: 100 + this.rand() * 5,
            ask_size: Math.floor(this.rand() * 100),
            bid_price: 95 + this.rand() * 5,
            bid_size: Math.floor(this.rand() * 100),
            last_traded_size: Math.floor(this.rand() * 100),
            trade_activity: 'active',
            updated_at: new Date().toISOString()
        };
    }
    generateSampleSnapshot(ticker) {
        const basePrice = ticker === 'BTC' ? 45000 : (ticker === 'ETH' ? 3000 : 100);
        return {
            ticker,
            status: 'OK',
            daily_bar: this.generateSampleAggregate(Date.now(), basePrice),
            last_quote: this.generateSampleQuote(),
            last_trade: this.generateSampleQuote(),
            timestamp: Date.now()
        };
    }
}
// API 客户端核心类
export class PolygonClient {
    constructor(config) {
        Object.defineProperty(this, "apiKey", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "baseUrl", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "retryCount", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 3
        });
        Object.defineProperty(this, "retryDelay", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 1000
        });
        Object.defineProperty(this, "mockGenerator", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new MockDataGenerator()
        });
        this.apiKey = config.apiKey;
        this.baseUrl = config.baseUrl || BASE_URL;
        if (config.retryCount !== undefined) {
            this.retryCount = config.retryCount;
        }
        if (config.retryDelay !== undefined) {
            this.retryDelay = config.retryDelay;
        }
    }
    // 检查是否配置了 API key
    hasApiKey() {
        return !!this.apiKey && this.apiKey !== 'your_api_key_here';
    }
    // 构建请求 URL
    buildUrl(endpoint, params) {
        const url = new URL(`${this.baseUrl}${endpoint}`);
        if (this.hasApiKey()) {
            url.searchParams.set('apiKey', this.apiKey);
        }
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                url.searchParams.set(key, String(value));
            });
        }
        return url.toString();
    }
    // 处理响应
    async handleResponse(response) {
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Polygon API Error: ${response.status} - ${JSON.stringify(errorData)}`);
        }
        return response.json();
    }
    // 带重试的请求
    async fetchWithRetry(url, options) {
        let lastError = null;
        for (let i = 0; i < this.retryCount; i++) {
            try {
                const response = await fetch(url, {
                    ...options,
                    headers: {
                        'Accept': 'application/json',
                        ...(options?.headers || {})
                    }
                });
                return this.handleResponse(response);
            }
            catch (error) {
                lastError = error;
                if (i < this.retryCount - 1) {
                    await new Promise(resolve => setTimeout(resolve, this.retryDelay * (i + 1)));
                }
            }
        }
        throw new Error(`Failed after ${this.retryCount} retries: ${lastError?.message}`);
    }
    // 获取历史 K 线数据
    // Endpoint: GET /v2/stocks/{ticker}/aggregates/{date}
    async getHistoricalData(ticker, period, _limit // Reserved for future API pagination support
    ) {
        if (!this.hasApiKey()) {
            // Mock 模式
            console.log(`[PolygonClient] Using mock data for ${ticker} (historical)`);
            const aggregates = [];
            const now = Date.now();
            const days = period === 'month' ? 30 : period === 'year' ? 365 : 1;
            for (let i = 0; i < days; i++) {
                aggregates.push(this.mockGenerator.generateSampleAggregate(now - i * 24 * 60 * 60 * 1000));
            }
            return aggregates;
        }
        // 实际 API 调用（需要配置 API key）
        const url = this.buildUrl(`/v2/stocks/${ticker}/aggregates`, {
            ticker,
            multiplier: '1',
            type: period === 'month' ? 'minute' : period === 'year' ? 'day' : 'day'
        });
        // 注意：需要使用 date 或 from/to 参数
        const result = await this.fetchWithRetry(url);
        return result.results || [];
    }
    // 获取实时行情（Quote）
    // Endpoint: GET /v1/quote/{ticker}
    async getQuote(ticker) {
        if (!this.hasApiKey()) {
            console.log(`[PolygonClient] Using mock data for ${ticker} (quote)`);
            return this.mockGenerator.generateSampleQuote();
        }
        const url = this.buildUrl(`/v1/quote/${ticker}`);
        const result = await this.fetchWithRetry(url);
        if (result.results && result.results.last_quote) {
            return result.results.last_quote;
        }
        return null;
    }
    // 获取股票快照
    async getSnapshot(ticker) {
        if (!this.hasApiKey()) {
            console.log(`[PolygonClient] Using mock data for ${ticker} (snapshot)`);
            return this.mockGenerator.generateSampleSnapshot(ticker);
        }
        const url = this.buildUrl(`/v2/snapshot/US/stocks/${ticker}`);
        const result = await this.fetchWithRetry(url);
        if (result.results && Array.isArray(result.results)) {
            return result.results[0] || null;
        }
        return null;
    }
    // 批量获取多个股票的快照
    async getMultiSnapshot(tickers) {
        const promises = tickers.map(ticker => this.getSnapshot(ticker));
        return Promise.all(promises);
    }
}
// 导出默认实例（需要通过 setApiKey 配置）
const defaultClient = new PolygonClient({ apiKey: '' });
export const createClient = (apiKey) => {
    return new PolygonClient({ apiKey });
};
export const getClient = () => {
    return defaultClient;
};
export const setApiKey = (apiKey) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    defaultClient.apiKey = apiKey;
};
//# sourceMappingURL=client.js.map