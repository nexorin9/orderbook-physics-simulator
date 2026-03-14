// 用户界面控制器 - 实现交互功能
// UI Controls Controller - Implements interactive physics controls
import { SimulationState } from '../physics/simulation';
/**
 * 默认控制配置
 */
export const DEFAULT_CONTROLS_CONFIG = {
    initialSpeed: 1,
    minParticleSize: 0.5,
    maxParticleSize: 2,
    minForce: 0.1,
    maxForce: 2,
};
/**
 * UI 控制器类
 */
export class UIControls {
    constructor(config = {}) {
        Object.defineProperty(this, "simulation", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: null
        });
        Object.defineProperty(this, "converter", {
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
        Object.defineProperty(this, "controlsState", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        // DOM 元素引用
        Object.defineProperty(this, "playPauseBtn", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "resetBtn", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "speedSlider", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "particleSizeSlider", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "forceSlider", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "statusLabel", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.config = { ...DEFAULT_CONTROLS_CONFIG, ...config };
        this.controlsState = {
            isPlaying: false,
            speedMultiplier: config.initialSpeed ?? DEFAULT_CONTROLS_CONFIG.initialSpeed,
            particleScale: 1,
            forceStrength: 1,
        };
    }
    /**
     * 绑定模拟器和转换器
     *
     * @param simulation - 物理模拟实例
     * @param converter - 订单簿转换器
     */
    bindSimulation(simulation, converter) {
        this.simulation = simulation;
        this.converter = converter;
    }
    /**
     * 初始化 DOM 元素引用
     *
     * @param container - 包含所有控制元素的容器
     */
    initDOM(container) {
        // 播放/暂停按钮
        const playPause = container.querySelector('#play-pause');
        if (playPause instanceof HTMLButtonElement) {
            this.playPauseBtn = playPause;
            this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        }
        // 重置按钮
        const resetBtn = container.querySelector('#reset-simulation');
        if (resetBtn instanceof HTMLButtonElement) {
            this.resetBtn = resetBtn;
            this.resetBtn.addEventListener('click', () => this.resetSimulation());
        }
        // 速度滑块
        const speedSlider = container.querySelector('#speed-slider');
        if (speedSlider) {
            this.speedSlider = speedSlider;
            this.speedSlider.addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                this.setSpeed(value);
            });
        }
        // 粒子大小滑块
        const particleSizeSlider = container.querySelector('#particle-size-slider');
        if (particleSizeSlider) {
            this.particleSizeSlider = particleSizeSlider;
            this.particleSizeSlider.addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                this.setParticleScale(value);
            });
        }
        // 力强度滑块
        const forceSlider = container.querySelector('#force-slider');
        if (forceSlider) {
            this.forceSlider = forceSlider;
            this.forceSlider.addEventListener('input', (e) => {
                const value = parseFloat(e.target.value);
                this.setForceStrength(value);
            });
        }
        // 状态标签
        const statusLabel = container.querySelector('#status-label');
        if (statusLabel instanceof HTMLElement) {
            this.statusLabel = statusLabel;
        }
    }
    /**
     * 初始化 Three.js OrbitControls
     *
     * @param orbitControls - OrbitControls 实例
     */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initOrbitControls(orbitControls) {
        // 可以添加 OrbitControls 的 UI 控制开关
        if (orbitControls && typeof orbitControls.enabled === 'boolean') {
            const container = document.querySelector('#controls-container');
            if (container instanceof HTMLElement) {
                this.initDOM(container);
            }
        }
    }
    /**
     * 切换播放/暂停状态
     */
    togglePlayPause() {
        if (!this.simulation)
            return;
        const currentState = this.simulation.getState();
        if (currentState === SimulationState.RUNNING) {
            this.simulation.pause();
            this.controlsState.isPlaying = false;
            this.updateStatus('Paused');
        }
        else if (currentState === SimulationState.PAUSED || currentState === SimulationState.IDLE) {
            this.simulation.resume();
            this.controlsState.isPlaying = true;
            this.updateStatus('Playing');
        }
    }
    /**
     * 重置模拟
     */
    resetSimulation() {
        if (!this.simulation)
            return;
        this.simulation.reset();
        this.updateStatus('Reset');
    }
    /**
     * 设置模拟速度
     *
     * @param value - 速度值 (0.1 - 5)
     */
    setSpeed(value) {
        const clamped = Math.max(0.1, Math.min(5, value));
        this.controlsState.speedMultiplier = clamped;
        if (this.simulation) {
            this.simulation.setSpeedMultiplier(clamped);
        }
        this.updateStatus(`Speed: ${clamped.toFixed(1)}x`);
    }
    /**
     * 设置粒子大小倍率
     *
     * @param value - 粒子大小倍率 (0.5 - 2)
     */
    setParticleScale(value) {
        const clamped = Math.max(this.config.minParticleSize, Math.min(this.config.maxParticleSize, value));
        this.controlsState.particleScale = clamped;
        this.updateStatus(`Size: ${clamped.toFixed(1)}x`);
    }
    /**
     * 设置力强度倍率
     *
     * @param value - 力强度倍率 (0.1 - 2)
     */
    setForceStrength(value) {
        const clamped = Math.max(this.config.minForce, Math.min(this.config.maxForce, value));
        this.controlsState.forceStrength = clamped;
        this.updateStatus(`Force: ${clamped.toFixed(1)}x`);
    }
    /**
     * 更新状态标签
     *
     * @param message - 状态消息
     */
    updateStatus(message) {
        if (this.statusLabel) {
            this.statusLabel.textContent = message;
        }
    }
    /**
     * 加载订单簿数据到模拟器
     *
     * @param converted - 转换后的订单簿数据
     */
    loadOrderBook(converted) {
        if (!this.simulation || !this.converter)
            return;
        // 先清空现有粒子
        this.simulation.reset();
        // 添加新粒子到模拟器
        const particles = this.converter.applyToSimulation(converted, this.simulation);
        this.updateStatus(`Loaded: ${particles.length} particles`);
    }
    /**
     * 获取当前控制状态
     */
    getState() {
        return this.controlsState;
    }
    /**
     * 手动设置播放状态（用于外部控制）
     *
     * @param isPlaying - 是否正在播放
     */
    setPlaying(isPlaying) {
        if (!this.simulation)
            return;
        this.controlsState.isPlaying = isPlaying;
        if (isPlaying) {
            this.simulation.resume();
            this.updateStatus('Playing');
        }
        else {
            this.simulation.pause();
            this.updateStatus('Paused');
        }
    }
    /**
     * 获取当前模拟状态
     */
    getSimulationState() {
        return this.simulation?.getState() ?? SimulationState.IDLE;
    }
    /**
     * 销毁控制器，清理事件监听器
     */
    destroy() {
        if (this.playPauseBtn) {
            this.playPauseBtn.removeEventListener('click', () => this.togglePlayPause());
        }
        if (this.resetBtn) {
            this.resetBtn.removeEventListener('click', () => this.resetSimulation());
        }
        if (this.speedSlider) {
            this.speedSlider.removeEventListener('input', () => { });
        }
        if (this.particleSizeSlider) {
            this.particleSizeSlider.removeEventListener('input', () => { });
        }
        if (this.forceSlider) {
            this.forceSlider.removeEventListener('input', () => { });
        }
    }
}
/**
 * 创建 UI 控制器的工厂函数
 *
 * @param config - 配置参数
 * @returns UIControls 实例
 */
export function createUIControls(config = {}) {
    return new UIControls(config);
}
//# sourceMappingURL=controls.js.map