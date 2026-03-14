import { OrderBookSnapshot } from '../models/orderbook';
/**
 * 内存缓存类
 */
export declare class MemoryCache {
    private cache;
    private defaultTTL;
    constructor(ttlMinutes?: number);
    /**
     * 获取缓存条目
     */
    get(ticker: string): OrderBookSnapshot | null;
    /**
     * 设置缓存条目
     */
    set(ticker: string, snapshot: OrderBookSnapshot, source?: 'api' | 'mock' | 'local'): void;
    /**
     * 删除缓存条目
     */
    delete(ticker: string): boolean;
    /**
     * 清空所有缓存
     */
    clear(): void;
    /**
     * 获取缓存统计信息
     */
    getStats(): {
        size: number;
        entries: Array<{
            ticker: string;
            age: number;
        }>;
    };
    /**
     * 获取所有缓存的 tickers
     */
    getTickers(): string[];
}
/**
 * 缓存管理器 - 整合内存和文件系统缓存
 */
export declare class CacheManager {
    private memoryCache;
    private cacheDir?;
    constructor(ttlMinutes?: number, cacheDir?: string);
    /**
     * 获取缓存（优先内存，后文件）
     */
    getCachedSnapshot(ticker: string): Promise<OrderBookSnapshot | null>;
    /**
     * 设置缓存（同时写入内存和文件）
     */
    cacheSnapshot(ticker: string, snapshot: OrderBookSnapshot, source?: 'api' | 'mock'): Promise<void>;
    /**
     * 删除缓存
     */
    removeCachedSnapshot(ticker: string): Promise<boolean>;
    /**
     * 刷新缓存（强制重新获取数据）
     */
    refreshCache(ticker: string): Promise<boolean>;
    /**
     * 获取缓存统计信息
     */
    getStats(): {
        memory: unknown;
        fileSystem?: string;
    };
    private loadFromFileSystem;
    private saveToFileSystem;
    private clearFromFileSystem;
}
export declare const defaultCacheManager: CacheManager;
