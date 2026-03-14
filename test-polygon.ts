// Polygon API 测试脚本
// 用于验证 API 连接和数据获取功能

import { createClient, getClient, setApiKey } from './src/polygon/client';
import { defaultCacheManager, CacheManager } from './src/data/cache-manager';
import { OrderBook } from './src/models/orderbook';
import { MockOrderBookGenerator } from './src/data/mock-data';

const TICKERS = ['AAPL', 'TSLA', 'BTC'];

async function testMockMode() {
  console.log('\n=== 测试 Mock 模式 ===\n');

  const client = createClient('');

  for (const ticker of TICKERS) {
    try {
      console.log(`获取 ${ticker} 快照...`);
      const snapshot = await client.getSnapshot(ticker);
      console.log('结果:', JSON.stringify(snapshot, null, 2));

      console.log(`获取 ${ticker} 历史数据...`);
      const history = await client.getHistoricalData(ticker, 'day');
      console.log(`历史数据条数: ${history.length}`);
      console.log('第一条数据:', history[0]);
    } catch (error) {
      console.error(`${ticker} 测试失败:`, error);
    }
  }
}

async function testRealMode() {
  const apiKey = process.env.POLYGON_API_KEY || '';

  if (!apiKey) {
    console.log('\n未设置 POLYGON_API_KEY，跳过真实 API 测试');
    return;
  }

  console.log('\n=== 测试真实 API 模式 ===\n');

  const client = createClient(apiKey);

  for (const ticker of TICKERS) {
    try {
      console.log(`获取 ${ticker} 快照...`);
      const snapshot = await client.getSnapshot(ticker);
      console.log('结果:', JSON.stringify(snapshot, null, 2));

      console.log(`获取 ${ticker} 历史数据...`);
      const history = await client.getHistoricalData(ticker, 'day');
      console.log(`历史数据条数: ${history.length}`);
    } catch (error) {
      console.error(`${ticker} 测试失败:`, error);
    }
  }
}

async function testCacheManager() {
  console.log('\n=== 测试缓存管理器 ===\n');

  const cache = new CacheManager(5);

  // 设置缓存
  const mockGenerator = new MockOrderBookGenerator();
  const snapshot = mockGenerator.generateSnapshot('TSLA');

  await cache.cacheSnapshot('TSLA', snapshot, 'mock');
  console.log('[OK] 已缓存 TSLA 数据');

  // 获取缓存
  const cached = await cache.getCachedSnapshot('TSLA');
  if (cached) {
    console.log('[OK] 成功获取缓存:', JSON.stringify(cached, null, 2));
  } else {
    console.log('[WARN] 缓存未命中');
  }

  // 获取统计信息
  const stats = cache.getStats();
  console.log('\n缓存统计:', stats);
}

async function testOrderBook() {
  console.log('\n=== 测试 OrderBook 模型 ===\n');

  const orderBook = new OrderBook('BTC');

  // 添加买单
  orderBook.addBid({ price: 45000, quantity: 100, timestamp: Date.now(), side: 'bid' });
  orderBook.addAsk({ price: 45100, quantity: 120, timestamp: Date.now(), side: 'ask' });

  console.log('最佳买入价:', orderBook.getBestBid());
  console.log('最佳卖出价:', orderBook.getBestAsk());

  // 创建快照
  const snap = orderBook.truncate(3);
  console.log('\n订单簿快照:', JSON.stringify(snap, null, 2));
}

async function main() {
  console.log('Polygon API 客户端测试\n');

  await testMockMode();
  await testRealMode();
  await testCacheManager();
  await testOrderBook();

  console.log('\n=== 测试完成 ===');
}

main().catch(console.error);
