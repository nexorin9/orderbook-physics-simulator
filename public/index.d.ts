import { UIControls, createUIControls, ControlsConfig } from './ui/controls';
import { createSceneManager, SceneManager } from './renderer/scene';
import { createLightingSystem, LightingSystem } from './renderer/lighting';
import { createParticleRenderer, ParticleRenderer } from './renderer/particle-renderer';
import { createResponsiveWindowManager, ResponsiveWindowManager } from './renderer/resize-observer';
import { createPriceLabelManager, PriceLabelManager } from './visualizers/price-labels';
import { createSpreadSeparator, SpreadSeparator } from './visualizers/spread-separator';
import { AnomalyDetector } from './visualizers/anomaly-detector';
import type { AnomalyType } from './visualizers/anomaly-detector';
import { createTimeIndicator, TimeIndicator } from './visualizers/time-indicator';
import { AppConfig as InternalAppConfig } from './config/app-config';
export { ConfigManager, createConfigManager, ApiConfig, PhysicsConfig, RendererConfig, AppConfig as AppConfiguration, } from './config/app-config';
export { UIInterface, createUIInterface, StatusData, InterfaceConfig, DEFAULT_INTERFACE_CONFIG, } from './ui/interface';
/**
 * 应用主类
 */
declare class App {
    private simulation;
    private converter;
    private controls;
    private uiInterface;
    private sceneManager;
    private lightingSystem;
    private particleRenderer;
    private responsiveManager;
    private configManager;
    private isInitialized;
    private animationFrameId;
    constructor(config?: Partial<InternalAppConfig>);
    /**
     * 初始化应用
     *
     * @param container - DOM 容器元素
     */
    init(container: HTMLElement): void;
    /**
     * 初始化 Three.js 渲染器
     *
     * @param container - DOM 容器元素
     */
    private initRenderer;
    /**
     * 启动动画循环
     */
    private startAnimationLoop;
    /**
     * 播放模拟
     */
    play(): void;
    /**
     * 暂停模拟
     */
    pause(): void;
    /**
     * 切换播放/暂停状态
     */
    togglePlay(): void;
    /**
     * 重置模拟
     */
    reset(): void;
    /**
     * 设置速度倍率
     *
     * @param value - 速度值 (0.1 - 5)
     */
    setSpeed(value: number): void;
    /**
     * 设置粒子大小倍率
     *
     * @param value - 粒子大小倍率 (0.5 - 2)
     */
    setParticleScale(value: number): void;
    /**
     * 设置力强度倍率
     *
     * @param value - 力强度倍率 (0.1 - 2)
     */
    setForceStrength(value: number): void;
    /**
     * 加载订单簿数据
     *
     * @param converted - 转换后的订单簿数据
     */
    loadOrderBook(converted: import('./physics/orderbook-converter').ConvertedOrderBook): void;
    /**
     * 加载示例数据（用于 Demo 模式）
     *
     * @param symbol - 股票代码
     */
    loadSampleData(symbol: string): void;
    /**
     * 获取当前状态
     */
    getState(): {
        isPlaying: boolean;
        stats: import('./physics/simulation').SimulationStats | null;
    };
    /**
     * 更新模拟（调用此方法进行单帧更新）
     */
    update(): void;
    /**
     * 销毁应用
     */
    destroy(): void;
}
/**
 * 创建新的应用实例
 *
 * @param config - 配置参数
 * @returns App 实例
 */
export declare function createApp(config?: Partial<InternalAppConfig>): App;
export { SimulationConfig, SimulationStats } from './physics/simulation';
export { OrderBookConverter, ConvertedOrderBook, LiquidityCluster, ConvertedEntry } from './physics/orderbook-converter';
export { UIControls, ControlsConfig, createUIControls };
import type { SceneConfig } from './renderer/scene';
import type { LightingConfig } from './renderer/lighting';
import type { ParticleRendererConfig } from './renderer/particle-renderer';
import type { Dimensions, SizeCallback } from './renderer/resize-observer';
import type { ParticleAnomalyState } from './visualizers/anomaly-detector';
export { SceneManager, SceneConfig, createSceneManager, LightingSystem, LightingConfig, createLightingSystem, ParticleRenderer, ParticleRendererConfig, createParticleRenderer, ResponsiveWindowManager, Dimensions, SizeCallback, createResponsiveWindowManager, };
export { PriceLabelManager, createPriceLabelManager, SpreadSeparator, createSpreadSeparator, AnomalyDetector, AnomalyType, ParticleAnomalyState, createTimeIndicator, TimeIndicator, };
