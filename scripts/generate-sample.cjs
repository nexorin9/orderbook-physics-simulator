// generate-sample.js
// 生成示例订单簿数据用于离线演示

const fs = require('fs');
const path = require('path');

/**
 * 简单的随机数生成器（可复现）
 */
class PseudoRandom {
  constructor(seed = 42) {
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
 * 生成订单簿条目
 */
function generateEntry(side, basePrice, random) {
  const priceOffset = (random.next() - 0.5) * 0.02 * basePrice;
  const price = basePrice + priceOffset;
  const quantity = Math.floor(random.nextBetween(100, 5000));

  return {
    price: parseFloat(price.toFixed(2)),
    quantity,
    timestamp: Date.now(),
    side
  };
}

/**
 * 生成订单簿快照
 */
function generateSnapshot(ticker, basePrice = 100) {
  const random = new PseudoRandom(42 + ticker.length);
  const levels = random.nextInt(3, 10); // 3-10 级深度

  // 生成买单（从最高价到最低价）
  const bids = [];
  for (let i = 0; i < levels; i++) {
    const price = basePrice - (i * 0.5 + random.next() * 0.5);
    const quantity = Math.floor(random.nextBetween(100, 5000));
    bids.push({
      price: parseFloat(price.toFixed(2)),
      quantity,
      timestamp: Date.now(),
      side: 'bid'
    });
  }

  // 生成卖单（从最低价到最高价）
  const asks = [];
  for (let i = 0; i < levels; i++) {
    const price = basePrice + (i * 0.5 + random.next() * 0.5);
    const quantity = Math.floor(random.nextBetween(100, 5000));
    asks.push({
      price: parseFloat(price.toFixed(2)),
      quantity,
      timestamp: Date.now(),
      side: 'ask'
    });
  }

  // 计算价差和中间价
  const bestBid = bids[0]?.price || basePrice;
  const bestAsk = asks[0]?.price || basePrice;
  const spread = parseFloat((bestAsk - bestBid).toFixed(2));
  const midPrice = parseFloat(((bestBid + bestAsk) / 2).toFixed(2));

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
 * 生成多组数据用于时间序列模拟
 */
function generateTimeSeriesData(ticker, count = 60, basePrice = 100) {
  const data = [];
  let currentPrice = basePrice;

  for (let i = 0; i < count; i++) {
    // 模拟价格漂移
    const priceChange = (Math.random() - 0.5) * 2;
    currentPrice += priceChange;
    currentPrice = Math.max(10, currentPrice);

    const snapshot = generateSnapshot(ticker, currentPrice);
    data.push(snapshot);
  }

  return data;
}

/**
 * 生成演示数据
 */
function generateDemoData() {
  // 主要股票代码
  const symbols = ['AAPL', 'TSLA', 'GOOGL', 'MSFT', 'AMZN', 'META', 'NVDA', 'NFLX'];

  const demoData = {};

  symbols.forEach(symbol => {
    // 生成单个快照
    demoData[symbol] = generateSnapshot(symbol);

    // 生成时间序列数据（用于历史模式）
    demoData[`${symbol}_history`] = generateTimeSeriesData(symbol, 60);
  });

  // 添加加密货币
  demoData['BTC'] = generateSnapshot('BTC', 45000);
  demoData['ETH'] = generateSnapshot('ETH', 3200);

  return demoData;
}

/**
 * 保存数据到文件
 */
function saveToFile(data, filename) {
  const outputPath = path.join(__dirname, '..', 'data', filename);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
  console.log(`Saved demo data to ${outputPath}`);
}

// 主函数
function main() {
  console.log('Generating sample data for Orderbook Physics Simulator...');

  // 生成演示数据
  const demoData = generateDemoData();

  // 保存到文件
  saveToFile(demoData, 'sample-data.json');

  console.log('Sample data generation complete!');
  console.log(`Generated ${Object.keys(demoData).length} datasets`);
}

main();
