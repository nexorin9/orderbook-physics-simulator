// Three.js 灯光系统 - 配置场景中的光源
// Three.js Lighting System - Configure lights in the scene
import * as THREE from 'three';
/**
 * 默认灯光配置
 */
export const DEFAULT_LIGHTING_CONFIG = {
    ambientIntensity: 0.4,
    pointLightCount: 2,
    pointLightIntensity: 0.8,
    pointLightDistance: 50,
};
/**
 * 灯光系统类
 */
export class LightingSystem {
    constructor(scene, config = {}) {
        Object.defineProperty(this, "scene", {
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
        // 光源引用（用于更新）
        Object.defineProperty(this, "ambientLight", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "pointLights", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        Object.defineProperty(this, "helperMeshes", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: []
        });
        this.scene = scene;
        this.config = { ...DEFAULT_LIGHTING_CONFIG, ...config };
        this.init();
    }
    /**
     * 初始化灯光系统
     */
    init() {
        // 创建环境光（提供基础照明）
        this.ambientLight = new THREE.AmbientLight(0xffffff, this.config.ambientIntensity || DEFAULT_LIGHTING_CONFIG.ambientIntensity);
        this.scene.add(this.ambientLight);
        // 创建点光源
        this.createPointLights();
    }
    /**
     * 创建点光源
     */
    createPointLights() {
        const { pointLightCount, pointLightIntensity, pointLightDistance } = this.config;
        const dist = (pointLightDistance ?? DEFAULT_LIGHTING_CONFIG.pointLightDistance);
        const intensity = (pointLightIntensity ?? DEFAULT_LIGHTING_CONFIG.pointLightIntensity);
        for (let i = 0; i < pointLightCount; i++) {
            // 计算光源位置（围绕原点分布）
            const angle = (i / pointLightCount) * Math.PI * 2;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;
            const y = (intensity * 10); // 高度随强度变化
            // 创建点光源
            const light = new THREE.PointLight(0xffffff, intensity, dist * 2.5, // 衰减距离
            0 // 衰减（默认不衰减）
            );
            // 设置位置
            light.position.set(x, y, z);
            // 添加到场景
            this.scene.add(light);
            this.pointLights.push(light);
            // 创建辅助球体（用于可视化光源位置，调试模式使用）
            if (this.config.ambientIntensity && this.config.ambientIntensity > 0) {
                const geometry = new THREE.SphereGeometry(1, 8, 8);
                const material = new THREE.MeshBasicMaterial({ color: light.color });
                const sphere = new THREE.Mesh(geometry, material);
                sphere.position.copy(light.position);
                this.scene.add(sphere);
                this.helperMeshes.push(sphere);
            }
        }
    }
    /**
     * 更新所有点光源位置（例如在旋转场景时）
     */
    updatePointLights() {
        const { pointLightCount, pointLightDistance } = this.config;
        const distance = (pointLightDistance ?? DEFAULT_LIGHTING_CONFIG.pointLightDistance);
        const intensity = (this.config.pointLightIntensity ?? DEFAULT_LIGHTING_CONFIG.pointLightIntensity);
        for (let i = 0; i < pointLightCount; i++) {
            const angle = (i / pointLightCount) * Math.PI * 2;
            const x = Math.cos(angle) * distance;
            const z = Math.sin(angle) * distance;
            const y = intensity * 10;
            if (this.pointLights[i]) {
                this.pointLights[i].position.set(x, y, z);
            }
        }
    }
    /**
     * 设置环境光强度
     *
     * @param intensity - 环境光强度 (0-1)
     */
    setAmbientIntensity(intensity) {
        if (!this.ambientLight)
            return;
        const clamped = Math.max(0, Math.min(1, intensity));
        this.ambientLight.intensity = clamped;
    }
    /**
     * 设置点光源强度
     *
     * @param intensity - 点光源强度
     */
    setPointLightIntensity(intensity) {
        const clamped = Math.max(0, intensity);
        this.config.pointLightIntensity = clamped;
        for (const light of this.pointLights) {
            light.intensity = clamped;
        }
    }
    /**
     * 切换点光源可见性
     *
     * @param visible - 是否可见
     */
    setPointLightsVisible(visible) {
        for (const light of this.pointLights) {
            light.visible = visible;
        }
        // 同时控制辅助球体的可见性
        if (this.helperMeshes.length > 0) {
            this.helperMeshes.forEach(mesh => {
                mesh.visible = visible;
            });
        }
    }
    /**
     * 获取灯光配置
     */
    getConfig() {
        return { ...this.config };
    }
    /**
     * 销毁灯光系统
     */
    destroy() {
        // 移除所有光源
        if (this.ambientLight) {
            this.scene.remove(this.ambientLight);
        }
        for (const light of this.pointLights) {
            this.scene.remove(light);
        }
        for (const mesh of this.helperMeshes) {
            this.scene.remove(mesh);
        }
    }
}
/**
 * 创建灯光系统的工厂函数
 *
 * @param scene - Three.js 场景
 * @param config - 配置参数
 * @returns LightingSystem 实例
 */
export function createLightingSystem(scene, config = {}) {
    return new LightingSystem(scene, config);
}
//# sourceMappingURL=lighting.js.map