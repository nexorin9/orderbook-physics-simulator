// Orderbook Physics Simulator - Browser Entry Point
// 浏览器入口文件：初始化应用并启动模拟
import { createApp } from './index';
/**
 * 应用实例
 */
let app = null;
/**
 * 初始化应用
 */
function initApp() {
    const container = document.getElementById('app');
    if (!container) {
        console.error('Container element not found');
        return;
    }
    // 显示加载提示
    const loadingEl = document.getElementById('loading');
    const uiContainer = document.getElementById('ui-container');
    if (loadingEl) {
        loadingEl.style.display = 'block';
    }
    if (uiContainer) {
        uiContainer.style.display = 'none';
    }
    // 创建应用实例
    app = createApp();
    // 初始化应用
    app.init(container);
    // 隐藏加载提示，显示 UI 容器
    setTimeout(() => {
        if (loadingEl) {
            loadingEl.style.display = 'none';
        }
        if (uiContainer) {
            uiContainer.style.display = 'flex';
        }
    }, 500);
    console.log('App initialized successfully');
}
/**
 * 加载示例数据
 */
function loadDemoData() {
    if (!app)
        return;
    console.log('Loading demo data...');
}
// 窗口加载完成后初始化应用
window.addEventListener('load', () => {
    initApp();
});
// 导出公共 API（供其他模块使用）
export { app, initApp, loadDemoData };
//# sourceMappingURL=main.js.map