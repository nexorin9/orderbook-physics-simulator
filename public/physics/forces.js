// 物理力模型 - 实现粒子间的相互作用力
// Physics Force Models - Implement particle interaction forces
/**
 * 力类型枚举
 */
export var ForceType;
(function (ForceType) {
    ForceType["GRAVITY"] = "gravity";
    ForceType["DAMPING"] = "damping";
    ForceType["PARTICLE_INTERACTION"] = "particleInteraction";
    ForceType["ELECTROMAGNETIC"] = "electromagnetic";
    ForceType["SPRING"] = "spring";
    ForceType["DRAG"] = "drag";
})(ForceType || (ForceType = {}));
/**
 * 基础力类 - 所有力的基类
 */
export class Force {
    constructor(config) {
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.config = { ...config };
    }
    /**
     * 计算粒子在某点的力（用于场力）
     *
     * @param particle - 粒子
     * @param position - 位置向量
     * @returns 力向量
     */
    calculateAt(particle) {
        // 默认实现：使用粒子当前位置
        return this.calculate(particle, particle);
    }
    /**
     * 获取力的类型
     */
    getType() {
        return this.config;
    }
}
/**
 * 重力力 - 所有粒子向中心吸引
 */
export class GravityForce extends Force {
    constructor(strength = -0.5) {
        super({ strength, range: Infinity });
    }
    calculate(p1, _p2) {
        const { strength } = this.config;
        const { position } = p1.properties;
        // 计算到原点的距离向量
        const distX = -position.x;
        const distY = -position.y;
        const distZ = -position.z;
        // 计算距离平方（避免开方）
        const distSq = distX * distX + distY * distY + distZ * distZ;
        const dist = Math.sqrt(distSq);
        // 避免除以零
        if (dist < 0.01)
            return { x: 0, y: 0, z: 0 };
        // 计算力向量（指向原点）
        const forceX = (distX / dist) * strength;
        const forceY = (distY / dist) * strength;
        const forceZ = (distZ / dist) * strength;
        return { x: forceX, y: forceY, z: forceZ };
    }
}
/**
 * 阻尼力 - 模拟空气阻力，使粒子速度逐渐减小
 */
export class DampingForce extends Force {
    constructor(strength = 0.98) {
        super({ strength, range: Infinity });
    }
    calculate(p1, _p2) {
        // p2 is optional because DampingForce only acts on single particle
        const { velocity } = p1.properties;
        const damping = this.config.strength;
        // 阻尼力与速度成反向
        return {
            x: -velocity.x * (1 - damping),
            y: -velocity.y * (1 - damping),
            z: -velocity.z * (1 - damping),
        };
    }
}
/**
 * 粒子间相互作用力 - 模拟粒子间的排斥/吸引
 */
export class ParticleInteractionForce extends Force {
    constructor(strength = 1, isRepulsive = true) {
        super({ strength, range: 50 });
        Object.defineProperty(this, "repulsion", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.repulsion = isRepulsive;
    }
    calculate(p1, p2) {
        const { strength, range } = this.config;
        const { position: pos1 } = p1.properties;
        const { position: pos2 } = p2.properties;
        // 计算距离向量
        const dx = pos1.x - pos2.x;
        const dy = pos1.y - pos2.y;
        const dz = pos1.z - pos2.z;
        // 计算距离平方
        const distSq = dx * dx + dy * dy + dz * dz;
        // 超出作用范围
        if (!range || distSq > range * range || distSq < 0.01) {
            return { x: 0, y: 0, z: 0 };
        }
        const dist = Math.sqrt(distSq);
        // 计算力（使用平滑函数避免奇点）
        // 力随距离增大而减小
        const forceMagnitude = strength * (1 - dist / range);
        if (this.repulsion) {
            return {
                x: (dx / dist) * forceMagnitude,
                y: (dy / dist) * forceMagnitude,
                z: (dz / dist) * forceMagnitude,
            };
        }
        else {
            // 吸引（反向）
            return {
                x: -(dx / dist) * forceMagnitude,
                y: -(dy / dist) * forceMagnitude,
                z: -(dz / dist) * forceMagnitude,
            };
        }
    }
}
/**
 * 电磁力 - 基于粒子电荷的相互作用
 */
export class ElectromagneticForce extends Force {
    constructor(strength = 10) {
        super({ strength, range: Infinity });
    }
    calculate(p1, p2) {
        const { charge: q1 } = p1.properties;
        const { charge: q2 } = p2.properties;
        const { position: pos1 } = p1.properties;
        const { position: pos2 } = p2.properties;
        // 库仑定律：F = k * q1 * q2 / r^2
        const dx = pos1.x - pos2.x;
        const dy = pos1.y - pos2.y;
        const dz = pos1.z - pos2.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < 0.01)
            return { x: 0, y: 0, z: 0 };
        const dist = Math.sqrt(distSq);
        // 力的大小
        const forceMag = this.config.strength * (q1 * q2) / distSq;
        // 同性相斥，异性相吸
        const sign = q1 * q2 > 0 ? 1 : -1;
        return {
            x: sign * (dx / dist) * forceMag,
            y: sign * (dy / dist) * forceMag,
            z: sign * (dz / dist) * forceMag,
        };
    }
}
/**
 * 弹簧力 - 将粒子拉向平衡位置
 */
