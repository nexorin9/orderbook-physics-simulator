import { Simulation, SimulationState } from '../physics/simulation';
import { OrderBookConverter, ConvertedOrderBook } from '../physics/orderbook-converter';
/**
 * 模拟控制状态接口
 */
export interface SimulationControls {
    isPlaying: boolean;
    speedMultiplier: number;
    particleScale: number;
    forceStrength: number;
}
/**
 * UI 控制器配置
 */
export interface ControlsConfig {
    /** 初始速度倍率 */
    initialSpeed?: number;
    /** 最小/最大粒子大小 */
    minParticleSize?: number;
    maxParticleSize?: number;
    /** 最小/大力强度 */
    minForce?: number;
    maxForce?: number;
}
/**
 * 默认控制配置
 */
export declare const DEFAULT_CONTROLS_CONFIG: ControlsConfig;
/**
 * UI 控制器类
 */
export declare class UIControls {
    private simulation;
    private converter;
    private config;
    private controlsState;
    private playPauseBtn?;
    private resetBtn?;
    private speedSlider?;
    private particleSizeSlider?;
    private forceSlider?;
    private statusLabel?;
    constructor(config?: Partial<ControlsConfig>);
    /**
     * 绑定模拟器和转换器
     *
     * @param simulation - 物理模拟实例
     * @param converter - 订单簿转换器
     */
    bindSimulation(simulation: Simulation, converter: OrderBookConverter): void;
    /**
     * 初始化 DOM 元素引用
     *
     * @param container - 包含所有控制元素的容器
     */
    initDOM(container: HTMLElement): void;
    /**
     * 初始化 Three.js OrbitControls
     *
     * @param orbitControls - OrbitControls 实例
     */
    initOrbitControls(orbitControls: any): void;
    /**
     * 切换播放/暂停状态
     */
    togglePlayPause(): void;
    /**
     * 重置模拟
     */
    resetSimulation(): void;
    /**
     * 设置模拟速度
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
     * 更新状态标签
     *
     * @param message - 状态消息
     */
    updateStatus(message: string): void;
    /**
     * 加载订单簿数据到模拟器
     *
     * @param converted - 转换后的订单簿数据
     */
    loadOrderBook(converted: ConvertedOrderBook): void;
    /**
     * 获取当前控制状态
     */
    getState(): SimulationControls;
    /**
     * 手动设置播放状态（用于外部控制）
     *
     * @param isPlaying - 是否正在播放
     */
    setPlaying(isPlaying: boolean): void;
    /**
     * 获取当前模拟状态
     */
    getSimulationState(): SimulationState;
    /**
     * 销毁控制器，清理事件监听器
     */
    destroy(): void;
}
/**
 * 创建 UI 控制器的工厂函数
 *
 * @param config - 配置参数
 * @returns UIControls 实例
 */
export declare function createUIControls(config?: Partial<ControlsConfig>): UIControls;
