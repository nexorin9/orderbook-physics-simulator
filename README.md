# Orderbook Physics Simulator

将高频交易订单簿数据转化为粒子物理模拟系统，通过 WebGL 可视化市场微观结构。

## 简介

每个订单被视为带电粒子，价格和成交量决定粒子位置和大小，流动性集群形成可见的'能量场'。这个项目探索金融市场与物理系统的类比，提供一种全新的市场微观结构可视化方式。

## 功能特性

- 实时订单簿数据可视化
- 粒子物理模拟系统
- 买卖分区显示（买单蓝色，卖单红色）
- 流动性集群检测
- 交互式控制面板
- 支持 Polygon.io API 获取真实市场数据
- **离线演示模式**（无需 API Key）

## 在线 Demo

不想配置 API Key？直接访问在线 Demo：

[https://your-username.github.io/orderbook-physics-simulator/demo.html](https://your-username.github.io/orderbook-physics-simulator/demo.html)

或者本地运行：
```bash
npx serve public/
```
然后访问 `http://localhost:3000/demo.html`

## 离线演示模式（Demo Mode）

如果想要离线体验，无需任何配置，直接打开 `public/demo.html` 即可。

Demo 模式特点：
- 使用预生成的示例数据（AAPL, TSLA, GOOGL, BTC, ETH）
- 完整的粒子物理模拟功能
- 无需 API Key 或网络连接

## 技术栈

- **前端**: TypeScript, Three.js
- **后端**: Node.js
- **数据源**: Polygon.io (股票/加密货币 API)

## 安装

```bash
npm install
```

## 配置

### 使用 Demo 模式（无需配置）

直接运行 `public/demo.html` 即可体验，无需任何 API Key 或配置。

### 使用 Live/History 模式

1. 注册 [Polygon.io](https://polygon.io/) 账号并获取免费 API Key
2. 复制 `.env.example` 创建 `.env` 文件并填入 API Key

```bash
cp .env.example .env
# 编辑 .env 填入你的 Polygon API Key
```

## 运行

### 开发模式

```bash
npm run build
npx ts-node src/index.ts
```

然后在浏览器中访问 `http://localhost:3000`。

### Demo 模式（无需构建）

直接打开 `public/demo.html` 文件即可运行，或使用简单 HTTP 服务器：

```bash
npx serve public/
# 然后访问 http://localhost:3000/demo.html
```

## 项目结构

```
orderbook-physics-simulator/
├── src/               # 源代码
│   ├── physics/       # 物理模拟核心
│   ├── visualization/ # 数据可视化工具
│   └── ui/            # 用户界面
├── public/           # 静态资源
│   └── demo.html     # 离线演示页面（无需 API Key）
└── dist/             # 编译输出
```

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |

## 许可证

MIT License