export class SpringForce extends Force {
    constructor(strength = 0.1, equilibrium) {
        super({ strength, range: Infinity });
        Object.defineProperty(this, "equilibrium", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.equilibrium = equilibrium || { x: 0, y: 0, z: 0 };
    }
    calculate(p1) {
        const { position } = p1.properties;
        const { strength } = this.config;
        // 胡克定律：F = -k * x
        return {
            x: -strength * (position.x - this.equilibrium.x),
            y: -strength * (position.y - this.equilibrium.y),
            z: -strength * (position.z - this.equilibrium.z),
        };
    }
}
/**
 * 流体阻力 - 模拟粒子在流体中的运动
 */
export class FluidDragForce extends Force {
    constructor(strength = 0.1) {
        super({ strength, range: Infinity });
    }
    calculate(p1) {
        const { velocity } = p1.properties;
        const { strength } = this.config;
        // 阻力与速度平方成正比
        const vSq = velocity.x * velocity.x + velocity.y * velocity.y + velocity.z * velocity.z;
        return {
            x: -strength * velocity.x * vSq,
            y: -strength * velocity.y * vSq,
            z: -strength * velocity.z * vSq,
        };
    }
}
/**
 * 力场管理器 - 统一管理和应用各种力
 */
export class ForceField {
    constructor() {
        Object.defineProperty(this, "forces", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "globalForces", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
    }
    /**
     * 添加力（作用于粒子对）
     *
     * @param force - 力实例
     */
    addForce(force) {
        this.forces.push(force);
    }
    /**
     * 添加全局力（仅作用于单个粒子）
     *
     * @param force - 力实例
     */
    addGlobalForce(force) {
        this.globalForces.push(force);
    }
    /**
     * 应用所有力到指定粒子
     *
     * @param particle - 目标粒子
     * @param allParticles - 所有粒子列表（用于相互作用）
     */
    applyTo(particle, allParticles) {
        // 应用全局力（重力、阻尼等）
        for (const force of this.globalForces) {
            const forceVec = force.calculate(particle, particle);
            particle.applyForce(forceVec);
        }
        // 应用粒子间相互作用力
        for (const force of this.forces) {
            let totalForce = { x: 0, y: 0, z: 0 };
            for (const other of allParticles) {
                if (other.id !== particle.id) {
                    const forceVec = force.calculate(particle, other);
                    totalForce.x += forceVec.x;
                    totalForce.y += forceVec.y;
                    totalForce.z += forceVec.z;
                }
            }
            particle.applyForce(totalForce);
        }
    }
    /**
     * 应用所有力到所有粒子
     *
     * @param allParticles - 所有粒子列表
     */
    applyToAll(allParticles) {
        for (const particle of allParticles) {
            this.applyTo(particle, allParticles);
        }
    }
    /**
     * 清空所有力
     */
    clear() {
        this.forces = [];
        this.globalForces = [];
    }
    /**
     * 获取力的数量
     */
    count() {
        return this.forces.length + this.globalForces.length;
    }
}
/**
 * 创建默认的物理力场
 *
 * @returns ForceField 实例，包含重力和阻尼
 */
export function createDefaultForceField() {
    const field = new ForceField();
    // 添加重力（向中心吸引）
    field.addGlobalForce(new GravityForce(-0.3));
    // 添加阻尼（防止粒子无限加速）
    field.addGlobalForce(new DampingForce(0.97));
    return field;
}
//# sourceMappingURL=forces.js.map