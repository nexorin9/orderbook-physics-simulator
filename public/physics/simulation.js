// 物理模拟管理器 - 管理粒子系统更新循环
// Physics Simulation Manager - Manages particle system update loop
import { createDefaultForceField } from './forces';
/**
 * 模拟状态枚举
 */
export var SimulationState;
(function (SimulationState) {
    SimulationState["IDLE"] = "idle";
    SimulationState["RUNNING"] = "running";
    SimulationState["PAUSED"] = "paused";
    SimulationState["STOPPED"] = "stopped";
})(SimulationState || (SimulationState = {}));
/**
 * 默认配置
 */
export const DEFAULT_SIMULATION_CONFIG = {
    maxParticles: 1000,
    deltaTime: 0.016, // 约 60 FPS
    globalDamping: 0.95,
    enableBounds: true,
    bounds: {
        minX: -100, maxX: 100,
        minY: -50, maxY: 50,
        minZ: -100, maxZ: 100,
    },
    initialParticles: 100,
    speedMultiplier: 1,
    maxDelta: 0.1,
};
/**
 * 物理模拟类
 */
export class Simulation {
    constructor(config = {}) {
        Object.defineProperty(this, "particles", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "forceField", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "state", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: SimulationState.IDLE
        });
        Object.defineProperty(this, "frameCount", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "lastTime", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "accumulatedTime", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        this.config = { ...DEFAULT_SIMULATION_CONFIG, ...config };
        this.forceField = createDefaultForceField();
    }
    /**
     * 获取当前状态
     */
    getState() {
        return this.state;
    }
    /**
     * 开始模拟
     */
    start() {
        if (this.state === SimulationState.RUNNING)
            return;
        this.state = SimulationState.RUNNING;
        this.lastTime = performance.now();
    }
    /**
     * 暂停模拟
     */
    pause() {
        if (this.state !== SimulationState.RUNNING)
            return;
        this.state = SimulationState.PAUSED;
    }
    /**
     * 继续模拟
     */
    resume() {
        if (this.state === SimulationState.RUNNING)
            return;
        this.state = SimulationState.RUNNING;
        this.lastTime = performance.now();
    }
    /**
     * 停止模拟
     */
    stop() {
        this.state = SimulationState.STOPPED;
        this.frameCount = 0;
        this.accumulatedTime = 0;
    }
    /**
     * 重置模拟（清空所有粒子）
     */
    reset() {
        this.particles.forEach(p => p.reset());
        this.particles = [];
        this.frameCount = 0;
        this.accumulatedTime = 0;
    }
    /**
     * 添加粒子
     *
     * @param particle - 粒子实例
     */
    addParticle(particle) {
        if (this.particles.length >= this.config.maxParticles) {
            console.warn(`Particle count exceeded maxParticles (${this.config.maxParticles})`);
            return;
        }
        this.particles.push(particle);
    }
    /**
     * 批量添加粒子
     *
     * @param particles - 粒子数组
     */
    addParticles(particles) {
        for (const p of particles) {
            this.addParticle(p);
        }
    }
    /**
     * 移除粒子
     *
     * @param id - 粒子ID
     * @returns 是否成功移除
     */
    removeParticle(id) {
        const index = this.particles.findIndex(p => p.id === id);
        if (index !== -1) {
            this.particles.splice(index, 1);
            return true;
        }
        return false;
    }
    /**
     * 移除所有 inactive 粒子
     */
    cleanupInactiveParticles() {
        this.particles = this.particles.filter(p => p.properties.status === 'active');
    }
    /**
     * 获取粒子数量
     *
     * @param activeOnly - 是否只计数活跃粒子
     */
    getParticleCount(activeOnly = false) {
        if (activeOnly) {
            return this.particles.filter(p => p.properties.status === 'active').length;
        }
        return this.particles.length;
    }
    /**
     * 获取所有粒子
     */
    getParticles() {
        return this.particles;
    }
    /**
     * 根据ID获取粒子
     *
     * @param id - 粒子ID
     * @returns 粒子实例或 undefined
     */
    getParticleById(id) {
        return this.particles.find(p => p.id === id);
    }
    /**
     * 更新模拟（调用此方法进行单帧更新）
     *
     * @param deltaTime - 时间步长（可选，不提供则使用配置的 deltaTime）
     */
    update(deltaTime) {
        if (this.state !== SimulationState.RUNNING)
            return;
        // 使用配置的时间步长或传入值
        const dt = deltaTime ?? this.config.deltaTime;
        const clampedDt = Math.min(dt, this.config.maxDelta || 0.1);
        // 累计时间
        this.accumulatedTime += clampedDt * (this.config.speedMultiplier || 1);
        // 多次小步更新以提高稳定性
        while (this.accumulatedTime >= this.config.deltaTime) {
            this.step();
            this.accumulatedTime -= this.config.deltaTime;
        }
        this.frameCount++;
    }
    /**
     * 执行单步物理计算
     */
    step() {
        // 清空所有粒子的受力（每帧开始时）
        for (const particle of this.particles) {
            if (particle.properties.status === 'active') {
                particle.applyForce({ x: 0, y: 0, z: 0 });
            }
        }
        // 应用所有力
        this.forceField.applyToAll(this.particles);
        // 更新每个粒子的状态
        for (const particle of this.particles) {
            if (particle.properties.status === 'active') {
                particle.update(this.config.deltaTime, this.config.globalDamping);
                // 边界约束
                if (this.config.enableBounds && this.config.bounds) {
                    particle.constrainToBounds(this.config.bounds);
                }
            }
        }
        // 清理 inactive 粒子（每隔一定帧数）
        if (this.frameCount % 60 === 0) {
            this.cleanupInactiveParticles();
        }
    }
    /**
     * 获取模拟统计信息
     */
    getStats() {
        const activeCount = this.particles.filter(p => p.properties.status === 'active').length;
        // 计算平均速度和力
        let totalVelocity = 0;
        let totalForce = 0;
        for (const p of this.particles) {
            const v = Math.sqrt(p.properties.velocity.x ** 2 +
                p.properties.velocity.y ** 2 +
                p.properties.velocity.z ** 2);
            const f = Math.sqrt(p.properties.force.x ** 2 +
                p.properties.force.y ** 2 +
                p.properties.force.z ** 2);
            totalVelocity += v;
            totalForce += f;
        }
        const avgVelocity = this.particles.length > 0 ? totalVelocity / this.particles.length : 0;
        const avgForce = this.particles.length > 0 ? totalForce / this.particles.length : 0;
        // 计算 FPS
        const now = performance.now();
        const frameTime = now - this.lastTime;
        const fps = frameTime > 0 ? Math.round(1000 / frameTime) : 60;
        return {
            particleCount: this.particles.length,
            activeParticleCount: activeCount,
            avgVelocity,
            avgForce,
            frameTime: frameTime / 1000,
            fps,
        };
    }
    /**
     * 设置力场
     *
     * @param forceField - 新的力场
     */
    setForceField(forceField) {
        this.forceField = forceField;
    }
    /**
     * 添加自定义力到力场
     *
     * @param force - 力实例
     */
    addForce(force) {
        this.forceField.addForce(force);
    }
    /**
     * 添加全局力（如重力）
     *
     * @param force - 力实例
     */
    addGlobalForce(force) {
        this.forceField.addGlobalForce(force);
    }
    /**
     * 更新模拟速度
     *
     * @param multiplier - 速度倍率
     */
    setSpeedMultiplier(multiplier) {
        this.config.speedMultiplier = multiplier;
    }
    /**
     * 获取当前帧数
     */
    getFrameCount() {
        return this.frameCount;
    }
}
/**
 * 创建新的模拟实例的工厂函数
 *
 * @param config - 配置参数
 * @returns Simulation 实例
 */
export function createSimulation(config = {}) {
    return new Simulation(config);
}
//# sourceMappingURL=simulation.js.map