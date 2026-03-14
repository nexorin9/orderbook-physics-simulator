# Orderbook Physics Simulator - 技术架构文档

## 项目概述

Orderbook Physics Simulator 将高频交易订单簿数据转化为粒子物理模拟系统，通过 WebGL 可视化市场微观结构。本项目采用模块化设计，将金融数据处理、物理模拟和可视化渲染分离，便于维护和扩展。

## 整体架构

### 分层架构

```
┌─────────────────────────────────────────────────────────────┐
│                      UI Layer                               │
│  ┌──────────────┬──────────────────┬─────────────────────┐   │
│  │   Controls   │  Interface       │  Visual Indicators  │   │
│  │  (Interaction)│ (Layout/Status) │  (Labels/Markers)   │   │
│  └──────────────┴──────────────────┴─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                   Rendering Layer                           │
│  ┌──────────────┬──────────────────┬─────────────────────┐   │
│  │    Scene     │   Lighting       │   Particle Renderer │   │
│  │  (Three.js)  │  (Ambient/Point) │  (InstancedMesh)    │   │
│  └──────────────┴──────────────────┴─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                  Physics Layer                              │
│  ┌──────────────┬──────────────────┬─────────────────────┐   │
│  │ Simulation   │    Forces        │     Particles       │   │
│  │  (Core)      │ (Gravity/Damp.)  │  (Position/Velocity)│   │
│  └──────────────┴──────────────────┴─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                  Data Layer                                 │
│  ┌──────────────┬──────────────────┬─────────────────────┐   │
│  │   API Client │   Cache Manager  │    Converter        │   │
│  │ (Polygon.io) │ (Memory/File)    │(OrderBook→Particles)│   │
│  └──────────────┴──────────────────┴─────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 数据流处理流程

```
┌─────────────┐
│  Data Source │
│ (API/Cache/  │
│  Sample)     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│OrderBook    │
│Converter    │
│             │
│• Bid→Blue   │
│• Ask→Red    │
│• Size→Scale │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│Physics      │
│Simulation   │
│             │
│• Particle   │
│• Forces     │
│• Integration│
└──────┬──────┘
       │
       ▼
┌─────────────┐
│Renderer     │
│(WebGL)      │
│             │
│• Instanced  │
│• Batched    │
│• Shader     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Canvas    │
│  (Web Page) │
└─────────────┘
```

## 模块结构

### src/config/ - 配置管理

**职责**: 统一管理应用配置，支持动态调整

- `app-config.ts`: 应用配置类，包含：
  - PhysicsConfig: 物理模拟参数（maxParticles, timeStep, damping）
  - ApiConfig: API 访问设置（baseUrl, timeout, useMockData）
  - RendererConfig: 渲染器设置（maxParticles, baseColor）

**设计模式**: 单例 + 工厂函数

```typescript
export class ConfigManager {
  private config: AppConfig;

