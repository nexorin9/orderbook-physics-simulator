// 用户界面控制器 - 实现交互功能
// UI Controls Controller - Implements interactive physics controls

import { Simulation, SimulationState } from '../physics/simulation';
import { OrderBookConverter, ConvertedOrderBook } from '../physics/orderbook-converter';

/**
 * 模拟控制状态接口
 */
export interface SimulationControls {
  isPlaying: boolean;
  speedMultiplier: number;
  particleScale: number;
  forceStrength: number;
}

/**
 * UI 控制器配置
 */
export interface ControlsConfig {
  /** 初始速度倍率 */
  initialSpeed?: number;
  /** 最小/最大粒子大小 */
  minParticleSize?: number;
  maxParticleSize?: number;
  /** 最小/大力强度 */
  minForce?: number;
  maxForce?: number;
}

/**
 * 默认控制配置
 */
export const DEFAULT_CONTROLS_CONFIG: ControlsConfig = {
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
  private simulation: Simulation | null = null;
  private converter: OrderBookConverter | null = null;

  private config: ControlsConfig;
  private controlsState: SimulationControls;

  // DOM 元素引用
  private playPauseBtn?: HTMLButtonElement;
  private resetBtn?: HTMLButtonElement;
  private speedSlider?: HTMLInputElement;
  private particleSizeSlider?: HTMLInputElement;
  private forceSlider?: HTMLInputElement;
  private statusLabel?: HTMLElement;

  constructor(config: Partial<ControlsConfig> = {}) {
    this.config = { ...DEFAULT_CONTROLS_CONFIG, ...config };
    this.controlsState = {
      isPlaying: false,
      speedMultiplier: config.initialSpeed ?? DEFAULT_CONTROLS_CONFIG.initialSpeed!,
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
  bindSimulation(simulation: Simulation, converter: OrderBookConverter): void {
    this.simulation = simulation;
    this.converter = converter;
  }

  /**
   * 初始化 DOM 元素引用
   *
   * @param container - 包含所有控制元素的容器
   */
  initDOM(container: HTMLElement): void {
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
    const speedSlider = container.querySelector('#speed-slider') as HTMLInputElement | null;
    if (speedSlider) {
      this.speedSlider = speedSlider;
      this.speedSlider.addEventListener('input', (e) => {
        const value = parseFloat((e.target as HTMLInputElement).value);
        this.setSpeed(value);
      });
    }

    // 粒子大小滑块
    const particleSizeSlider = container.querySelector('#particle-size-slider') as HTMLInputElement | null;
    if (particleSizeSlider) {
      this.particleSizeSlider = particleSizeSlider;
      this.particleSizeSlider.addEventListener('input', (e) => {
        const value = parseFloat((e.target as HTMLInputElement).value);
        this.setParticleScale(value);
      });
    }

    // 力强度滑块
    const forceSlider = container.querySelector('#force-slider') as HTMLInputElement | null;
    if (forceSlider) {
      this.forceSlider = forceSlider;
      this.forceSlider.addEventListener('input', (e) => {
        const value = parseFloat((e.target as HTMLInputElement).value);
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
  initOrbitControls(orbitControls: any): void {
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
  togglePlayPause(): void {
    if (!this.simulation) return;

    const currentState = this.simulation.getState();

    if (currentState === SimulationState.RUNNING) {
      this.simulation.pause();
      this.controlsState.isPlaying = false;
      this.updateStatus('Paused');
    } else if (currentState === SimulationState.PAUSED || currentState === SimulationState.IDLE) {
      this.simulation.resume();
      this.controlsState.isPlaying = true;
      this.updateStatus('Playing');
    }
  }

  /**
   * 重置模拟
   */
  resetSimulation(): void {
    if (!this.simulation) return;

    this.simulation.reset();
    this.updateStatus('Reset');
  }

  /**
   * 设置模拟速度
   *
   * @param value - 速度值 (0.1 - 5)
   */
  setSpeed(value: number): void {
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
  setParticleScale(value: number): void {
    const clamped = Math.max(this.config.minParticleSize!, Math.min(this.config.maxParticleSize!, value));
    this.controlsState.particleScale = clamped;
    this.updateStatus(`Size: ${clamped.toFixed(1)}x`);
  }

  /**
   * 设置力强度倍率
   *
   * @param value - 力强度倍率 (0.1 - 2)
   */
  setForceStrength(value: number): void {
    const clamped = Math.max(this.config.minForce!, Math.min(this.config.maxForce!, value));
    this.controlsState.forceStrength = clamped;
    this.updateStatus(`Force: ${clamped.toFixed(1)}x`);
  }

  /**
   * 更新状态标签
   *
   * @param message - 状态消息
   */
  updateStatus(message: string): void {
    if (this.statusLabel) {
      this.statusLabel.textContent = message;
    }
  }

  /**
   * 加载订单簿数据到模拟器
   *
   * @param converted - 转换后的订单簿数据
   */
  loadOrderBook(converted: ConvertedOrderBook): void {
    if (!this.simulation || !this.converter) return;

    // 先清空现有粒子
    this.simulation.reset();

    // 添加新粒子到模拟器
    const particles = this.converter.applyToSimulation(converted, this.simulation);

    this.updateStatus(`Loaded: ${particles.length} particles`);
  }

  /**
   * 获取当前控制状态
   */
  getState(): SimulationControls {
    return this.controlsState;
  }

  /**
   * 手动设置播放状态（用于外部控制）
   *
   * @param isPlaying - 是否正在播放
   */
  setPlaying(isPlaying: boolean): void {
    if (!this.simulation) return;

    this.controlsState.isPlaying = isPlaying;

    if (isPlaying) {
      this.simulation.resume();
      this.updateStatus('Playing');
    } else {
      this.simulation.pause();
      this.updateStatus('Paused');
    }
  }

  /**
   * 获取当前模拟状态
   */
  getSimulationState(): SimulationState {
    return this.simulation?.getState() ?? SimulationState.IDLE;
  }

  /**
   * 销毁控制器，清理事件监听器
   */
  destroy(): void {
    if (this.playPauseBtn) {
      this.playPauseBtn.removeEventListener('click', () => this.togglePlayPause());
    }
    if (this.resetBtn) {
      this.resetBtn.removeEventListener('click', () => this.resetSimulation());
    }
    if (this.speedSlider) {
      this.speedSlider.removeEventListener('input', () => {});
    }
    if (this.particleSizeSlider) {
      this.particleSizeSlider.removeEventListener('input', () => {});
    }
    if (this.forceSlider) {
      this.forceSlider.removeEventListener('input', () => {});
    }
  }
}

/**
 * 创建 UI 控制器的工厂函数
 *
 * @param config - 配置参数
 * @returns UIControls 实例
 */
export function createUIControls(config: Partial<ControlsConfig> = {}): UIControls {
  return new UIControls(config);
}
