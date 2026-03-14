// 订单簿数据模型
// 定义订单簿结构和基本操作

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
  spread?: number; // 买卖价差
  midPrice?: number; // 中间价
}

/**
 * 订单簿状态枚举
 */
export enum OrderBookStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  CANCELLED = 'cancelled',
  CLOSED = 'closed'
}

/**
 * 订单簿类 - 管理订单簿数据和状态
 */
export class OrderBook {
  public ticker: string;
  public timestamp: number;
  public bids: OrderBookEntry[] = [];
  public asks: OrderBookEntry[] = [];
  public status: OrderBookStatus = OrderBookStatus.ACTIVE;

  constructor(ticker: string) {
    this.ticker = ticker;
    this.timestamp = Date.now();
  }

  /**
   * 更新订单簿快照
   */
  update(snapshot: OrderBookSnapshot): void {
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
  addBid(entry: OrderBookEntry): void {
    this.bids.push({ ...entry, side: 'bid', timestamp: Date.now() });
    this.bids.sort((a, b) => b.price - a.price); // 按价格降序排列（最高价优先）
  }

  /**
   * 添加卖单
   */
  addAsk(entry: OrderBookEntry): void {
    this.asks.push({ ...entry, side: 'ask', timestamp: Date.now() });
    this.asks.sort((a, b) => a.price - b.price); // 按价格升序排列（最低价优先）
  }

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
  getBestBid(): number | null {
    return this.bids.length > 0 ? this.bids[0].price : null;
  }

  /**
   * 获取最佳卖出价
   */
  getBestAsk(): number | null {
    return this.asks.length > 0 ? this.asks[0].price : null;
  }

  /**
   * 获取买方总数量
   */
  getTotalBidQuantity(): number {
    return this.bids.reduce((sum, entry) => sum + entry.quantity, 0);
  }

  /**
   * 获取卖方总数量
   */
  getTotalAskQuantity(): number {
    return this.asks.reduce((sum, entry) => sum + entry.quantity, 0);
  }

  /**
   * 获取买方订单数量
   */
  getBidCount(): number {
    return this.bids.length;
  }

  /**
   * 获取卖方订单数量
   */
  getAskCount(): number {
    return this.asks.length;
  }

  /**
   * 截断订单簿（保留前 N 级）
   */
  truncate(levels: number): OrderBookSnapshot {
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
  clear(): void {
    this.bids = [];
    this.asks = [];
    this.timestamp = Date.now();
    delete this.spread;
    delete this.midPrice;
  }
}
