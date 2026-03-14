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
export declare const DEFAULT_TIME_INDICATOR_CONFIG: TimeIndicatorConfig;
/**
 * 时间指示器类
 */
export declare class TimeIndicator {
    private scene;
    private config;
    private indicatorLine;
    private timeLabel;
    private _currentTime;
    private _startTime;
    private _isPlaying;
    private _timeLabelMesh;
    constructor(scene: THREE.Scene, config?: Partial<TimeIndicatorConfig>);
    /**
     * 初始化指示器线
     */
    private initIndicatorLine;
    /**
     * 设置指示器时间位置
     *
     * @param time - 时间值（0-1 归一化）
     */
    setTime(time: number): void;
    /**
     * 设置时间范围（用于历史数据）
     *
     * @param startTime - 开始时间戳
     * @param endTime - 结束时间戳
     */
    setTimeRange(startTime: number, endTime: number): void;
    /**
     * 更新指示器颜色
     *
     * @param color - 颜色值
     */
    setColor(color: number | string): void;
    /**
     * 设置透明度
     *
     * @param opacity - 透明度值 (0-1)
     */
    setOpacity(opacity: number): void;
    /**
     * 创建时间标签 DOM 元素（保留供未来功能使用）
     *
     * @param time - 时间值（0-1）
     * @returns HTMLDivElement
     */
    private createTimeLabel;
    /**
     * 添加时间标签到场景（保留供未来功能使用）
     *
     * @param time - 时间值（0-1）
     */
    private addTimeLabel;
    /**
  * 渲染时间指示器（需要在 Three.js 主循环中调用）
  *
  * @param camera - 相机实例（用于屏幕坐标转换）
  */
    render(_camera: THREE.Camera): void;
    /**
     * 设置播放状态
     *
     * @param playing - 是否正在播放
     */
    setPlaying(playing: boolean): void;
    /**
     * 销毁时间指示器
     */
    destroy(): void;
}
/**
 * 创建时间指示器的工厂函数
 *
 * @param scene - Three.js 场景
 * @param config - 配置参数
 * @returns TimeIndicator 实例
 */
export declare function createTimeIndicator(scene: THREE.Scene, config?: Partial<TimeIndicatorConfig>): TimeIndicator;
