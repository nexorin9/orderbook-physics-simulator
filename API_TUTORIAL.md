# Polygon.io API 使用教程

本教程将指导您如何获取并配置 Polygon.io API Key，以使用 Orderbook Physics Simulator 的实时数据功能。

## 什么是 Polygon.io？

Polygon.io 是一个提供金融市场数据的 API 服务，包括股票、期权、加密货币等资产的实时和历史数据。更多信息请访问 [polygon.io](https://polygon.io/)

## 获取 Polygon.io API Key

### 步骤 1：注册账号

1. 访问 [Polygon.io 注册页面](https://polygon.io/?ref=affiliate&utm_source=affiliate&utm_medium=web&utm_campaign=polygon)
2. 点击 "Sign Up" 按钮
3. 填写您的邮箱、用户名和密码
4. 完成邮箱验证

### 步骤 2：获取 API Key

1. 登录 [Polygon.io Dashboard](https://dashboard.polygon.io/)
2. 在左侧导航栏中点击 "API Keys"
3. 您将看到一个自动生成的 API Key（免费版）
4. 点击复制按钮保存您的 API Key

![Polygon.io API Key 页面](https://polygon.io/assets/images/polygon-api-key.png)

### 步骤 3：升级到免费计划

1. 在 Dashboard 中，点击左侧的 "Plans"
2. 选择 "Free Tier"（免费版）
3. 阅读并同意服务条款
4. 点击 "Activate Free Plan"

## 配置 API Key

### 方法 1：使用 .env 文件（推荐）

1. 复制 `.env.example` 文件创建 `.env`

```bash
# Windows PowerShell
Copy-Item .env.example .env

# Linux/Mac
cp .env.example .env
```

2. 编辑 `.env` 文件，填入您的 API Key：

```env
POLYGON_API_KEY=your_actual_api_key_here
```

### 方法 2：直接修改代码（不推荐）

在 `src/config/app-config.ts` 中修改：

```typescript
export const DEFAULT_API_CONFIG: ApiConfig = {
  baseUrl: 'https://api.polygon.io',
  timeout: 10000,
  useMockData: false,
};
```

> **注意**：不要将包含真实 API Key 的 `.env` 文件提交到 Git 仓库。`.gitignore` 已经配置排除了此文件。

## API 端点说明

本项目使用以下 Polygon.io 端点：

### 实时行情端点

```
GET /v1/quote/{ticker}
```

返回当前买卖报价（bid/ask）

**示例**：`GET https://api.polygon.io/v1/quote/AAPL?apiKey=YOUR_KEY`

**响应格式**：
```json
{
  "ticker": "AAPL",
  "timestamp": 1234567890,
  "bid_price": 150.25,
  "ask_price": 150.30,
  "bid_count": 5,
  "ask_count": 3
}
```

### 历史数据端点

```
GET /v2/stocks/{ticker}/aggregates
```

返回指定时间范围内的聚合数据（K线）

**查询参数**：
- `from`: 起始日期 (YYYY-MM-DD)
- `to`: 结束日期 (YYYY-MM-DD)
- `limit`: 数据点数量

**示例**：`GET https://api.polygon.io/v2/stocks/AAPL/aggregates?from=2024-01-01&to=2024-01-31&apiKey=YOUR_KEY`

## 使用示例

### 1. 获取实时订单簿

```typescript
import { PolygonClient } from './polygon/client';

const client = new PolygonClient('your_api_key');

// 获取 AAPL 的实时行情
const quote = await client.getQuote('AAPL');
console.log(quote);
```

### 2. 获取历史数据

```typescript
import { PolygonClient } from './polygon/client';

const client = new PolygonClient('your_api_key');

// 获取 AAPL 近7天的历史数据
const history = await client.getHistoricalData('AAPL', '7d');
console.log(history);
```

## 错误处理

API 调用可能返回以下错误：

| 错误码 | 说明 | 解决方案 |
|--------|------|----------|
| 401 | Unauthorized | 检查 API Key 是否正确 |
| 429 | Too Many Requests | 免费版有请求频率限制，请等待或升级计划 |
| 404 | Not Found | 检查股票代码是否正确（如 AAPL, TSLA） |
| 500 | Internal Server Error | Polygon.io 服务器问题，请稍后重试 |

## 请求频率限制

**免费版限制**：
- 每天 250 个请求
- 每分钟 5 个请求

**提示**：本项目实现了本地缓存机制，可以减少 API 调用次数。

## 替代方案

如果无法获取 Polygon.io API Key，您可以：

1. 使用 **Demo 模式**（推荐）：直接打开 `public/demo.html`，使用预生成的示例数据
2. 使用 **Mock 数据**：在代码中设置 `useMockData: true`
3. 获取其他金融数据 API 的 Key：修改 `PolygonClient` 以支持其他数据源

## 常见问题

### Q: 为什么 API 调用失败？

A: 检查以下几点：
1. `.env` 文件是否存在
2. `POLYGON_API_KEY` 是否已正确设置
3. API Key 是否已激活
4. 是否超出每日请求限制

### Q: 如何调试 API 调用？

A: 在代码中启用调试模式：

```typescript
const config = createConfigManager({
  debug: true,
  logLevel: 3, // debug 级别
});
```

### Q: 支持哪些股票/加密货币？

A: Polygon.io 支持数千种股票和加密货币，包括：
- 股票：AAPL, TSLA, GOOGL, MSFT, AMZN, META, NVDA, NFLX 等
- 加密货币：BTC, ETH, SOL, USDT 等

完整列表请参考 [Polygon.io 资产列表](https://polygon.io/assets)

## 相关文件

- `src/polygon/client.ts` - Polygon API 客户端实现
- `src/data/cache-manager.ts` - 缓存管理器
- `src/config/app-config.ts` - 应用配置（包含 API 配置）

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
