import { Particle } from '../physics/particle';
/**
 * 异常类型枚举
 */
export declare enum AnomalyType {
    /** 粒子速度突变 */
    VELOCITY_SPIKE = "velocity_spike",
    /** 粒子位置突变 */
    POSITION_JUMP = "position_jump",
    /** 粒子能量异常 */
    ENERGY_ANOMALY = "energy_anomaly",
    /** 粒子运动不稳定 */
    UNSTABLE_MOVEMENT = "unstable_movement"
}
/**
 * 异常检测配置接口
 */
export interface AnomalyDetectorConfig {
    /** 速度突变阈值（默认：2.0） */
    velocityThreshold?: number;
    /** 位置跳跃阈值（默认：5.0） */
    positionJumpThreshold?: number;
    /** 能量异常阈值（默认：1.5） */
    energyThreshold?: number;
    /** 检测窗口大小（帧数，默认：30） */
    detectionWindow?: number;
    /** 异常标记颜色（默认：红色闪烁） */
    anomalyColor?: string;
}
/**
 * 默认异常检测配置
 */
export declare const DEFAULT_ANOMALY_DETECTOR_CONFIG: AnomalyDetectorConfig;
/**
 * 单个粒子的异常状态
 */
export interface ParticleAnomalyState {
    /** 粒子 ID */
    id: number;
    /** 异常类型 */
    type: AnomalyType | null;
    /** 异常分数（0-1） */
    anomalyScore: number;
    /** 速度历史记录 */
    velocityHistory: number[];
    /** 位置历史记录 */
    positionHistory: {
        x: number;
        y: number;
        z: number;
    }[];
}
/**
 * 异常检测器类
 */
export declare class AnomalyDetector {
    private config;
    private particleStates;
    private totalParticlesDetected;
    private anomalyCount;
    private lastFrameAnomalies;
    constructor(config?: Partial<AnomalyDetectorConfig>);
    /**
     * 更新粒子状态并检测异常
     *
     * @param particles - 粒子数组
     * @returns 异常粒子集合
     */
    update(particles: Particle[]): Set<number>;
    /**
     * 更新粒子状态历史记录
     *
     * @param state - 粒子异常状态
     * @param particle - 当前帧的粒子
     */
    private updateParticleState;
    /**
     * 检测单个粒子的异常
     *
     * @param state - 粒子异常状态
     * @param particle - 当前帧的粒子
     * @returns 异常信息 { type, score }
     */
    private detectAnomalies;
    /**
     * 获取异常粒子的状态
     *
     * @param id - 粒子 ID
     * @returns 异常状态或 undefined
     */
    getAnomalyState(id: number): ParticleAnomalyState | undefined;
    /**
     * 获取当前帧的异常粒子集合
     */
    getCurrentFrameAnomalies(): Set<number>;
    /**
     * 获取统计信息
     */
    getStats(): {
        totalDetected: number;
        anomalyCount: number;
        currentAnomalyCount: number;
    };
    /**
     * 清空所有状态
     */
    clear(): void;
}
/**
 * 创建异常检测器的工厂函数
 *
 * @param config - 配置参数
 * @returns AnomalyDetector 实例
 */
export declare function createAnomalyDetector(config?: Partial<AnomalyDetectorConfig>): AnomalyDetector;
