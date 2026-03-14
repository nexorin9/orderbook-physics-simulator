// 应用配置管理 - Application Configuration Management
// 统一管理应用的所有配置参数
/**
 * 默认 API 配置
 */
export const DEFAULT_API_CONFIG = {
    baseUrl: 'https://api.polygon.io',
    timeout: 10000,
    useMockData: false,
};
/**
 * 默认物理配置
 */
export const DEFAULT_PHYSICS_CONFIG = {
    timeStep: 0.016,
    gravity: -9.8,
    damping: 0.95,
    interactionStrength: 1.0,
    maxParticles: 500,
};
/**
 * 默认渲染器配置
 */
export const DEFAULT_RENDERER_CONFIG = {
    antialias: true,
    pixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : 1,
    backgroundColor: 0x1a1b26, // VS Code One Dark 主题风格
};
/**
 * 默认应用配置
 */
export const DEFAULT_APP_CONFIG = {
    ...DEFAULT_PHYSICS_CONFIG,
    api: DEFAULT_API_CONFIG,
    renderer: DEFAULT_RENDERER_CONFIG,
    debug: false,
    autoPlay: true,
    logLevel: 2, // info 级别
};
/**
 * 配置管理器类
 */
export class ConfigManager {
    constructor(config) {
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.config = { ...DEFAULT_APP_CONFIG, ...config };
    }
    /**
     * 获取完整配置
     */
    getConfig() {
        return { ...this.config };
    }
    /**
     * 更新配置（深度合并）
     *
     * @param updates - 要更新的配置项
     */
    update(updates) {
        this.config = { ...this.config, ...updates };
    }
    /**
     * 获取 API 配置
     */
    getApiConfig() {
        return { ...this.config.api };
    }
    /**
     * 获取物理配置
     */
    getPhysicsConfig() {
        return {
            timeStep: this.config.timeStep,
            gravity: this.config.gravity,
            damping: this.config.damping,
            interactionStrength: this.config.interactionStrength,
            maxParticles: this.config.maxParticles,
        };
    }
    /**
     * 获取渲染器配置
     */
    getRendererConfig() {
        return { ...this.config.renderer };
    }
    /**
     * 判断是否为调试模式
     */
    isDebugMode() {
        return this.config.debug ?? false;
    }
    /**
     * 判断是否自动播放
     */
    isAutoPlay() {
        return this.config.autoPlay ?? true;
    }
    /**
     * 获取日志级别
     */
    getLogLevel() {
        return this.config.logLevel ?? 2;
    }
    /**
     * 记录日志（根据级别过滤）
     *
     * @param level - 日志级别
     * @param message - 日志消息
     */
    log(level, message, ...args) {
        const logLevels = ['ERROR', 'WARN', 'INFO', 'DEBUG'];
        if (level <= this.config.logLevel) {
            const timestamp = new Date().toISOString();
            console.log(`[${timestamp}] [${logLevels[level]}] ${message}`, ...args);
        }
    }
}
/**
 * 创建配置管理器的工厂函数
 *
 * @param config - 配置参数（可选）
 * @returns ConfigManager 实例
 */
export function createConfigManager(config) {
    return new ConfigManager(config);
}
//# sourceMappingURL=app-config.js.map