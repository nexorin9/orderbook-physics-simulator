import * as THREE from 'three';
/**
 * 光源配置接口
 */
export interface LightingConfig {
    /** 环境光强度 (0-1) */
    ambientIntensity?: number;
    /** 点光源数量 */
    pointLightCount?: number;
    /** 点光源强度 */
    pointLightIntensity?: number;
    /** 点光源距离 */
    pointLightDistance?: number;
}
/**
 * 默认灯光配置
 */
export declare const DEFAULT_LIGHTING_CONFIG: LightingConfig;
/**
 * 灯光系统类
 */
export declare class LightingSystem {
    private scene;
    private config;
    private ambientLight;
    private pointLights;
    private helperMeshes;
    constructor(scene: THREE.Scene, config?: Partial<LightingConfig>);
    /**
     * 初始化灯光系统
     */
    private init;
    /**
     * 创建点光源
     */
    private createPointLights;
    /**
     * 更新所有点光源位置（例如在旋转场景时）
     */
    updatePointLights(): void;
    /**
     * 设置环境光强度
     *
     * @param intensity - 环境光强度 (0-1)
     */
    setAmbientIntensity(intensity: number): void;
    /**
     * 设置点光源强度
     *
     * @param intensity - 点光源强度
     */
    setPointLightIntensity(intensity: number): void;
    /**
     * 切换点光源可见性
     *
     * @param visible - 是否可见
     */
    setPointLightsVisible(visible: boolean): void;
    /**
     * 获取灯光配置
     */
    getConfig(): LightingConfig;
    /**
     * 销毁灯光系统
     */
    destroy(): void;
}
/**
 * 创建灯光系统的工厂函数
 *
 * @param scene - Three.js 场景
 * @param config - 配置参数
 * @returns LightingSystem 实例
 */
export declare function createLightingSystem(scene: THREE.Scene, config?: Partial<LightingConfig>): LightingSystem;