  getConfig(): AppConfig;
  getPhysicsConfig(): PhysicsConfig;
  getApiConfig(): ApiConfig;
}
```

### src/polygon/ - API 客户端封装

**职责**: 封装 Polygon.io API 调用，提供统一接口

- `client.ts`: PolygonClient 类
  - `getQuote(ticker)`: 获取实时报价（bid/ask）
  - `getHistoricalData(ticker, period)`: 获取历史 K 线数据
  - 自动处理 API Key 和错误重试

**API 端点映射**:
- `/v1/quote/{ticker}` → `getQuote()`
- `/v2/stocks/{ticker}/aggregates` → `getHistoricalData()`

### src/data/ - 数据管理

**职责**: 订单簿数据缓存和转换

- `cache-manager.ts`: 缓存系统
  - 内存缓存（Map）：快速访问最近数据
  - 文件缓存：持久化存储
  - 自动过期策略（5 分钟）

- `sample-data.ts`: 示例数据生成器
  - 使用伪随机数生成订单簿快照
  - 支持多种资产类型（AAPL, TSLA, BTC 等）
  - 模拟买卖价差和流动性分布

### src/models/ - 数据模型

**职责**: 定义 TypeScript 类型接口

- `orderbook.ts`:
  ```typescript
  interface OrderBookEntry {
    price: number;
    volume: number;
    count: number;
    timestamp: number;
  }

  interface OrderBookSnapshot {
    ticker: string;
    bid: OrderBookEntry[];
    ask: OrderBookEntry[];
    timestamp: number;
    spread: number;
  }
  ```

### src/physics/ - 物理模拟核心

**职责**: 实现粒子物理系统

#### 核心组件

1. **Particle 类** (`particle.ts`)
   ```typescript
   class Particle {
     position: Vector3;
     velocity: Vector3;
     force: Vector3;
     properties: ParticleProperties;
   }
   ```

2. **Force 系统** (`forces.ts`)
   - 重力：`applyGravity(particle)`
   - 阻尼：`applyDamping(particle)`
   - 粒子间相互作用：`applyParticleInteraction(a, b)`
     - 同侧粒子排斥（模拟流动性竞争）
     - 异侧粒子吸引（模拟价格收敛）

3. **Simulation 类** (`simulation.ts`)
   - 管理粒子生命周期
   - 时间步长集成（Verlet integration）
   - 边界约束处理

#### 物理参数设计

| 参数 | 默认值 | 说明 |
|------|--------|------|
| maxParticles | 500 | 最大粒子数量 |
| timeStep | 0.016 | 时间步长 (~60 FPS) |
| damping | 0.95 | 速度阻尼系数 |
| gravity | 0 | 全局重力（可启用） |

### src/renderer/ - 渲染系统

**职责**: 使用 Three.js 进行 WebGL 渲染

#### 组件说明

1. **SceneManager** (`scene.ts`)
   - 创建 Three.js Scene、Camera、Renderer
   - 管理相机参数（FOV, aspect ratio）
   - 提供调试模式支持

2. **LightingSystem** (`lighting.ts`)
   - 环境光：基础照明
   - 点光源：增强深度感
   - 动态更新支持

3. **ParticleRenderer** (`particle-renderer.ts`)
   - 使用 InstancedMesh 批量渲染粒子
   - 更新矩阵和颜色数据
   - 性能优化（减少 draw calls）

#### 渲染优化

- **InstancedMesh**: 单次 draw call 渲染所有粒子
- **Batching**: 合并相同材质的渲染
- **Level of Detail**: 根据距离简化远端粒子

### src/visualizers/ - 可视化指示器

**职责**: 添加辅助可视化元素

1. **PriceLabelManager** (`price-labels.ts`)
   - 使用 CSS2DRenderer 在 3D 场景中显示价格标签
   - 动态更新位置

2. **SpreadSeparator** (`spread-separator.ts`)
   - 半透明屏障分隔买卖分区
   - 实时显示当前价差

3. **AnomalyDetector** (`anomaly-detector.ts`)
   - 检测粒子速度突变
   - 标记异常状态（闪烁红色）

4. **TimeIndicator** (`time-indicator.ts`)
   - 显示时间轴
   - 价格区间标记

### src/ui/ - 用户界面

**职责**: 提供交互控制和状态显示

- `controls.ts`: UI 控制器
  - 播放/暂停/重置按钮
  - 速度滑块
  - 粒子大小调节
  - 力强度控制

- `interface.ts`: 主界面布局
  - 股票代码输入框
  - 时间范围选择器（1D, 5D, 1M）
  - 状态面板显示

## 物理模拟算法

### 粒子更新流程

```
1. 计算作用力
   ├─ 重力 force += gravity
   ├─ 阻尼 force += -velocity * damping
   └─ 粒子间相互作用
       ├─ 同侧排斥（距离²反比）
       └─ 异侧吸引（模拟价格收敛）

2. 积分更新
   velocity += force / mass * deltaTime
   position += velocity * deltaTime

3. 边界约束
   ├─ 位置限制在 bounds 内
   └─ 速度反弹（如果启用）

4. 粒子间力计算（O(n²)）
   for each particle pair (i, j):
     delta = position[i] - position[j]
     distance = length(delta)

     if same side (bid/bid or ask/ask):
       force += repulsion * (1/distance²)
     else:
       force += attraction * (1/distance²)
```

### 性能优化

- **空间分区**：可选的四叉树或网格分区减少 O(n²) 计算
- **力计算缓存**：仅在粒子移动时重新计算
- **InstancedMesh 更新**：只更新变化的数据

## 配置系统设计

### 配置优先级（从低到高）

```
1. 默认配置 (DEFAULT_APP_CONFIG)
   ↓
2. 环境变量 (.env)
   ↓
3. 用户输入 (UI controls)
```

### 可调整参数

- **实时模拟**：通过 UI 滑块动态调整
- **离线重放**：预设配置文件加载
- **演示模式**：简化参数集

## 错误处理策略

### API 层
- 401: 提示用户检查 API Key
- 429: 显示频率限制警告，启用缓存
- 500: 自动重试（最多 3 次）

### 渲染层
- WebGL 不支持：降级到 Canvas2D
- 粒子数量超限：自动裁剪或分批渲染

## 构建和部署

### 开发模式
```bash
npm run dev
```
启动本地服务器，热重载源代码。

### 生产构建
```bash
npm run build
```
编译 TypeScript 到 `dist/` 目录。

### 部署选项
1. GitHub Pages: 托管 `public/` 目录
2. Vercel/Netlify: 配置静态站点
3. 本地服务器: `npx serve dist/`

## 性能指标

### 目标性能
- **帧率**: 目标 60 FPS (粒子数量 < 500)
- **内存占用**: < 100MB（包含纹理）
- **加载时间**: < 2s（首次）, < 500ms（缓存）

### 性能监控
```typescript
const stats = simulation.getStats();
// 返回:
// - particleCount
// - frameTime
// - memoryUsage (approximate)
```

## 扩展方向

### 已预留接口
- 其他数据源支持：继承 `ApiClient` 接口
- 自定义力模型：实现 `ForceCalculator` 接口
- 新渲染器：实现 `Renderer` 接口

### 潜在改进
1. 空间分区优化粒子间力计算
2. GPU 计算粒子物理（WebGPU）
3. 历史回放模式的可视化增强
4. 多资产对比显示
