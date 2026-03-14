/**
 * 粒子属性接口
 */
export interface ParticleProperties {
    /** 唯一标识符 */
    id: string;
    /** 初始位置 */
    initialPosition: {
        x: number;
        y: number;
        z: number;
    };
    /** 当前位置 */
    position: {
        x: number;
        y: number;
        z: number;
    };
    /** 速度向量 */
    velocity: {
        x: number;
        y: number;
        z: number;
    };
    /** 加速度向量 */
    acceleration: {
        x: number;
        y: number;
        z: number;
    };
    /** 受力向量（累加） */
    force: {
        x: number;
        y: number;
        z: number;
    };
    /** 粒子半径 */
    radius: number;
    /** 粒子颜色 */
    color: [number, number, number];
    /** 粒子质量 */
    mass: number;
    /** 粒子电荷（用于电磁力） */
    charge: number;
    /** 粒子状态：active / inactive / collapsed */
    status: 'active' | 'inactive' | 'collapsed';
    /** 生命值（用于粒子衰减） */
    lifetime: number;
    /** 最大生命值 */
    maxLifetime: number;
}
/**
 * 粒子类 - 表示订单簿中的一个订单条目
 */
export declare class Particle {
    id: string;
    properties: ParticleProperties;
    constructor(id: string, initialProps: Partial<ParticleProperties>);
    /**
     * 应用力向粒子
     *
     * @param force - 力向量 { x, y, z }
     */
    applyForce(force: {
        x: number;
        y: number;
        z: number;
    }): void;
    /**
     * 更新粒子状态（基于物理）
     *
     * @param deltaTime - 时间步长
     * @param damping - 阻尼系数
     */
    update(deltaTime: number, damping?: number): void;
    /**
     * 获取粒子的世界矩阵（用于 InstancedMesh 渲染）
     *
     * @returns 4x4 变换矩阵（FlatMatrixType）
     */
    getWorldMatrix(): Float32Array;
    /**
     * 获取粒子颜色（用于 InstancedMesh 渲染）
     *
     * @returns RGB 颜色数组
     */
    getColorArray(): Float32Array;
    /**
     * 设置粒子位置
     *
     * @param position - 新位置 { x, y, z }
     */
    setPosition(position: {
        x: number;
        y: number;
        z: number;
    }): void;
    /**
     * 设置粒子速度
     *
     * @param velocity - 新速度 { x, y, z }
     */
    setVelocity(velocity: {
        x: number;
        y: number;
        z: number;
    }): void;
    /**
     * 重置粒子（用于重新激活）
     */
    reset(): void;
    /**
     * 检查粒子是否在边界内
     *
     * @param bounds - 边界限制 { minX, maxX, minY, maxY, minZ, maxZ }
     */
    isWithinBounds(bounds: {
        minX: number;
        maxX: number;
        minY: number;
        maxY: number;
        minZ: number;
        maxZ: number;
    }): boolean;
    /**
     * 将粒子限制在边界内（反弹效果）
     *
     * @param bounds - 边界限制
     * @param restitution - 弹性系数 (0-1)
     */
    constrainToBounds(bounds: {
        minX: number;
        maxX: number;
        minY: number;
        maxY: number;
        minZ: number;
        maxZ: number;
    }, restitution?: number): void;
}
/**
 * 粒子系统配置
 */
export interface ParticleSystemConfig {
    /** 最大粒子数量 */
    maxParticles: number;
    /** 时间步长 */
    deltaTime: number;
    /** 全局阻尼系数 */
    globalDamping: number;
    /** 边界限制 */
    bounds?: {
        minX: number;
        maxX: number;
        minY: number;
        maxY: number;
        minZ: number;
        maxZ: number;
    };
    /** 是否启用边界约束 */
    enableBounds: boolean;
}
/**
 * 创建新粒子的工厂函数
 *
 * @param id - 粒子ID
 * @param initialProps - 初始属性
 * @returns Particle 实例
 */
export declare function createParticle(id: string, initialProps?: Partial<ParticleProperties>): Particle;
