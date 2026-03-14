import { Particle } from './particle';
/**
 * 力类型枚举
 */
export declare enum ForceType {
    GRAVITY = "gravity",
    DAMPING = "damping",
    PARTICLE_INTERACTION = "particleInteraction",
    ELECTROMAGNETIC = "electromagnetic",
    SPRING = "spring",
    DRAG = "drag"
}
/**
 * 力配置接口
 */
export interface ForceConfig {
    /** 力的强度系数 */
    strength: number;
    /** 作用范围（超过此距离力忽略） */
    range?: number;
    /** 是否随距离衰减 */
    attenuation?: boolean;
}
/**
 * 基础力类 - 所有力的基类
 */
export declare abstract class Force {
    protected config: ForceConfig;
    constructor(config: ForceConfig);
    /**
     * 计算两个粒子之间的力
     *
     * @param p1 - 粒子1
     * @param p2 - 粒子2
     * @returns 力向量 { x, y, z }
     */
    abstract calculate(p1: Particle, p2: Particle): {
        x: number;
        y: number;
        z: number;
    };
    /**
     * 计算粒子在某点的力（用于场力）
     *
     * @param particle - 粒子
     * @param position - 位置向量
     * @returns 力向量
     */
    calculateAt(particle: Particle): {
        x: number;
        y: number;
        z: number;
    };
    /**
     * 获取力的类型
     */
    getType(): ForceType;
}
/**
 * 重力力 - 所有粒子向中心吸引
 */
export declare class GravityForce extends Force {
    constructor(strength?: number);
    calculate(p1: Particle, _p2: Particle): {
        x: number;
        y: number;
        z: number;
    };
}
/**
 * 阻尼力 - 模拟空气阻力，使粒子速度逐渐减小
 */
export declare class DampingForce extends Force {
    constructor(strength?: number);
    calculate(p1: Particle, _p2?: Particle): {
        x: number;
        y: number;
        z: number;
    };
}
/**
 * 粒子间相互作用力 - 模拟粒子间的排斥/吸引
 */
export declare class ParticleInteractionForce extends Force {
    private repulsion;
    constructor(strength?: number, isRepulsive?: boolean);
    calculate(p1: Particle, p2: Particle): {
        x: number;
        y: number;
        z: number;
    };
}
/**
 * 电磁力 - 基于粒子电荷的相互作用
 */
export declare class ElectromagneticForce extends Force {
    constructor(strength?: number);
    calculate(p1: Particle, p2: Particle): {
        x: number;
        y: number;
        z: number;
    };
}
/**
 * 弹簧力 - 将粒子拉向平衡位置
 */
export declare class SpringForce extends Force {
    private equilibrium;
    constructor(strength?: number, equilibrium?: {
        x: number;
        y: number;
        z: number;
    });
    calculate(p1: Particle): {
        x: number;
        y: number;
        z: number;
    };
}
/**
 * 流体阻力 - 模拟粒子在流体中的运动
 */
export declare class FluidDragForce extends Force {
    constructor(strength?: number);
    calculate(p1: Particle): {
        x: number;
        y: number;
        z: number;
    };
}
/**
 * 力场管理器 - 统一管理和应用各种力
 */
export declare class ForceField {
    private forces;
    private globalForces;
    /**
     * 添加力（作用于粒子对）
     *
     * @param force - 力实例
     */
    addForce(force: Force): void;
    /**
     * 添加全局力（仅作用于单个粒子）
     *
     * @param force - 力实例
     */
    addGlobalForce(force: Force): void;
    /**
     * 应用所有力到指定粒子
     *
     * @param particle - 目标粒子
     * @param allParticles - 所有粒子列表（用于相互作用）
     */
    applyTo(particle: Particle, allParticles: Particle[]): void;
    /**
     * 应用所有力到所有粒子
     *
     * @param allParticles - 所有粒子列表
     */
    applyToAll(allParticles: Particle[]): void;
    /**
     * 清空所有力
     */
    clear(): void;
    /**
     * 获取力的数量
     */
    count(): number;
}
/**
 * 创建默认的物理力场
 *
 * @returns ForceField 实例，包含重力和阻尼
 */
export declare function createDefaultForceField(): ForceField;
