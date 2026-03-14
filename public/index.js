// Orderbook Physics Simulator - Main Entry Point
// 主入口文件：整合所有模块
import { createSimulation } from './physics/simulation';
import { createOrderBookConverter } from './physics/orderbook-converter';
import { UIControls, createUIControls } from './ui/controls';
// 渲染器模块
import { createSceneManager, SceneManager } from './renderer/scene';
import { createLightingSystem, LightingSystem } from './renderer/lighting';
import { createParticleRenderer, ParticleRenderer } from './renderer/particle-renderer';
import { createResponsiveWindowManager, ResponsiveWindowManager } from './renderer/resize-observer';
// 可视化指示器模块
import { createPriceLabelManager, PriceLabelManager, } from './visualizers/price-labels';
import { createSpreadSeparator, SpreadSeparator, } from './visualizers/spread-separator';
// Import only the type (AnomalyType is exported as enum from anomaly-detector)
import { AnomalyDetector } from './visualizers/anomaly-detector';
import { createTimeIndicator, TimeIndicator, } from './visualizers/time-indicator';
// 配置管理器
import { createConfigManager } from './config/app-config';
// UI 界面模块
import { createUIInterface } from './ui/interface';
// Sample data 模块（用于 Demo 模式）
import { getSampleData } from './data/sample-data';
// 导出配置相关类型和常量
export { ConfigManager, createConfigManager, } from './config/app-config';
// 导出 UI 界面模块
export { UIInterface, createUIInterface, DEFAULT_INTERFACE_CONFIG, } from './ui/interface';
/**
 * 应用主类
 */
