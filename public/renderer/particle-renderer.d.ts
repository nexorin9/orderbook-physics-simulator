import * as THREE from 'three';
import { Simulation } from '../physics/simulation';
/**
 * 渲染器配置接口
 */
export interface ParticleRendererConfig {
    /** 最大粒子数量 */
    maxParticles: number;
    /** 粒子几何体（默认为球体） */
    geometry?: THREE.BufferGeometry | null;
    /** 粒子材质颜色（用于调试模式） */
    baseColor?: string;
    /** 使用纹理而非纯色 */
    useTexture?: boolean;
}
/**
 * 默认渲染器配置
 */
export declare const DEFAULT_PARTICLE_RENDERER_CONFIG: ParticleRendererConfig;
/**
 * 粒子渲染器类
 */
export declare class ParticleRenderer {
    private scene;
    private simulation;
    private config;
    private instancedMesh;
    private dummy;
    private colorBuffer;
    private frameCount;
    private lastFrameTime;
    private avgFps;
    constructor(scene: THREE.Scene, config?: Partial<ParticleRendererConfig>);
    /**
     * 初始化 InstancedMesh
     */
    private initInstancedMesh;
    /**
     * 绑定模拟器
     *
     * @param simulation - 物理模拟实例
     */
    bindSimulation(simulation: Simulation): void;
    /**
     * 更新渲染（调用此方法每帧）
     *
     * @returns 是否成功更新
     */
    update(): boolean;
    /**
     * 设置粒子大小倍率
     *
     * @param scale - 粒子大小倍率
     */
    setParticleScale(scale: number): void;
    /**
     * 设置颜色主题
     *
     * @param color - 颜色字符串或十六进制值
     */
    setColorTheme(color: string | number): void;
    /**
     * 清空所有粒子
     */
    clear(): void;
    /**
     * 获取当前 FPS
     */
    getFPS(): number;
    /**
     * 获取统计信息
     */
    getStats(): {
        fps: number;
        particleCount: number;
    };
    /**
     * 销毁渲染器
     */
    destroy(): void;
}
/**
 * 创建粒子渲染器的工厂函数
 *
 * @param scene - Three.js 场景
 * @param config - 配置参数
 * @returns ParticleRenderer 实例
 */
export declare function createParticleRenderer(scene: THREE.Scene, config?: Partial<ParticleRendererConfig>): ParticleRenderer;
