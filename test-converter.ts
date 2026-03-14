// 订单簿转换器测试脚本
// Test script for OrderBookConverter

import { defaultMockGenerator } from './src/data/mock-data';
import { createOrderBookConverter } from './src/physics/orderbook-converter';
import { createSimulation, SimulationConfig } from './src/physics/simulation';

/**
 * 打印转换结果摘要
 */
function printConversionResult(result: import('./src/physics/orderbook-converter').ConvertedOrderBook): void {
  console.log('\n=== 订单簿转换结果 ===\n');
  console.log(`股票代码: ${result.ticker}`);
  console.log(`中间价: ${result.midPrice.toFixed(2)}`);
  console.log(`买卖价差: ${result.spread.toFixed(2)}`);
  console.log(`总粒子数: ${result.totalParticles}`);
  console.log(`买单数量: ${result.bidParticles.length}`);
  console.log(`卖单数量: ${result.askParticles.length}`);
  console.log(`流动性集群数: ${result.liquidityClusters.length}`);

  // 显示前 3 个 bid 粒子
  console.log('\n--- Bid Particles (前 3) ---');
  result.bidParticles.slice(0, 3).forEach((p, i) => {
    const pos = p.physics.position;
    console.log(
      `  #${i + 1}: Price=${p.entry.price.toFixed(2)}, Y=${pos.y.toFixed(2)}, Radius=${p.physics.radius.toFixed(2)}`
    );
  });

  // 显示前 3 个 ask 粒子
  console.log('\n--- Ask Particles (前 3) ---');
  result.askParticles.slice(0, 3).forEach((p, i) => {
    const pos = p.physics.position;
    console.log(
      `  #${i + 1}: Price=${p.entry.price.toFixed(2)}, Y=${pos.y.toFixed(2)}, Radius=${p.physics.radius.toFixed(2)}`
    );
  });

  // 显示流动性集群
  if (result.liquidityClusters.length > 0) {
    console.log('\n--- Liquidity Clusters ---');
    result.liquidityClusters.forEach((cluster, i) => {
      console.log(
        `  Cluster #${i + 1}: ${cluster.side.toUpperCase()}, Center=${cluster.centerPrice.toFixed(2)}, TotalQty=${cluster.totalQuantity}`
      );
    });
  }
}

/**
 * 测试转换器基本功能
 */
function testBasicConversion(): void {
  console.log('\n=== Test 1: 基本转换测试 ===\n');

  // 生成示例订单簿
  const snapshot = defaultMockGenerator.generateSnapshot('AAPL');
  console.log('原始订单簿数据:');
  console.log(`  Bids: ${snapshot.bid.length} levels`);
  console.log(`  Asks: ${snapshot.ask.length} levels`);
  console.log(`  Best Bid: ${snapshot.bid[0]?.price.toFixed(2)}`);
  console.log(`  Best Ask: ${snapshot.ask[0]?.price.toFixed(2)}`);

  // 创建转换器
  const converter = createOrderBookConverter();

  // 转换订单簿
  const result = converter.convert(snapshot);

  // 打印结果
  printConversionResult(result);
}

/**
 * 测试流动性集群检测
 */
function testLiquidityClusters(): void {
  console.log('\n=== Test 2: 流动性集群检测 ===\n');

  // 创建包含高密度订单的订单簿
  const snapshot = defaultMockGenerator.generateLiquidityClusters('TSLA');
  console.log(`生成了 ${snapshot.bid.length} 级买单和 ${snapshot.ask.length} 级卖单`);

  const converter = createOrderBookConverter({
    enableLiquidityClusters: true,
    minClusterQuantity: 500,
  });

  const result = converter.convert(snapshot);
  printConversionResult(result);

  console.log('\n✓ 流动性集群检测测试完成');
}

/**
 * 测试转换器与模拟器集成
 */
function testSimulationIntegration(): void {
  console.log('\n=== Test 3: 模拟器集成测试 ===\n');

  // 创建订单簿和转换器
  const snapshot = defaultMockGenerator.generateSnapshot('BTC');
  const converter = createOrderBookConverter();

  // 创建物理模拟配置
  const simConfig: Partial<SimulationConfig> = {
    maxParticles: 200,
    initialParticles: 50,
    speedMultiplier: 1,
  };

  // 创建模拟器
  const simulation = createSimulation(simConfig);

  // 转换并应用到模拟器
  const converted = converter.convert(snapshot);
  const particles = converter.applyToSimulation(converted, simulation);

  console.log(`创建了 ${particles.length} 个粒子`);
  console.log(`模拟器状态: ${simulation.getState()}`);
  console.log(`当前粒子数: ${simulation.getParticleCount(true)}`);

  // 运行几步模拟
  for (let i = 0; i < 5; i++) {
    simulation.update();
  }

  const stats = simulation.getStats();
  console.log('\n模拟统计:');
  console.log(`  FPS: ${stats.fps}`);
  console.log(`  平均速度: ${stats.avgVelocity.toFixed(4)}`);
  console.log(`  平均作用力: ${stats.avgForce.toFixed(4)}`);

  // 验证粒子运动
  const firstParticle = simulation.getParticleById(particles[0].id);
  if (firstParticle) {
    console.log(
      `\n第一个粒子当前位置: (${firstParticle.properties.position.x.toFixed(2)}, ${firstParticle.properties.position.y.toFixed(2)}, ${firstParticle.properties.position.z.toFixed(2)})`
    );
  }

  console.log('\n✓ 模拟器集成测试完成');
}

/**
 * 测试边界情况
 */
function testEdgeCases(): void {
  console.log('\n=== Test 4: 边界情况测试 ===\n');

  const converter = createOrderBookConverter();

  // 空订单簿
  const emptySnapshot = {
    ticker: 'TEST',
    timestamp: Date.now(),
    bid: [],
    ask: [],
    spread: 0,
    midPrice: 100,
  };

  const emptyResult = converter.convert(emptySnapshot);
  console.log('空订单簿转换结果:');
  console.log(`  总粒子数: ${emptyResult.totalParticles}`);
  console.log(`  流动性集群数: ${emptyResult.liquidityClusters.length}`);

  // 单级订单簿
  const singleLevelSnapshot = defaultMockGenerator.generateMultiLevelData('SINGLE', 1);
  const singleResult = converter.convert(singleLevelSnapshot);
  console.log('\n单级订单簿转换结果:');
  console.log(`  总粒子数: ${singleResult.totalParticles}`);

  console.log('\n✓ 边界情况测试完成');
}

/**
 * 主测试函数
 */
function main(): void {
  console.log('=========================================');
  console.log('  订单簿转换器测试套件');
  console.log('=========================================');

  try {
    testBasicConversion();
    testLiquidityClusters();
    testSimulationIntegration();
    testEdgeCases();

    console.log('\n=========================================');
    console.log('  所有测试通过 ✓');
    console.log('=========================================');;
  } catch (error) {
    console.error('\n测试失败:', error);
    process.exit(1);
  }
}

// 执行测试
main();
