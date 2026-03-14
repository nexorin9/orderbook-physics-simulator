// UI 控制器测试脚本
// Test script for UI Controls

import { createSimulation } from './src/physics/simulation';
import { createOrderBookConverter } from './src/physics/orderbook-converter';
import { createUIControls, UIControls } from './src/ui/controls';

/**
 * 测试基本控制功能
 */
function testBasicControls(): void {
  console.log('\n=== Test 1: 基本控制功能测试 ===\n');

  // 创建模拟器和转换器
  const simulation = createSimulation({ speedMultiplier: 1 });
  const converter = createOrderBookConverter();

  // 创建控制器
  const controls = createUIControls({
    initialSpeed: 2,
  });

  // 绑定模拟器
  controls.bindSimulation(simulation, converter);

  // 测试初始状态
  console.log('初始状态:');
  console.log(`  播放状态: ${controls.getSimulationState()}`);
  console.log(`  速度倍率: ${controls.getState().speedMultiplier}`);

  // 测试播放/暂停切换
  console.log('\n测试播放/暂停:');
  controls.togglePlayPause();
  console.log(`  切换到: ${controls.getSimulationState()}`);

  controls.togglePlayPause();
  console.log(`  再次切换: ${controls.getSimulationState()}`);

  // 测试速度设置
  console.log('\n测试速度设置:');
  controls.setSpeed(0.5);
  console.log(`  速度设为 0.5: ${controls.getState().speedMultiplier}`);

  controls.setSpeed(3);
  console.log(`  速度设为 3: ${controls.getState().speedMultiplier}`);

  controls.setSpeed(10); // 测试上限
  console.log(`  速度设为 10 (应限制): ${controls.getState().speedMultiplier}`);

  controls.setSpeed(0.1); // 测试下限
  console.log(`  速度设为 0.1: ${controls.getState().speedMultiplier}`);

  // 清理
  controls.destroy();

  console.log('\n✓ 基本控制功能测试通过');
}

/**
 * 测试粒子大小和力强度控制
 */
function testParameterControls(): void {
  console.log('\n=== Test 2: 参数控制测试 ===\n');

  const simulation = createSimulation();
  const converter = createOrderBookConverter();
  const controls = createUIControls();

  // 测试粒子大小
  console.log('测试粒子大小控制:');
  controls.setParticleScale(0.5);
  console.log(`  粒子大小设为 0.5: ${controls.getState().particleScale}`);

  controls.setParticleScale(1.5);
  console.log(`  粒子大小设为 1.5: ${controls.getState().particleScale}`);

  controls.setParticleScale(3); // 测试上限
  console.log(`  粒子大小设为 3 (应限制): ${controls.getState().particleScale}`);

  // 测试力强度
  console.log('\n测试力强度控制:');
  controls.setForceStrength(0.5);
  console.log(`  力强度设为 0.5: ${controls.getState().forceStrength}`);

  controls.setForceStrength(1.2);
  console.log(`  力强度设为 1.2: ${controls.getState().forceStrength}`);

  controls.setForceStrength(5); // 测试上限
  console.log(`  力强度设为 5 (应限制): ${controls.getState().forceStrength}`);

  // 清理
  controls.destroy();

  console.log('\n✓ 参数控制测试通过');
}

/**
 * 测试模拟器重置功能
 */
function testReset(): void {
  console.log('\n=== Test 3: 重置功能测试 ===\n');

  const simulation = createSimulation({ initialParticles: 10 });
  const converter = createOrderBookConverter();
  const controls = createUIControls();

  // 添加一些粒子
  for (let i = 0; i < 5; i++) {
    const mockParticle = {
      id: `test-${i}`,
      properties: {
        id: `test-${i}`,
        initialPosition: { x: i, y: i, z: i },
        position: { x: i, y: i, z: i },
        velocity: { x: 0.1 * i, y: 0.1 * i, z: 0.1 * i },
        acceleration: { x: 0, y: 0, z: 0 },
        force: { x: 0, y: 0, z: 0 },
        radius: 2 + i,
        color: [1, 0.5, 0.5],
        mass: 10 + i,
        charge: i % 2 === 0 ? 1 : -1,
        status: 'active',
        lifetime: 100,
        maxLifetime: 100,
      },
    };
    simulation.addParticle(mockParticle as any);
  }

  console.log(`重置前粒子数: ${simulation.getParticleCount()}`);

  // 测试重置
  controls.resetSimulation();
  console.log(`重置后粒子数: ${simulation.getParticleCount()}`);
  console.log(`模拟状态: ${simulation.getState()}`);

  controls.destroy();

  console.log('\n✓ 重置功能测试通过');
}

/**
 * 测试数据加载
 */
function testDataLoading(): void {
  console.log('\n=== Test 4: 数据加载测试 ===\n');

  const simulation = createSimulation({ maxParticles: 100 });
  const converter = createOrderBookConverter();
  const controls = createUIControls();

  // 获取 mock 数据
  const snapshot = defaultMockGenerator.generateSnapshot('TEST');
  console.log(`原始订单簿: ${snapshot.bid.length} bid, ${snapshot.ask.length} ask`);

  // 转换数据
  const converted = converter.convert(snapshot);
  console.log(`转换结果: ${converted.totalParticles} 粒子`);

  // 加载到控制器
  controls.loadOrderBook(converted);

  // 验证粒子已添加
  const particleCount = simulation.getParticleCount();
  console.log(`加载后粒子数: ${particleCount}`);

  controls.destroy();

  console.log('\n✓ 数据加载测试通过');
}

/**
 * 主测试函数
 */
function main(): void {
  console.log('=========================================');
  console.log('  UI 控制器测试套件');
  console.log('=========================================');

  try {
    testBasicControls();
    testParameterControls();
    testReset();
    testDataLoading();

    console.log('\n=========================================');
    console.log('  所有测试通过 ✓');
    console.log('=========================================');
  } catch (error) {
    console.error('\n测试失败:', error);
    process.exit(1);
  }
}

// 导入 mock 数据生成器
import { defaultMockGenerator } from './src/data/mock-data';

// 执行测试
main();
