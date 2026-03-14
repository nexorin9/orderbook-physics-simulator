// 示例配置：演示如何自定义 Orderbook Physics Simulator

import { AppConfig } from '../src/config/app-config';

/**
 * 演示模式配置（轻量级，适合演示）
 */
export const DEMO_CONFIG: Partial<AppConfig> = {
  maxParticles: 200,           // 减少粒子数量以提高性能
  timeStep: 0.033,             // 稍大的时间步长（~30 FPS）
  damping: 0.90,               // 较低的阻尼系数（粒子更活跃）
  api: {
    useMockData: true,         // 使用模拟数据
  },
  renderer: {
    baseColor: '#4a90d9',
  },
  autoPlay: true,              // 自动开始播放
};

/**
 * 高质量配置（适合本地开发）
 */
export const HIGH_QUALITY_CONFIG: Partial<AppConfig> = {
  maxParticles: 500,           // 最大粒子数量
  timeStep: 0.016,             // 标准时间步长（~60 FPS）
  damping: 0.95,               // 标准阻尼系数
  renderer: {
    baseColor: '#4a90d9',
  },
  autoPlay: true,
};

/**
 * API 模式配置（需要 Polygon.io API Key）
 */
export const LIVE_API_CONFIG: Partial<AppConfig> = {
  api: {
    baseUrl: 'https://api.polygon.io',
    timeout: 15000,             // 增加超时时间
    useMockData: false,         // 禁用模拟数据
  },
  maxParticles: 300,
};

/**
 * 自定义配置示例
 */
export const CUSTOM_CONFIG: Partial<AppConfig> = {
  physics: {
    maxParticles: 400,
    timeStep: 0.020,
    damping: 0.92,
  },
  api: {
    useMockData: false,
  },
  renderer: {
    baseColor: '#e94560',     // 自定义颜色
  },
  debug: true,                 // 启用调试模式
};
