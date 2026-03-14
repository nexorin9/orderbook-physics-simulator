# 部署指南

本项目使用 GitHub Pages 进行部署。

## 快速开始

### 方法 1: 使用 GitHub Actions (推荐)

1. 将代码推送到 GitHub 仓库
2. 在 GitHub 仓库设置中启用 GitHub Pages
3. 选择 `main` 分支的 `public/` 文件夹作为源
4. 保存设置，等待部署完成

### 方法 2: 手动部署

```bash
# 构建项目
npm run build

# 将 public 目录复制到任意静态托管服务
# 例如: Vercel, Netlify, 或直接上传到 GitHub Pages
```

## 配置说明

### .nojekyll 文件

本项目包含 `.nojekyll` 文件，用于防止 Jekyll 忽略下划线开头的目录。

### GitHub Pages 设置

在仓库设置中：

1. 进入 **Pages** 设置
2. 选择 **Deploy from a branch**
3. 分支选择 `main`
4. 文件夹选择 `/public` (或 `/docs`，取决于你的配置)
5. 点击 **Save**

## 自定义域名（可选）

如需使用自定义域名：

1. 在仓库设置的 **Pages** 部分添加自定义域名
2. 在根目录创建 `CNAME` 文件，内容为你的域名
3. 在 DNS 供应商处配置 CNAME 记录指向 `your-username.github.io`

## 环境变量

部署到生产环境时，请确保：

1. `.env` 文件不被提交到仓库（已在 `.gitignore` 中排除）
2. 如需使用 Polygon.io API，用户需要在自己的环境中设置 `POLYGON_API_KEY`

## 测试部署

部署完成后，在浏览器中访问：

- 主页: `https://your-username.github.io/orderbook-physics-simulator/`
- Demo 页面: `https://your-username.github.io/orderbook-physics-simulator/demo.html`

## 故障排除

### 页面 404 错误

- 检查 GitHub Pages 设置中的源是否正确
- 确认 `public/index.html` 文件存在

### 样式未加载

- 检查浏览器控制台的网络请求
- 确认所有 `.js` 和 `.css` 文件正确加载
- 验证 `tsconfig.json` 中的 `outDir` 设置为 `dist/`

### API 调用失败

- 确认用户已设置 `POLYGON_API_KEY` 环境变量
- 或使用 Demo 模式（无需 API Key）

## 更新部署

每次提交到主分支后，GitHub Pages 会自动重新部署。

如需手动触发重新构建：

```bash
npm run build
# 提交 dist/ 和 public/ 目录
git add .
git commit -m "Update deployment"
git push
```
