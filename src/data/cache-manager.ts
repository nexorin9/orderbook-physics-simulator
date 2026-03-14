// 缓存管理器
// 实现订单簿数据的本地缓存策略

import { OrderBookSnapshot } from '../models/orderbook';

/**
 * 缓存元数据
 */
interface CacheMetadata {
  createdAt: number;
  expiresAt: number;
  ticker: string;
  source: 'api' | 'mock' | 'local';
}

/**
 * 缓存条目
 */
interface CacheEntry {
  data: OrderBookSnapshot;
  meta: CacheMetadata;
}

// Note: FileSystemCache interface was removed as it's not used in current implementation.
// Reserved for potential future file system caching functionality.

/**
 * 内存缓存类
 */
export class MemoryCache {
  private cache: Map<string, CacheEntry> = new Map();
  private defaultTTL: number; // 默认过期时间（毫秒）

  constructor(ttlMinutes: number = 5) {
    this.defaultTTL = ttlMinutes * 60 * 1000;
  }

  /**
   * 获取缓存条目
   */
  get(ticker: string): OrderBookSnapshot | null {
    const entry = this.cache.get(ticker.toUpperCase());
    if (!entry) return null;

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
  set(ticker: string, snapshot: OrderBookSnapshot, source: 'api' | 'mock' | 'local' = 'api'): void {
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
  delete(ticker: string): boolean {
    return this.cache.delete(ticker.toUpperCase());
  }

  /**
   * 清空所有缓存
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * 获取缓存统计信息
   */
  getStats(): { size: number; entries: Array<{ ticker: string; age: number }> } {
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
  getTickers(): string[] {
    return Array.from(this.cache.keys());
  }
}

/**
 * 缓存管理器 - 整合内存和文件系统缓存
 */
export class CacheManager {
  private memoryCache: MemoryCache;
  private cacheDir?: string;

  constructor(ttlMinutes: number = 5, cacheDir?: string) {
    this.memoryCache = new MemoryCache(ttlMinutes);
    this.cacheDir = cacheDir;
  }

  /**
   * 获取缓存（优先内存，后文件）
   */
  async getCachedSnapshot(ticker: string): Promise<OrderBookSnapshot | null> {
    // 首先尝试内存缓存
    const memoryEntry = this.memoryCache.get(ticker);
    if (memoryEntry) return memoryEntry;

    // 内存未命中，尝试文件缓存
    if (this.cacheDir) {
      try {
        const fileEntry = await this.loadFromFileSystem(ticker);
        if (fileEntry) {
          this.memoryCache.set(ticker, fileEntry, 'local');
          return fileEntry;
        }
      } catch {
        console.warn(`[CacheManager] Failed to load from file: ${ticker}`);
      }
    }

    return null;
  }

  /**
   * 设置缓存（同时写入内存和文件）
   */
  async cacheSnapshot(ticker: string, snapshot: OrderBookSnapshot, source: 'api' | 'mock' = 'api'): Promise<void> {
    this.memoryCache.set(ticker, snapshot, source);

    if (this.cacheDir) {
      try {
        await this.saveToFileSystem(ticker, snapshot);
      } catch {
        console.warn(`[CacheManager] Failed to save to file: ${ticker}`);
      }
    }
  }

  /**
   * 删除缓存
   */
  async removeCachedSnapshot(ticker: string): Promise<boolean> {
    this.memoryCache.delete(ticker);
    if (this.cacheDir) {
      try {
        await this.clearFromFileSystem(ticker);
        return true;
      } catch {
        return false;
      }
    }
    return true;
  }

  /**
   * 刷新缓存（强制重新获取数据）
   */
  async refreshCache(ticker: string): Promise<boolean> {
    // 删除现有缓存
    const removed = await this.removeCachedSnapshot(ticker);

    // 可以在这里触发重新获取逻辑
    return removed;
  }

  /**
   * 获取缓存统计信息
   */
  getStats(): { memory: unknown; fileSystem?: string } {
    const memoryStats = this.memoryCache.getStats();
    return {
      memory: memoryStats,
      fileSystem: this.cacheDir || 'disabled'
    };
  }

  // 文件系统操作（如果需要持久化，可在此处实现）
   
  private async loadFromFileSystem(_ticker: string): Promise<OrderBookSnapshot | null> {
    // TODO: 实现文件读取逻辑
    return null;
  }

   
  private async saveToFileSystem(_ticker: string, _snapshot: OrderBookSnapshot): Promise<void> {
    // TODO: 实现文件写入逻辑
  }

   
  private async clearFromFileSystem(_ticker: string): Promise<void> {
    // TODO: 实现文件删除逻辑
  }
}

// 默认缓存管理器实例（5分钟 TTL）
export const defaultCacheManager = new CacheManager(5);
