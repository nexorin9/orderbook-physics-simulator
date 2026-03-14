# 贡献指南

感谢您对 Orderbook Physics Simulator 项目的关注！本指南将帮助您了解如何为项目做出贡献。

## 开发环境

### 前置要求

- Node.js >= 18.x
- npm >= 9.x
- Git

### 环境设置

```bash
# 克隆仓库（如果需要）
git clone https://github.com/your-username/orderbook-physics-simulator.git
cd orderbook-physics-simulator

# 安装依赖
npm install

# 构建项目
npm run build

# 启动开发服务器
npm run dev
```

## 代码风格

### TypeScript 规范

- 使用 `ts-node` 运行 TypeScript 文件
- 遵循严格的类型检查（`strict: true`）
- 使用接口定义数据结构
- 尽可能使用不可变数据

### 代码格式

- 使用 2 空格缩进
- 行宽不超过 100 字符
- 使用英文命名变量和函数
- 添加 JSDoc 注释说明公共 API

```typescript
/**
 * 计算订单簿的总成交量
 *
 * @param orderBook - 订单簿数据
 * @returns 总成交量（买单 + 卖单）
 */
export function calculateTotalVolume(orderBook: OrderBook): number {
  // 实现代码
}
```

### 命名约定

- 类名：PascalCase（如 `OrderBook`, `Simulation`）
- 接口名：以大写字母开头（如 `Config`, `Options`）
- 函数/变量名：camelCase（如 `createApp`, `maxParticles`）
- 常量名：UPPER_SNAKE_CASE（如 `MAX_PARTICLES`, `DEFAULT_TIMEOUT`）

## 提交规范

### Git Commit Message 格式

```
<type>: <description>

[optional body]
```

**Type 类型**：

- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式修改（不改变代码逻辑）
- `refactor`: 重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具变动

**示例**：

```
feat: add API client wrapper for Polygon.io
fix: correct gravity physics calculation
docs: update README with installation instructions
refactor: simplify particle renderer logic
```

## 贡献流程

1. **Fork 仓库**
   ```bash
   # 在 GitHub 上 Fork 本项目
   ```

2. **创建特性分支**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **提交更改**
   ```bash
   git add .
   git commit -m "feat: add your feature"
   ```

4. **推送到远程仓库**
   ```bash
   git push origin feature/your-feature-name
   ```

5. **创建 Pull Request**
   - 访问 GitHub
   - 创建新的 Pull Request
   - 描述您的更改

## 问题报告

如果您发现 bug 或有改进建议，请通过 GitHub Issues 报告。

**报告 Bug 时请包含**：

1. 操作系统和 Node.js 版本
2. 重现步骤
3. 预期行为
4. 实际行为
5. 相关代码片段或截图

**功能请求请说明**：

1. 功能描述
2. 使用场景
3. 可能的实现方案（如有）

## 代码审查

所有提交都会经过代码审查。审查标准：

- 代码是否符合项目规范
- 是否有足够的注释和文档
- 是否有适当的错误处理
- 性能是否合理

## 许可证

本项目采用 MIT License，详见 [LICENSE](LICENSE) 文件。

您的贡献将遵循相同的许可证。

## 联系方式

如有疑问，请通过以下方式联系：

- GitHub Issues: [创建新 Issue](https://github.com/your-username/orderbook-physics-simulator/issues)
- Email: your-email@example.com

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
