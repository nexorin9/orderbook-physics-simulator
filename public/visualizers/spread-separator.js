// 买卖分区分隔器 - 可视化分隔买盘和卖盘
// Bid-Ask Spread Separator - Visually separate bid and ask sides
import * as THREE from 'three';
/**
 * 默认分隔器配置
 */
export const DEFAULT_SPREAD_SEPARATOR_CONFIG = {
    color: 0xffff00,
    opacity: 0.15,
    showSpreadValue: true,
};
/**
 * 分隔器类 - 创建买卖分区的视觉分隔
 */
export class SpreadSeparator {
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
        // 分隔屏障网格
        Object.defineProperty(this, "barrierMesh", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        // 当前价差数据
        Object.defineProperty(this, "currentBidPrice", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "currentAskPrice", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "currentSpread", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        this.scene = scene;
        this.config = { ...DEFAULT_SPREAD_SEPARATOR_CONFIG, ...config };
        // 初始化分隔屏障
        this.initBarrier();
    }
    /**
     * 初始化分隔屏障
     */
    initBarrier() {
        // 创建半透明平面作为买卖分区分隔
        const geometry = new THREE.PlaneGeometry(30, 1); // 宽度足够覆盖买盘和卖盘区域
        const material = new THREE.MeshBasicMaterial({
            color: this.config.color,
            transparent: true,
            opacity: this.config.opacity,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
        });
        this.barrierMesh = new THREE.Mesh(geometry, material);
        this.scene.add(this.barrierMesh);
    }
    /**
     * 更新分隔器位置和大小
     *
     * @param bidPrice - 最佳买单价格
     * @param askPrice - 最佳卖单价格
     */
    update(bidPrice, askPrice) {
        this.currentBidPrice = bidPrice;
        this.currentAskPrice = askPrice;
        // 计算价差
        const spread = askPrice - bidPrice;
        this.currentSpread = spread;
        if (!this.barrierMesh)
            return;
        // 设置屏障位置（在买卖价格之间）
        const midPrice = (bidPrice + askPrice) / 2;
        this.barrierMesh.position.set(0, midPrice, 0);
        // 根据价差调整屏障高度
        const barrierHeight = Math.max(spread * 1.5, 2); // 最小高度为 2
        this.barrierMesh.scale.set(30, barrierHeight, 1);
    }
    /**
     * 设置颜色主题
     *
     * @param color - 颜色值（十六进制或 CSS 字符串）
     */
    setColor(color) {
        if (!this.barrierMesh)
            return;
        this.config.color = typeof color === 'string' ? parseInt(color.replace('#', '0x'), 16) : color;
        const material = this.barrierMesh.material;
        material.color.set(this.config.color);
    }
    /**
     * 设置透明度
     *
     * @param opacity - 透明度值 (0-1)
     */
    setOpacity(opacity) {
        if (!this.barrierMesh)
            return;
        this.config.opacity = Math.max(0, Math.min(1, opacity));
        const material = this.barrierMesh.material;
        material.opacity = this.config.opacity;
    }
    /**
     * 获取当前价差数据
     */
    getSpreadData() {
        return {
            bid: this.currentBidPrice,
            ask: this.currentAskPrice,
            spread: this.currentSpread,
        };
    }
    /**
     * 销毁分隔器
     */
    destroy() {
        if (this.barrierMesh) {
            this.scene.remove(this.barrierMesh);
            this.barrierMesh.geometry.dispose();
            const material = this.barrierMesh.material;
            if (Array.isArray(material)) {
                material.forEach(m => m.dispose());
            }
            else {
                material.dispose();
            }
            this.barrierMesh = null;
        }
    }
}
/**
 * 创建分隔器的工厂函数
 *
 * @param scene - Three.js 场景
 * @param config - 配置参数
 * @returns SpreadSeparator 实例
 */
export function createSpreadSeparator(scene, config = {}) {
    return new SpreadSeparator(scene, config);
}
//# sourceMappingURL=spread-separator.js.map