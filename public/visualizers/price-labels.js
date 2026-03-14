// 价格标签可视化 - 使用 CSS2DRenderer 在 Three.js 场景中显示文本标签
// Price Label Visualization - Display text labels in Three.js scene using CSS2DRenderer
import * as THREE from 'three';
// CSS2DRenderer is not available in the main three package types
// We use type assertion to allow usage of the module
/* eslint-disable @typescript-eslint/no-explicit-any */
const CSS2DRenderer = require('three/examples/jsm/renderers/CSS2DRenderer').CSS2DRenderer || undefined;
const CSS2DObject = require('three/examples/jsm/renderers/CSS2DRenderer').CSS2DObject || undefined;
/**
 * 默认价格标签配置
 */
export const DEFAULT_PRICE_LABEL_CONFIG = {
    fontSize: '14px',
    color: '#ffffff',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    showSpreadLabel: true,
    offset: 5,
};
/**
 * 价格标签管理器类
 */
export class PriceLabelManager {
    /* eslint-enable @typescript-eslint/no-explicit-any */
    constructor(scene, camera, config = {}) {
        Object.defineProperty(this, "scene", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "camera", {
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
        // CSS2DRenderer 实例
        /* eslint-disable @typescript-eslint/no-explicit-any */
        Object.defineProperty(this, "labelRenderer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "container", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        // 标签容器
        Object.defineProperty(this, "bidLabels", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        }); // 买单标签
        Object.defineProperty(this, "askLabels", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: new Map()
        }); // 卖单标签
        // 分区屏障对象
        Object.defineProperty(this, "spreadBarrier", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "spreadLabel", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        this.scene = scene;
        this.camera = camera;
        this.config = { ...DEFAULT_PRICE_LABEL_CONFIG, ...config };
        // 初始化 CSS2DRenderer
        this.initLabelRenderer();
    }
    /**
     * 初始化 CSS2DRenderer
     */
    initLabelRenderer() {
        this.labelRenderer = new CSS2DRenderer();
        if (this.labelRenderer) {
            this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
            this.labelRenderer.domElement.style.position = 'absolute';
            this.labelRenderer.domElement.style.top = '0px';
            this.labelRenderer.domElement.style.pointerEvents = 'none'; // 让点击事件穿透到 Three.js
        }
    }
    /**
     * 设置渲染容器（通常为 main container）
     *
     * @param container - DOM 容器元素
     */
    setContainer(container) {
        this.container = container;
        if (this.labelRenderer) {
            container.appendChild(this.labelRenderer.domElement);
        }
    }
    /**
     * 创建价格标签 DOM 元素
     *
     * @param price - 价格数值
     * @param side - 标签侧（'bid' 或 'ask'）
     * @returns HTMLDivElement
     */
    createPriceLabelElement(price, side) {
        const div = document.createElement('div');
        div.className = `price-label ${side}-label`;
        div.style.fontSize = this.config.fontSize;
        div.style.color = this.config.color;
        div.style.backgroundColor = this.config.backgroundColor;
        div.style.padding = '4px 8px';
        div.style.borderRadius = '4px';
        div.style.margin = '2px 0';
        div.style.fontFamily = 'monospace';
        div.style.textAlign = side === 'bid' ? 'right' : 'left';
        div.style.minWidth = '60px';
        // 格式化价格
        const formattedPrice = price.toFixed(2);
        div.textContent = side === 'bid' ? `BID ${formattedPrice}` : `ASK ${formattedPrice}`;
        return div;
    }
    /**
     * 更新买单标签
     *
     * @param prices - 买单价格数组
     */
    updateBidLabels(prices) {
        // 清理旧标签
        for (const [price, label] of this.bidLabels) {
            if (!prices.includes(price)) {
                this.scene.remove(label);
                this.bidLabels.delete(price);
            }
        }
        // 创建/更新标签
        prices.forEach((price) => {
            let label = this.bidLabels.get(price);
            if (!label) {
                const div = this.createPriceLabelElement(price, 'bid');
                label = new CSS2DObject(div);
                label.position.set(-10 - this.config.offset, price, 0);
                this.scene.add(label);
                this.bidLabels.set(price, label);
            }
            else {
                // 更新位置
                label.position.set(-10 - this.config.offset, price, 0);
            }
        });
    }
    /**
     * 更新卖单标签
     *
     * @param prices - 卖单价格数组
     */
    updateAskLabels(prices) {
        // 清理旧标签
        for (const [price, label] of this.askLabels) {
            if (!prices.includes(price)) {
                this.scene.remove(label);
                this.askLabels.delete(price);
            }
        }
        // 创建/更新标签
        prices.forEach((price) => {
            let label = this.askLabels.get(price);
            if (!label) {
                const div = this.createPriceLabelElement(price, 'ask');
                label = new CSS2DObject(div);
                label.position.set(10 + this.config.offset, price, 0);
                this.scene.add(label);
                this.askLabels.set(price, label);
            }
            else {
                // 更新位置
                label.position.set(10 + this.config.offset, price, 0);
            }
        });
    }
    /**
     * 创建买卖价差屏障（半透明屏障）
     *
     * @param bidPrice - 最佳买单价格
     * @param askPrice - 最佳卖单价格
     */
    updateSpreadBarrier(bidPrice, askPrice) {
        if (!this.config.showSpreadLabel)
            return;
        // 清理旧屏障和标签
        if (this.spreadBarrier) {
            this.scene.remove(this.spreadBarrier);
            this.spreadBarrier = null;
        }
        if (this.spreadLabel) {
            this.scene.remove(this.spreadLabel);
            this.spreadLabel = null;
        }
        // 计算价差
        const spread = askPrice - bidPrice;
        // 创建半透明屏障
        const barrierWidth = 20 + this.config.offset * 2;
        const geometry = new THREE.PlaneGeometry(barrierWidth, spread);
        const material = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.1,
            side: THREE.DoubleSide,
        });
        this.spreadBarrier = new THREE.Mesh(geometry, material);
        this.spreadBarrier.position.set(0, (bidPrice + askPrice) / 2, 0);
        this.scene.add(this.spreadBarrier);
        // 创建价差标签
        if (this.labelRenderer && this.container) {
            const div = document.createElement('div');
            div.className = 'spread-label';
            div.style.fontSize = this.config.fontSize;
            div.style.color = '#ffff00';
            div.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
            div.style.padding = '6px 12px';
            div.style.borderRadius = '6px';
            div.style.fontFamily = 'monospace';
            div.textContent = `SPREAD: ${spread.toFixed(4)}`;
            this.spreadLabel = new CSS2DObject(div);
            this.spreadLabel.position.set(0, (bidPrice + askPrice) / 2, 0);
            this.scene.add(this.spreadLabel);
        }
    }
    /**
     * 更新所有价格标签
     *
     * @param bidPrices - 买单价格数组
     * @param askPrices - 卖单价格数组
     */
    updatePrices(bidPrices, askPrices) {
        this.updateBidLabels(bidPrices);
        this.updateAskLabels(askPrices);
        // 更新价差屏障（如果有数据）
        if (bidPrices.length > 0 && askPrices.length > 0) {
            const bestBid = Math.max(...bidPrices);
            const bestAsk = Math.min(...askPrices);
            this.updateSpreadBarrier(bestBid, bestAsk);
        }
    }
    /**
     * 清空所有价格标签
     */
    clearLabels() {
        // 清理 bid 标签
        for (const label of this.bidLabels.values()) {
            this.scene.remove(label);
        }
        this.bidLabels.clear();
        // 清理 ask 标签
        for (const label of this.askLabels.values()) {
            this.scene.remove(label);
        }
        this.askLabels.clear();
        // 清理价差屏障
        if (this.spreadBarrier) {
            this.scene.remove(this.spreadBarrier);
            this.spreadBarrier = null;
        }
        if (this.spreadLabel) {
            this.scene.remove(this.spreadLabel);
            this.spreadLabel = null;
        }
    }
    /**
     * 渲染标签（需要在 Three.js 主循环中调用）
     */
    renderLabels() {
        if (this.labelRenderer && this.container) {
            // 确保 CSS2DRenderer 大小与容器匹配
            const rect = this.container.getBoundingClientRect();
            this.labelRenderer.setSize(rect.width, rect.height);
            this.labelRenderer.render(this.scene, this.camera);
        }
    }
    /**
     * 销毁价格标签管理器
     */
    destroy() {
        this.clearLabels();
        if (this.labelRenderer && this.container) {
            if (this.labelRenderer.domElement.parentNode) {
                this.labelRenderer.domElement.parentNode.removeChild(this.labelRenderer.domElement);
            }
        }
    }
}
/**
 * 创建价格标签管理器的工厂函数
 *
 * @param scene - Three.js 场景
 * @param camera - 相机实例
 * @param config - 配置参数
 * @returns PriceLabelManager 实例
 */
export function createPriceLabelManager(scene, camera, config = {}) {
    return new PriceLabelManager(scene, camera, config);
}
//# sourceMappingURL=price-labels.js.map