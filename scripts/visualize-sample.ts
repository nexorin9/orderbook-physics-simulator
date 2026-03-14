// 示例脚本：验证金融数据到物理参数的转换效果

import { OrderBookEntry } from '../src/models/orderbook';
import {
  priceToPosition,
  volumeToSize,
  sideToColor,
  mapEntryToPhysics,
  normalizePrices
} from '../src/visualization/mapper';

/**
 * 生成示例订单簿数据
 */
function generateSampleOrderBook(): { bid: OrderBookEntry[]; ask: OrderBookEntry[] } {
  const midPrice = 100;

  // 买单（价格低于中间价）
  const bids: OrderBookEntry[] = [
    { price: midPrice - 0.5, quantity: 100, timestamp: Date.now(), side: 'bid' },
    { price: midPrice - 1.0, quantity: 250, timestamp: Date.now(), side: 'bid' },
    { price: midPrice - 1.5, quantity: 50, timestamp: Date.now(), side: 'bid' },
    { price: midPrice - 2.0, quantity: 300, timestamp: Date.now(), side: 'bid' },
    { price: midPrice - 2.5, quantity: 150, timestamp: Date.now(), side: 'bid' },
  ];

  // 卖单（价格高于中间价）
  const asks: OrderBookEntry[] = [
    { price: midPrice + 0.5, quantity: 80, timestamp: Date.now(), side: 'ask' },
    { price: midPrice + 1.0, quantity: 200, timestamp: Date.now(), side: 'ask' },
    { price: midPrice + 1.5, quantity: 400, timestamp: Date.now(), side: 'ask' },
    { price: midPrice + 2.0, quantity: 75, timestamp: Date.now(), side: 'ask' },
    { price: midPrice + 2.5, quantity: 180, timestamp: Date.now(), side: 'ask' },
  ];

  return { bid: bids, ask: asks };
}

/**
 * 打印转换结果
 */
function printConversionResults() {
  console.log('=== Financial Data to Physics Mapper Test ===\n');

  const sample = generateSampleOrderBook();
  const midPrice = 100;

  console.log(`Mid Price: ${midPrice}\n`);

  // 测试买单转换
  console.log('--- Bids (Buy Orders) ---');
  sample.bid.forEach((entry, i) => {
    const physics = mapEntryToPhysics(entry, midPrice);
    console.log(
      `Entry ${i + 1}: Price=${entry.price}, Qty=${entry.quantity}` +
      ` -> Y=${physics.position.y.toFixed(2)}, Radius=${physics.radius.toFixed(2)}`
    );
  });

  // 测试卖单转换
  console.log('\n--- Asks (Sell Orders) ---');
  sample.ask.forEach((entry, i) => {
    const physics = mapEntryToPhysics(entry, midPrice);
    console.log(
      `Entry ${i + 1}: Price=${entry.price}, Qty=${entry.quantity}` +
      ` -> Y=${physics.position.y.toFixed(2)}, Radius=${physics.radius.toFixed(2)}`
    );
  });

  // 测试颜色映射
  console.log('\n--- Color Mapping ---');
  const bidColor = sideToColor('bid');
  const askColor = sideToColor('ask');
  console.log(`Bid color (blue): [${bidColor.join(', ')}]`);
  console.log(`Ask color (red): [${askColor.join(', ')}]`);

  // 测试价格归一化
  console.log('\n--- Price Normalization ---');
  const prices = [95, 97.5, 100, 102.5, 105];
  const normalized = normalizePrices(prices);
  console.log(`Original: ${prices.join(', ')}`);
  console.log(`Normalized: ${normalized.map(p => p.toFixed(3)).join(', ')}`);

  // 测试不同缩放因子
  console.log('\n--- Scale Factor Test ---');
  const testPrice = 102;
  const defaultY = priceToPosition(testPrice, midPrice);
  const customConfig = { priceScaleFactor: 5 };
  const customY = priceToPosition(testPrice, midPrice, customConfig);
  console.log(`Price ${testPrice} (mid=${midPrice}):`);
  console.log(`  Default scale (10): Y=${defaultY.toFixed(2)}`);
  console.log(`  Custom scale (5): Y=${customY.toFixed(2)}`);

  console.log('\n=== Test Complete ===');
}

// 执行测试
printConversionResults();

export {};
