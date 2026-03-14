export interface PolygonResponse<T> {
    results?: T;
    status?: string;
    request_id?: string;
    count?: number;
}
export interface StockAggregate {
    avg: number;
    close: number;
    high: number;
    low: number;
    open: number;
    timestamp: number;
    volume: number;
    vwap: number;
}
export interface QuoteData {
    ask_price: number;
    ask_size: number;
    bid_price: number;
    bid_size: number;
    last_traded_size: number;
    trade_activity: string;
    updated_at: string;
}
export interface StockSnapshot {
    ticker: string;
    status: string;
    daily_bar: StockAggregate;
    last_quote: QuoteData;
    last_trade: QuoteData;
    timestamp: number;
}
interface PolygonClientConfig {
    apiKey: string;
    baseUrl?: string;
    retryCount?: number;
    retryDelay?: number;
}
export declare class MockDataGenerator {
    private seed;
    private rand;
    generateSampleAggregate(timestamp: number, basePrice?: number): StockAggregate;
    generateSampleQuote(): QuoteData;
    generateSampleSnapshot(ticker: string): StockSnapshot;
}
export declare class PolygonClient {
    private apiKey;
    private baseUrl;
    private retryCount;
    private retryDelay;
    private mockGenerator;
    constructor(config: PolygonClientConfig);
    hasApiKey(): boolean;
    private buildUrl;
    private handleResponse;
    private fetchWithRetry;
    getHistoricalData(ticker: string, period?: 'day' | 'month' | 'year', _limit?: number): Promise<StockAggregate[]>;
    getQuote(ticker: string): Promise<QuoteData | null>;
    getSnapshot(ticker: string): Promise<StockSnapshot | null>;
    getMultiSnapshot(tickers: string[]): Promise<(StockSnapshot | null)[]>;
}
export declare const createClient: (apiKey: string) => PolygonClient;
export declare const getClient: () => PolygonClient;
export declare const setApiKey: (apiKey: string) => void;
export {};