class App {
    constructor(config) {
        Object.defineProperty(this, "simulation", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "converter", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "controls", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "uiInterface", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        // 渲染器组件
        Object.defineProperty(this, "sceneManager", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "lightingSystem", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "particleRenderer", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "responsiveManager", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "configManager", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "isInitialized", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: false
        });
        Object.defineProperty(this, "animationFrameId", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        this.configManager = createConfigManager(config);
        // 初始化核心模块
        const physicsConfig = this.configManager.getPhysicsConfig();
        this.simulation = createSimulation({
            maxParticles: physicsConfig.maxParticles,
            initialParticles: physicsConfig.maxParticles / 4,
            speedMultiplier: 1,
            deltaTime: physicsConfig.timeStep,
            globalDamping: physicsConfig.damping,
            enableBounds: true,
            bounds: { minX: -100, maxX: 100, minY: -50, maxY: 50, minZ: -100, maxZ: 100 },
        });
        this.converter = createOrderBookConverter();
    }
    /**
     * 初始化应用
     *
     * @param container - DOM 容器元素
     */
    init(container) {
        if (this.isInitialized)
            return;
        // 获取配置值（在 init 中获取一次，供所有方法使用）
        const config = this.configManager?.getConfig();
        // 创建渲染器组件
        this.initRenderer(container, config);
        const speedMultiplier = 1; // 默认速度
        // 创建 UI 控制器并绑定到模拟器
        this.controls = createUIControls({
            initialSpeed: speedMultiplier,
        });
        this.controls.bindSimulation(this.simulation, this.converter);
        // 初始化 UI 界面
        this.uiInterface = createUIInterface();
        this.uiInterface.init(container);
        // 设置 Demo 模式回调，自动加载示例数据
        this.uiInterface.setDemoModeCallback((symbol) => {
            this.loadSampleData(symbol);
        });
        // 尝试初始化 DOM 元素
        const controlsContainer = container.querySelector('#controls-container');
        if (controlsContainer) {
            this.controls.initDOM(controlsContainer);
        }
        this.isInitialized = true;
        // 启动动画循环
        this.startAnimationLoop();
        // 使用配置管理器获取 autoPlay 设置（默认为 true）
        const autoPlay = this.configManager?.isAutoPlay() ?? true;
        if (autoPlay) {
            this.play();
        }
    }
    /**
     * 初始化 Three.js 渲染器
     *
     * @param container - DOM 容器元素
     */
    initRenderer(container, config) {
        const debug = config?.debug ?? false;
        // 创建场景管理器
        this.sceneManager = createSceneManager({
            backgroundColor: debug ? 0x2a2b36 : 0x1a1b26,
            debugMode: debug,
        });
        // 初始化相机和渲染器
        this.sceneManager.initCamera(container);
        this.sceneManager.initRenderer(container);
        // 创建灯光系统
        if (this.sceneManager) {
            this.lightingSystem = createLightingSystem(this.sceneManager.getScene(), {
                ambientIntensity: 0.4,
                pointLightCount: 2,
                pointLightIntensity: 0.8,
                pointLightDistance: 50,
            });
        }
        // 创建粒子渲染器
        if (this.sceneManager) {
            this.particleRenderer = createParticleRenderer(this.sceneManager.getScene(), {
                maxParticles: config?.maxParticles ?? 500,
                baseColor: '#4a90d9',
                useTexture: false,
            });
            this.particleRenderer.bindSimulation(this.simulation);
        }
        // 创建响应式窗口管理器
        this.responsiveManager = createResponsiveWindowManager();
        this.responsiveManager.init(container);
        // 注册渲染回调
        if (this.responsiveManager && this.sceneManager) {
            this.responsiveManager.registerRenderCallback(() => {
                const dimensions = this.responsiveManager.getDimensions();
                const camera = this.sceneManager.getCamera();
                camera.aspect = dimensions.width / dimensions.height;
                camera.updateProjectionMatrix();
                const renderer = this.sceneManager.getRenderer();
                renderer.setSize(dimensions.width, dimensions.height);
                renderer.setPixelRatio(dimensions.pixelRatio);
                // 重新渲染
                if (this.sceneManager) {
                    this.sceneManager.render();
                }
            });
        }
    }
    /**
     * 启动动画循环
     */
    startAnimationLoop() {
        const animate = () => {
            // 更新粒子渲染器
            if (this.particleRenderer) {
                this.particleRenderer.update();
            }
            // 渲染场景
            if (this.sceneManager) {
                this.sceneManager.render();
            }
            // 继续动画循环
            this.animationFrameId = requestAnimationFrame(animate);
        };
        animate();
    }
    /**
     * 播放模拟
     */
    play() {
        if (this.simulation.getState() !== 'running') {
            this.simulation.resume();
        }
    }
    /**
     * 暂停模拟
     */
    pause() {
        if (this.simulation.getState() === 'running') {
            this.simulation.pause();
        }
    }
    /**
     * 切换播放/暂停状态
     */
    togglePlay() {
        const state = this.simulation.getState();
        if (state === 'running') {
            this.pause();
        }
        else {
            this.play();
        }
    }
    /**
     * 重置模拟
     */
    reset() {
        this.simulation.reset();
    }
    /**
     * 设置速度倍率
     *
     * @param value - 速度值 (0.1 - 5)
     */
    setSpeed(value) {
        const clamped = Math.max(0.1, Math.min(5, value));
        this.simulation.setSpeedMultiplier(clamped);
        if (this.controls) {
            this.controls.setSpeed(clamped);
        }
    }
    /**
     * 设置粒子大小倍率
     *
     * @param value - 粒子大小倍率 (0.5 - 2)
     */
    setParticleScale(value) {
        const clamped = Math.max(0.5, Math.min(2, value));
        if (this.particleRenderer) {
            this.particleRenderer.setParticleScale(clamped);
        }
        if (this.controls) {
            this.controls.setParticleScale(clamped);
        }
    }
    /**
     * 设置力强度倍率
     *
     * @param value - 力强度倍率 (0.1 - 2)
     */
    setForceStrength(value) {
        const clamped = Math.max(0.1, Math.min(2, value));
        if (this.controls) {
            this.controls.setForceStrength(clamped);
        }
    }
    /**
     * 加载订单簿数据
     *
     * @param converted - 转换后的订单簿数据
     */
    loadOrderBook(converted) {
        if (this.controls) {
            this.controls.loadOrderBook(converted);
        }
        if (this.uiInterface) {
            this.uiInterface.loadOrderBook(converted);
        }
    }
    /**
     * 加载示例数据（用于 Demo 模式）
     *
     * @param symbol - 股票代码
     */
    loadSampleData(symbol) {
        const sampleData = getSampleData(symbol);
        if (!sampleData)
            return;
        const convertedData = this.converter.convertToParticles(sampleData);
        if (convertedData) {
            this.controls?.loadOrderBook(convertedData);
        }
    }
    /**
     * 获取当前状态
     */
    getState() {
        const stats = this.simulation.getStats();
        return {
            isPlaying: this.simulation.getState() === 'running',
            stats,
        };
    }
    /**
     * 更新模拟（调用此方法进行单帧更新）
     */
    update() {
        this.simulation.update();
    }
    /**
     * 销毁应用
     */
    destroy() {
        // 停止动画循环
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
        // 销毁组件
        if (this.uiInterface) {
            this.uiInterface.destroy();
        }
        if (this.controls) {
            this.controls.destroy();
        }
        if (this.particleRenderer) {
            this.particleRenderer.destroy();
        }
        if (this.lightingSystem) {
            this.lightingSystem.destroy();
        }
        if (this.responsiveManager) {
            this.responsiveManager.destroy();
        }
        this.simulation.stop();
        this.isInitialized = false;
    }
}
/**
 * 创建新的应用实例
 *
 * @param config - 配置参数
 * @returns App 实例
 */
export function createApp(config) {
    return new App(config);
}
export { OrderBookConverter } from './physics/orderbook-converter';
export { UIControls, createUIControls };
// 导出渲染器模块
export { SceneManager, createSceneManager, LightingSystem, createLightingSystem, ParticleRenderer, createParticleRenderer, ResponsiveWindowManager, createResponsiveWindowManager, };
// 导出可视化指示器模块
export { PriceLabelManager, createPriceLabelManager, SpreadSeparator, createSpreadSeparator, AnomalyDetector, createTimeIndicator, TimeIndicator, };
//# sourceMappingURL=index.js.map