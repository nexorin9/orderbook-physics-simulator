import { createApp } from './index';
/**
 * 应用实例
 */
declare let app: ReturnType<typeof createApp> | null;
/**
 * 初始化应用
 */
declare function initApp(): void;
/**
 * 加载示例数据
 */
declare function loadDemoData(): void;
export { app, initApp, loadDemoData };
