# Examples - Orderbook Physics Simulator

本目录包含各种配置示例和自定义代码，帮助您快速上手。

## 示例内容

### 1. 配置示例 (`config-demo.ts`)

演示如何创建自定义配置：

```typescript
import { createApp } from '../src/index';
import { DEMO_CONFIG, HIGH_QUALITY_CONFIG } from './config-demo';

// 使用演示配置
const app = createApp(DEMO_CONFIG);

// 或使用高质量配置
const app = createApp(HIGH_QUALITY_CONFIG);
```

### 2. 自定义力模型 (`custom-force.ts`)

展示如何实现自定义物理力：

```typescript
import { MagneticForce, VortexForce } from './custom-force';

// 创建磁力场效果
const magneticForce = new MagneticForce(
  new THREE.Vector3(0, 0, 0),  // 中心点
  0.5,                         // 力强度
  100                          // 作用半径
);

// 在模拟器中应用自定义力
simulation.addForceCalculator(magneticForce);
```

## 使用方法

1. **复制示例文件**到您的项目中
2. **根据需要修改配置**
3. **导入并使用**相应的模块

```typescript
import { createApp } from 'orderbook-physics-simulator';
import { CUSTOM_CONFIG } from './examples/config-demo';

const app = createApp(CUSTOM_CONFIG);
app.init(document.body);
```

## 自定义方向

### 数据源自定义
- 实现 `ApiClient` 接口支持其他数据源
- 修改 `CacheManager` 实现自定义缓存策略

### 物理模拟自定义
- 实现 `ForceCalculator` 接口添加新力模型
- 调整物理参数改变模拟行为

### 渲染自定义
- 创建自定义粒子材质
- 添加后处理效果（Post-processing）

## 相关文档

- [主 README](../README.md) - 项目概述
- [API 教程](../API_TUTORIAL.md) - Polygon.io API 配置
- [架构文档](../ARCHITECTURE.md) - 技术架构详解