import { Particle, ParticleSystemConfig } from './particle';
import { ForceField } from './forces';
/**
 * 模拟状态枚举
 */
export declare enum SimulationState {
    IDLE = "idle",
    RUNNING = "running",
    PAUSED = "paused",
    STOPPED = "stopped"
}
/**
 * 模拟统计信息
 */
export interface SimulationStats {
    particleCount: number;
    activeParticleCount: number;
    avgVelocity: number;
    avgForce: number;
    frameTime: number;
    fps: number;
}
/**
 * 物理模拟配置接口
 */
export interface SimulationConfig extends ParticleSystemConfig {
    /** 初始粒子数量 */
    initialParticles?: number;
    /** 模拟速度倍率 */
    speedMultiplier?: number;
    /** 最大时间步长（防止跳跃） */
    maxDelta?: number;
}
/**
 * 默认配置
 */
export declare const DEFAULT_SIMULATION_CONFIG: SimulationConfig;
/**
 * 物理模拟类
 */
export declare class Simulation {
    private particles;
    private forceField;
    private config;
    private state;
    private frameCount;
    private lastTime;
    private accumulatedTime;
    constructor(config?: Partial<SimulationConfig>);
    /**
     * 获取当前状态
     */
    getState(): SimulationState;
    /**
     * 开始模拟
     */
    start(): void;
    /**
     * 暂停模拟
     */
    pause(): void;
    /**
     * 继续模拟
     */
    resume(): void;
    /**
     * 停止模拟
     */
    stop(): void;
    /**
     * 重置模拟（清空所有粒子）
     */
    reset(): void;
    /**
     * 添加粒子
     *
     * @param particle - 粒子实例
     */
    addParticle(particle: Particle): void;
    /**
     * 批量添加粒子
     *
     * @param particles - 粒子数组
     */
    addParticles(particles: Particle[]): void;
    /**
     * 移除粒子
     *
     * @param id - 粒子ID
     * @returns 是否成功移除
     */
    removeParticle(id: string): boolean;
    /**
     * 移除所有 inactive 粒子
     */
    cleanupInactiveParticles(): void;
    /**
     * 获取粒子数量
     *
     * @param activeOnly - 是否只计数活跃粒子
     */
    getParticleCount(activeOnly?: boolean): number;
    /**
     * 获取所有粒子
     */
    getParticles(): Particle[];
    /**
     * 根据ID获取粒子
     *
     * @param id - 粒子ID
     * @returns 粒子实例或 undefined
     */
    getParticleById(id: string): Particle | undefined;
    /**
     * 更新模拟（调用此方法进行单帧更新）
     *
     * @param deltaTime - 时间步长（可选，不提供则使用配置的 deltaTime）
     */
    update(deltaTime?: number): void;
    /**
     * 执行单步物理计算
     */
    private step;
    /**
     * 获取模拟统计信息
     */
    getStats(): SimulationStats;
    /**
     * 设置力场
     *
     * @param forceField - 新的力场
     */
    setForceField(forceField: ForceField): void;
    /**
     * 添加自定义力到力场
     *
     * @param force - 力实例
     */
    addForce(force: import('./forces').Force): void;
    /**
     * 添加全局力（如重力）
     *
     * @param force - 力实例
     */
    addGlobalForce(force: import('./forces').Force): void;
    /**
     * 更新模拟速度
     *
     * @param multiplier - 速度倍率
     */
    setSpeedMultiplier(multiplier: number): void;
    /**
     * 获取当前帧数
     */
    getFrameCount(): number;
}
/**
 * 创建新的模拟实例的工厂函数
 *
 * @param config - 配置参数
 * @returns Simulation 实例
 */
export declare function createSimulation(config?: Partial<SimulationConfig>): Simulation;
