// 粒子渲染器 - 使用 InstancedMesh 渲染大量粒子
// Particle Renderer - Render particles using InstancedMesh
import * as THREE from 'three';
/**
 * 默认渲染器配置
 */
export const DEFAULT_PARTICLE_RENDERER_CONFIG = {
    maxParticles: 1000,
    geometry: null,
    baseColor: '#4a90d9',
    useTexture: false,
};
/**
 * 粒子渲染器类
 */
export class ParticleRenderer {
    constructor(scene, config = {}) {
        Object.defineProperty(this, "scene", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "simulation", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "config", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        // InstancedMesh 属性
        Object.defineProperty(this, "instancedMesh", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "dummy", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        }); // 用于计算矩阵
        // 粒子数据缓冲（用于性能优化）
        Object.defineProperty(this, "colorBuffer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        // 性能监控
        Object.defineProperty(this, "frameCount", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "lastFrameTime", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "avgFps", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        this.scene = scene;
        this.config = { ...DEFAULT_PARTICLE_RENDERER_CONFIG, ...config };
        this.dummy = new THREE.Object3D();
        // 创建 InstancedMesh（需要先创建几何体和材质）
        this.initInstancedMesh();
    }
    /**
     * 初始化 InstancedMesh
     */
    initInstancedMesh() {
        const { maxParticles, baseColor, useTexture } = this.config;
        // 创建球体几何体
        const geometry = new THREE.SphereGeometry(1, 16, 16);
        // 缩小几何体以适应粒子系统
        geometry.scale(0.5, 0.5, 0.5);
        // 创建材质（使用基础颜色或纹理）
        let material;
        if (useTexture) {
            // TODO: 实现纹理支持
            material = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                roughness: 0.4,
                metalness: 0.6,
            });
        }
        else {
            material = new THREE.MeshStandardMaterial({
                color: baseColor,
                roughness: 0.3,
                metalness: 0.5,
            });
        }
        // 创建 InstancedMesh
        this.instancedMesh = new THREE.InstancedMesh(geometry, material, maxParticles);
        this.instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        // 设置每个实例的颜色属性
        const colorAttribute = new THREE.InstancedBufferAttribute(new Float32Array(maxParticles * 3), 3);
        this.instancedMesh.instanceColor = colorAttribute;
        this.colorBuffer = new Array(maxParticles).fill(new THREE.Color(baseColor));
        // 添加到场景
        this.scene.add(this.instancedMesh);
    }
    /**
     * 绑定模拟器
     *
     * @param simulation - 物理模拟实例
     */
    bindSimulation(simulation) {
        this.simulation = simulation;
    }
    /**
     * 更新渲染（调用此方法每帧）
     *
     * @returns 是否成功更新
     */
    update() {
        if (!this.instancedMesh || !this.simulation)
            return false;
        const particles = this.simulation.getParticles();
        const particleCount = particles.length;
        const maxParticles = this.config.maxParticles;
        // 如果粒子数量超过最大限制，截断
        const effectiveCount = Math.min(particleCount, maxParticles);
        if (effectiveCount === 0) {
            this.instancedMesh.count = 0;
            return true;
        }
        // 更新 InstancedMesh 数据
        let index = 0;
        for (const particle of particles) {
            if (index >= maxParticles)
                break;
            const { position, radius, color } = particle.properties;
            // 计算变换矩阵
            this.dummy.position.set(position.x, position.y, position.z);
            this.dummy.scale.set(radius, radius, radius);
            // 旋转粒子以始终面向相机（可选）
            // 这里使用简单的缩放，不进行旋转
            const matrix = this.dummy.matrix.clone();
            this.instancedMesh.setMatrixAt(index, matrix);
            // 设置颜色
            this.colorBuffer[index] = new THREE.Color(color[0], color[1], color[2]);
            this.instancedMesh.setColorAt(index, this.colorBuffer[index]);
            index++;
        }
        // 更新实际渲染的粒子数量
        this.instancedMesh.count = effectiveCount;
        // 标记为需要更新
        this.instancedMesh.instanceMatrix.needsUpdate = true;
        if (this.instancedMesh.instanceColor) {
            this.instancedMesh.instanceColor.needsUpdate = true;
        }
        // 性能监控
        this.frameCount++;
        const now = performance.now();
        const frameTime = now - this.lastFrameTime;
        if (frameTime > 0) {
            const fps = Math.round(1000 / frameTime);
            this.avgFps = this.avgFps * 0.9 + fps * 0.1;
        }
        this.lastFrameTime = now;
        return true;
    }
    /**
     * 设置粒子大小倍率
     *
     * @param scale - 粒子大小倍率
     */
    setParticleScale(scale) {
        if (!this.instancedMesh)
            return;
        // 重新计算所有粒子的缩放（简化实现：通过修改几何体或重新设置矩阵）
        // 更高效的方式是单独存储缩放值并在 update 中应用
        const particles = this.simulation?.getParticles() || [];
        const maxParticles = this.config.maxParticles;
        let index = 0;
        for (const particle of particles) {
            if (index >= maxParticles)
                break;
            const { position, radius } = particle.properties;
            const scaledRadius = radius * scale;
            this.dummy.position.set(position.x, position.y, position.z);
            this.dummy.scale.set(scaledRadius, scaledRadius, scaledRadius);
            const matrix = this.dummy.matrix.clone();
            this.instancedMesh.setMatrixAt(index, matrix);
            index++;
        }
        this.instancedMesh.instanceMatrix.needsUpdate = true;
    }
    /**
     * 设置颜色主题
     *
     * @param color - 颜色字符串或十六进制值
     */
    setColorTheme(color) {
        if (!this.instancedMesh)
            return;
        const threeColor = new THREE.Color(color);
        this.config.baseColor = typeof color === 'string' ? color : threeColor.getHexString();
        // 更新所有粒子颜色
        for (let i = 0; i < this.colorBuffer.length; i++) {
            // 如果粒子有自定义颜色（非默认），保持其颜色
            if (this.colorBuffer[i].getHex() !== new THREE.Color(this.config.baseColor).getHex()) {
                continue;
            }
            this.colorBuffer[i] = threeColor.clone();
        }
        if (this.instancedMesh.instanceColor) {
            for (let i = 0; i < this.colorBuffer.length; i++) {
                this.instancedMesh.setColorAt(i, this.colorBuffer[i]);
            }
            this.instancedMesh.instanceColor.needsUpdate = true;
        }
    }
    /**
     * 清空所有粒子
     */
    clear() {
        if (!this.instancedMesh)
            return;
        this.instancedMesh.count = 0;
        this.instancedMesh.instanceMatrix.needsUpdate = true;
    }
    /**
     * 获取当前 FPS
     */
    getFPS() {
        return Math.round(this.avgFps);
    }
    /**
     * 获取统计信息
     */
    getStats() {
        const particleCount = this.simulation?.getParticleCount() || 0;
        return {
            fps: this.getFPS(),
            particleCount,
        };
    }
    /**
     * 销毁渲染器
     */
    destroy() {
        // 移除 InstancedMesh
        if (this.instancedMesh) {
            this.scene.remove(this.instancedMesh);
            this.instancedMesh.geometry.dispose();
            if (Array.isArray(this.instancedMesh.material)) {
                this.instancedMesh.material.forEach(m => m.dispose());
            }
            else {
                this.instancedMesh.material.dispose();
            }
        }
    }
}
/**
 * 创建粒子渲染器的工厂函数
 *
 * @param scene - Three.js 场景
 * @param config - 配置参数
 * @returns ParticleRenderer 实例
 */
export function createParticleRenderer(scene, config = {}) {
    return new ParticleRenderer(scene, config);
}
//# sourceMappingURL=particle-renderer.js.map