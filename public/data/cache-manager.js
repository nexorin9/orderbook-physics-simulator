// 缓存管理器
// 实现订单簿数据的本地缓存策略
// Note: FileSystemCache interface was removed as it's not used in current implementation.
// Reserved for potential future file system caching functionality.
/**
 * 内存缓存类
 */
export class MemoryCache {
    constructor(ttlMinutes = 5) {
        Object.defineProperty(this, "cache", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        });
        Object.defineProperty(this, "defaultTTL", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        }); // 默认过期时间（毫秒）
        this.defaultTTL = ttlMinutes * 60 * 1000;
    }
    /**
     * 获取缓存条目
     */
    get(ticker) {
        const entry = this.cache.get(ticker.toUpperCase());
        if (!entry)
            return null;
        // 检查是否过期
        if (Date.now() > entry.meta.expiresAt) {
            this.cache.delete(ticker.toUpperCase());
            return null;
        }
        return entry.data;
    }
    /**
     * 设置缓存条目
     */
    set(ticker, snapshot, source = 'api') {
        const now = Date.now();
        this.cache.set(ticker.toUpperCase(), {
            data: { ...snapshot },
            meta: {
                createdAt: now,
                expiresAt: now + this.defaultTTL,
                ticker: ticker.toUpperCase(),
                source
            }
        });
    }
    /**
     * 删除缓存条目
     */
    delete(ticker) {
        return this.cache.delete(ticker.toUpperCase());
    }
    /**
     * 清空所有缓存
     */
    clear() {
        this.cache.clear();
    }
    /**
     * 获取缓存统计信息
     */
    getStats() {
        const now = Date.now();
        return {
            size: this.cache.size,
            entries: Array.from(this.cache.entries()).map(([key, entry]) => ({
                ticker: key,
                age: now - entry.meta.createdAt
            }))
        };
    }
    /**
     * 获取所有缓存的 tickers
     */
    getTickers() {
        return Array.from(this.cache.keys());
    }
}
/**
 * 缓存管理器 - 整合内存和文件系统缓存
 */
export class CacheManager {
    constructor(ttlMinutes = 5, cacheDir) {
        Object.defineProperty(this, "memoryCache", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "cacheDir", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.memoryCache = new MemoryCache(ttlMinutes);
        this.cacheDir = cacheDir;
    }
    /**
     * 获取缓存（优先内存，后文件）
     */
    async getCachedSnapshot(ticker) {
        // 首先尝试内存缓存
        const memoryEntry = this.memoryCache.get(ticker);
        if (memoryEntry)
            return memoryEntry;
        // 内存未命中，尝试文件缓存
        if (this.cacheDir) {
            try {
                const fileEntry = await this.loadFromFileSystem(ticker);
                if (fileEntry) {
                    this.memoryCache.set(ticker, fileEntry, 'local');
                    return fileEntry;
                }
            }
            catch {
                console.warn(`[CacheManager] Failed to load from file: ${ticker}`);
            }
        }
        return null;
    }
    /**
     * 设置缓存（同时写入内存和文件）
     */
    async cacheSnapshot(ticker, snapshot, source = 'api') {
        this.memoryCache.set(ticker, snapshot, source);
        if (this.cacheDir) {
            try {
                await this.saveToFileSystem(ticker, snapshot);
            }
            catch {
                console.warn(`[CacheManager] Failed to save to file: ${ticker}`);
            }
        }
    }
    /**
     * 删除缓存
     */
    async removeCachedSnapshot(ticker) {
        this.memoryCache.delete(ticker);
        if (this.cacheDir) {
            try {
                await this.clearFromFileSystem(ticker);
                return true;
            }
            catch {
                return false;
            }
        }
        return true;
    }
    /**
     * 刷新缓存（强制重新获取数据）
     */
    async refreshCache(ticker) {
        // 删除现有缓存
        const removed = await this.removeCachedSnapshot(ticker);
        // 可以在这里触发重新获取逻辑
        return removed;
    }
    /**
     * 获取缓存统计信息
     */
    getStats() {
        const memoryStats = this.memoryCache.getStats();
        return {
            memory: memoryStats,
            fileSystem: this.cacheDir || 'disabled'
        };
    }
    // 文件系统操作（如果需要持久化，可在此处实现）
    async loadFromFileSystem(_ticker) {
        // TODO: 实现文件读取逻辑
        return null;
    }
    async saveToFileSystem(_ticker, _snapshot) {
        // TODO: 实现文件写入逻辑
    }
    async clearFromFileSystem(_ticker) {
        // TODO: 实现文件删除逻辑
    }
}
// 默认缓存管理器实例（5分钟 TTL）
export const defaultCacheManager = new CacheManager(5);
//# sourceMappingURL=cache-manager.js.map