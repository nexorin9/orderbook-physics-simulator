// 测试可视化指示器模块
// Test visualizer modules
import * as THREE from 'three';
// Note: Type references are intentionally unused (reserved for future features)
import { createPriceLabelManager } from './visualizers/price-labels';
import { createSpreadSeparator } from './visualizers/spread-separator';
import { createTimeIndicator } from './visualizers/time-indicator';
import { createAnomalyDetector } from './visualizers/anomaly-detector';
/**
 * 简单的测试场景
 */
class VisualizerTestScene {
    constructor() {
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
        Object.defineProperty(this, "renderer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        // 测试对象
        Object.defineProperty(this, "priceLabelManager", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "spreadSeparator", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        // Reserved for potential anomaly detection visualization (future feature)
        /* eslint-disable-next-line @typescript-eslint/no-unused-vars */
        // @ts-expect-error - reserved for future features
        Object.defineProperty(this, "_anomalyDetector", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "timeIndicator", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        /**
         * 动画循环
         */
        Object.defineProperty(this, "animate", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: () => {
                requestAnimationFrame(this.animate);
                // 更新可视化指示器
                this.updateVisualizers();
                // 渲染场景
                this.renderer.render(this.scene, this.camera);
                // 渲染标签（如果使用 CSS2DRenderer）
                if (this.priceLabelManager) {
                    this.priceLabelManager.renderLabels();
                }
            }
        });
        this.initRenderer();
        this.initScene();
    }
    /**
     * 初始化渲染器
     */
    initRenderer() {
        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a1b26);
        // 创建相机
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 0, 60);
        this.camera.lookAt(0, 0, 0);
        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        document.body.appendChild(this.renderer.domElement);
    }
    /**
     * 初始化测试场景
     */
    initScene() {
        // 添加辅助网格
        const gridHelper = new THREE.GridHelper(100, 20);
        this.scene.add(gridHelper);
        // 添加坐标轴辅助
        const axesHelper = new THREE.AxesHelper(10);
        this.scene.add(axesHelper);
        // 初始化可视化指示器
        this.priceLabelManager = createPriceLabelManager(this.scene, this.camera);
        if (this.renderer.domElement.parentNode) {
            this.priceLabelManager.setContainer(this.renderer.domElement.parentNode);
        }
        this.spreadSeparator = createSpreadSeparator(this.scene);
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        void (this._anomalyDetector = createAnomalyDetector({
            velocityThreshold: 1.5,
            positionJumpThreshold: 3.0,
        }));
        this.timeIndicator = createTimeIndicator(this.scene, {
            width: 80,
        });
        // 创建测试粒子
        this.createTestParticles();
        // 启动动画循环
        this.animate();
    }
    /**
     * 创建测试粒子
     */
    createTestParticles() {
        const geometry = new THREE.SphereGeometry(1, 16, 16);
        const material = new THREE.MeshStandardMaterial({ color: 0x4a90d9 });
        // 创建买单粒子（蓝色，Y 轴负方向）
        for (let i = 0; i < 5; i++) {
            const particle = new THREE.Mesh(geometry, material);
            particle.position.set(-10, -10 - i * 2, 0);
            this.scene.add(particle);
        }
        // 创建卖单粒子（红色，Y 轴正方向）
        for (let i = 0; i < 5; i++) {
            const particle = new THREE.Mesh(geometry, material.clone());
            particle.material = new THREE.MeshStandardMaterial({ color: 0xe74c3c });
            particle.position.set(10, 10 + i * 2, 0);
            this.scene.add(particle);
        }
        // 创建价差屏障
        if (this.spreadSeparator) {
            this.spreadSeparator.update(-18, 10);
        }
    }
    /**
     * 更新可视化指示器
     */
    updateVisualizers() {
        const time = performance.now() / 5000;
        // 更新价格标签（模拟动态变化）
        if (this.priceLabelManager) {
            const bidPrices = [18, 17.5, 17, 16.5];
            const askPrices = [20, 20.5, 21, 21.5];
            this.priceLabelManager.updatePrices(bidPrices, askPrices);
        }
        // 更新价差屏障
        if (this.spreadSeparator) {
            this.spreadSeparator.update(18, 20);
        }
        // 更新时间指示器
        if (this.timeIndicator) {
            this.timeIndicator.setTime(time % 1);
        }
    }
    /**
     * 销毁测试场景
     */
    destroy() {
        if (this.priceLabelManager) {
            this.priceLabelManager.destroy();
        }
        if (this.spreadSeparator) {
            this.spreadSeparator.destroy();
        }
        if (this.timeIndicator) {
            this.timeIndicator.destroy();
        }
        if (this.renderer.domElement.parentNode) {
            this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
        }
    }
}
/**
 * 运行测试
 */
function runTests() {
    console.log('=== 可视化指示器测试 ===');
    console.log('1. 价格标签管理器测试:');
    console.log('   - 创建 PriceLabelManager 实例');
    console.log('   - 更新 bid/ask 标签');
    console.log('   - 更新价差屏障');
    console.log('\n2. 分隔器测试:');
    console.log('   - 创建 SpreadSeparator 实例');
    console.log('   - 更新买卖分区分隔');
    console.log('\n3. 异常检测器测试:');
    console.log('   - 创建 AnomalyDetector 实例');
    console.log('   - 检测速度突变、位置跳跃等异常');
    console.log('\n4. 时间指示器测试:');
    console.log('   - 创建 TimeIndicator 实例');
    console.log('   - 更新时间显示');
    // 创建测试场景
    const testScene = new VisualizerTestScene();
    // 在控制台输出操作说明
    console.log('\n=== 测试场景已创建 ===');
    console.log('浏览器中应该能看到:');
    console.log('- 蓝色买单粒子（左侧，Y轴负方向）');
    console.log('- 红色卖单粒子（右侧，Y轴正方向）');
    console.log('- 黄色价差屏障');
    console.log('- 左侧的 BID 标签和右侧的 ASK 标签');
    console.log('- 中央的时间指示器线');
    // 返回测试实例供调试使用
    return testScene;
}
// 如果是 Node.js 环境，导出函数；否则直接运行
if (typeof window !== 'undefined') {
    const testInstance = runTests();
    console.log('测试实例已创建，可以在浏览器中查看效果');
    window.testInstance = testInstance; // 暴露给全局以便调试
}
//# sourceMappingURL=test-visualizers.js.map