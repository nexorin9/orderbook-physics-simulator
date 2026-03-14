import * as THREE from 'three';
/**
 * 场景配置接口
 */
export interface SceneConfig {
    /** 背景色（默认：深色背景） */
    backgroundColor?: number;
    /** 基本颜色模式（用于调试） */
    debugMode?: boolean;
}
/**
 * 默认场景配置
 */
export declare const DEFAULT_SCENE_CONFIG: SceneConfig;
/**
 * Three.js 场景管理器类
 */
export declare class SceneManager {
    private scene;
    private camera;
    private renderer;
    private config;
    private isInitialized;
    constructor(config?: Partial<SceneConfig>);
    /**
     * 初始化场景
     */
    private initScene;
    /**
     * 初始化相机
     *
     * @param container - DOM 容器元素（用于获取尺寸）
     */
    initCamera(container: HTMLElement): void;
    /**
     * 初始化 WebGL 渲染器
     *
     * @param container - DOM 容器元素
     */
    initRenderer(container: HTMLElement): void;
    /**
     * 获取场景实例
     */
    getScene(): THREE.Scene;
    /**
     * 获取相机实例
     */
    getCamera(): THREE.PerspectiveCamera;
    /**
     * 获取渲染器实例
     */
    getRenderer(): THREE.WebGLRenderer;
    /**
     * 设置相机位置
     *
     * @param position - 相机位置 { x, y, z }
     */
    setCameraPosition(position: {
        x: number;
        y: number;
        z: number;
    }): void;
    /**
     * 设置相机朝向
     *
     * @param target - 目标位置 { x, y, z }
     */
    setCameraLookAt(target: {
        x: number;
        y: number;
        z: number;
    }): void;
    /**
     * 添加对象到场景
     *
     * @param object - Three.js 对象
     */
    addObject(object: THREE.Object3D): void;
    /**
     * 移除场景中的对象
     *
     * @param object - Three.js 对象
     */
    removeObject(object: THREE.Object3D): void;
    /**
     * 更新场景（调用此方法进行渲染）
     *
     * @returns 渲染是否成功
     */
    render(): boolean;
    /**
     * 设置渲染器像素比例（用于高 DPI 屏幕）
     *
     * @param pixelRatio - 像素比例
     */
    setPixelRatio(pixelRatio: number): void;
    /**
     * 重置相机朝向（重置为默认状态）
     */
    resetCameraLookAt(): void;
}
/**
 * 创建场景管理器的工厂函数
 *
 * @param config - 配置参数
 * @returns SceneManager 实例
 */
export declare function createSceneManager(config?: Partial<SceneConfig>): SceneManager;
