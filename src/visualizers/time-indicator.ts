// 时间指示器 - 在可视化中显示时间信息
// Time Indicator - Display time information in the visualization

import * as THREE from 'three';

/**
 * 时间指示器配置接口
 */
export interface TimeIndicatorConfig {
  /** 指示器颜色（默认：青色） */
  color?: number | string;
  /** 指示器透明度（默认：0.5） */
  opacity?: number;
  /** 显示时间格式（'HH:mm:ss' 或 'mm:ss'） */
  timeFormat?: string;
  /** 是否显示当前时间标签（默认：true） */
  showTimeLabel?: boolean;
  /** 指示器宽度（默认：100） */
  width?: number;
}

/**
 * 默认时间指示器配置
 */
export const DEFAULT_TIME_INDICATOR_CONFIG: TimeIndicatorConfig = {
  color: 0x00ffff,
  opacity: 0.5,
  timeFormat: 'HH:mm:ss',
  showTimeLabel: true,
  width: 100,
};

/**
 * 时间指示器类
 */
export class TimeIndicator {
  private scene: THREE.Scene;

  private config: TimeIndicatorConfig;

  // 指示器对象
  private indicatorLine: THREE.Line | null = null;
  private timeLabel: HTMLDivElement | null = null;

  // 时间数据（用于未来扩展）
  // Reserved for future feature implementation (animation, timeline controls)
  // Note: Currently not used but kept for potential features
   
  // @ts-expect-error - reserved for future animation features
  private _currentTime: number = 0;
   
  // @ts-expect-error - reserved for future animation features
  private _startTime: number = 0;
   
  // @ts-expect-error - reserved for future animation features
  private _isPlaying: boolean = true;
   
  // @ts-expect-error - reserved for future timeline display
  private _timeLabelMesh: THREE.Mesh | null = null;

  constructor(scene: THREE.Scene, config: Partial<TimeIndicatorConfig> = {}) {
    this.scene = scene;
    this.config = { ...DEFAULT_TIME_INDICATOR_CONFIG, ...config };

    // 初始化时间指示器线
    this.initIndicatorLine();
  }

  /**
   * 初始化指示器线
   */
  private initIndicatorLine(): void {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-this.config.width! / 2, 0, 0),
      new THREE.Vector3(this.config.width! / 2, 0, 0),
    ]);

    const material = new THREE.LineBasicMaterial({
      color: this.config.color,
      transparent: true,
      opacity: this.config.opacity,
      linewidth: 2,
    });

    this.indicatorLine = new THREE.Line(geometry, material);
    if (this.indicatorLine) {
      this.scene.add(this.indicatorLine);
    }
  }

  /**
   * 设置指示器时间位置
   *
   * @param time - 时间值（0-1 归一化）
   */
  setTime(time: number): void {
    const normalizedTime = Math.max(0, Math.min(1, time));
    // _currentTime is intentionally unused (reserved for future animation features)
     
    this._currentTime = normalizedTime;

    if (!this.indicatorLine) return;

    // 根据时间更新指示器位置
    const xPosition = (normalizedTime - 0.5) * this.config.width!;
    this.indicatorLine.position.set(xPosition, 0, 0);
  }

  /**
   * 设置时间范围（用于历史数据）
   *
   * @param startTime - 开始时间戳
   * @param endTime - 结束时间戳
   */
  setTimeRange(startTime: number, endTime: number): void {
    this._startTime = startTime;
    // endTime is intentionally unused (reserved for future timeline display features)
    void endTime;
    // 可在此处添加时间轴显示（如果需要）
  }

  /**
   * 更新指示器颜色
   *
   * @param color - 颜色值
   */
  setColor(color: number | string): void {
    if (!this.indicatorLine) return;

    this.config.color = typeof color === 'string' ? parseInt(color.replace('#', '0x'), 16) : color;
    const material = this.indicatorLine.material as THREE.LineBasicMaterial;
    material.color.set(this.config.color);
    material.opacity = this.config.opacity!;
  }

  /**
   * 设置透明度
   *
   * @param opacity - 透明度值 (0-1)
   */
  setOpacity(opacity: number): void {
    if (!this.indicatorLine) return;

    this.config.opacity = Math.max(0, Math.min(1, opacity));
    const material = this.indicatorLine.material as THREE.LineBasicMaterial;
    material.opacity = this.config.opacity;
  }

  /**
   * 创建时间标签 DOM 元素（保留供未来功能使用）
   *
   * @param time - 时间值（0-1）
   * @returns HTMLDivElement
   */
  // Reserved for potential timeline display functionality
   
  // @ts-expect-error - reserved for future features
  private createTimeLabel(_time: number): HTMLDivElement {
    return document.createElement('div');
  }

  /**
   * 添加时间标签到场景（保留供未来功能使用）
   *
   * @param time - 时间值（0-1）
   */
  // Reserved for potential timeline display functionality
   
  // @ts-expect-error - reserved for future features
  private addTimeLabel(_time: number): void {
    // Reserved for potential timeline display functionality
  }

     /**
   * 渲染时间指示器（需要在 Three.js 主循环中调用）
   *
   * @param camera - 相机实例（用于屏幕坐标转换）
   */
  // Note: camera parameter is intentionally unused (reserved for future features)
   
  render(_camera: THREE.Camera): void {
    if (!this.indicatorLine) return;
  }

  /**
   * 设置播放状态
   *
   * @param playing - 是否正在播放
   */
  setPlaying(playing: boolean): void {
    this._isPlaying = playing;
  }

  /**
   * 销毁时间指示器
   */
  destroy(): void {
    if (this.indicatorLine) {
      this.scene.remove(this.indicatorLine);
      this.indicatorLine.geometry.dispose();
      const material = this.indicatorLine.material;
      if (Array.isArray(material)) {
        material.forEach(m => m.dispose());
      } else {
        material.dispose();
      }
      this.indicatorLine = null;
    }

    if (this.timeLabel) {
      if (this.timeLabel.parentNode) {
        this.timeLabel.parentNode.removeChild(this.timeLabel);
      }
      this.timeLabel = null;
    }
  }
}

/**
 * 创建时间指示器的工厂函数
 *
 * @param scene - Three.js 场景
 * @param config - 配置参数
 * @returns TimeIndicator 实例
 */
export function createTimeIndicator(
  scene: THREE.Scene,
  config: Partial<TimeIndicatorConfig> = {}
): TimeIndicator {
  return new TimeIndicator(scene, config);
}
