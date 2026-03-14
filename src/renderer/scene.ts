// Three.js 场景管理器 - 初始化和配置 Three.js 渲染场景
// Three.js Scene Manager - Initialize and configure Three.js rendering scene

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
export const DEFAULT_SCENE_CONFIG: SceneConfig = {
  backgroundColor: 0x1a1b26, // 深色背景，类似 VS Code One Dark 主题
  debugMode: false,
};

/**
 * Three.js 场景管理器类
 */
export class SceneManager {
  private scene!: THREE.Scene;
  private camera: THREE.PerspectiveCamera | null = null;
  private renderer: THREE.WebGLRenderer | null = null;

  private config: SceneConfig;
  private isInitialized: boolean = false;

  constructor(config: Partial<SceneConfig> = {}) {
    this.config = { ...DEFAULT_SCENE_CONFIG, ...config };
    this.initScene();
  }

  /**
   * 初始化场景
   */
  private initScene(): void {
    // 创建场景
    this.scene = new THREE.Scene();
    // 使用默认背景色（如果未设置）
    const bgColor = this.config.backgroundColor ?? DEFAULT_SCENE_CONFIG.backgroundColor;
    this.scene.background = new THREE.Color(bgColor);

    // 设置雾效（增强深度感）
    const fogColor = new THREE.Color(bgColor);
    this.scene.fog = new THREE.Fog(fogColor.getHex(), 50, 200);

    if (this.config.debugMode) {
      // 调试模式：添加坐标轴辅助
      const axesHelper = new THREE.AxesHelper(10);
      this.scene.add(axesHelper);
    }
  }

  /**
   * 初始化相机
   *
   * @param container - DOM 容器元素（用于获取尺寸）
   */
  initCamera(container: HTMLElement): void {
    // 获取容器尺寸
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 创建透视相机
    this.camera = new THREE.PerspectiveCamera(
      60, // 视野 (FOV)
      width / height, // 宽高比
      0.1, // 近裁剪面
      1000 // 远裁剪面
    );

    // 设置相机位置（初始视角）
    this.camera.position.set(0, 0, 60);
    this.camera.lookAt(0, 0, 0);

    // 添加辅助线框相机（用于调试）
    if (this.config.debugMode) {
      const helperCamera = new THREE.OrthographicCamera(
        -50, 50,
        -50, 50,
        0.1, 1000
      );
      helperCamera.position.set(0, 0, 50);
      this.scene.add(helperCamera);
    }
  }

  /**
   * 初始化 WebGL 渲染器
   *
   * @param container - DOM 容器元素
   */
  initRenderer(container: HTMLElement): void {
    if (!this.camera) {
      throw new Error('Camera not initialized. Call initCamera() first.');
    }

    // 创建渲染器
    this.renderer = new THREE.WebGLRenderer({
      antialias: true, // 开启抗锯齿
      alpha: true, // 支持透明背景
      preserveDrawingBuffer: false,
    });

    // 设置渲染器尺寸
    const width = container.clientWidth;
    const height = container.clientHeight;
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(window.devicePixelRatio || 1);

    // 添加到 DOM
    container.appendChild(this.renderer.domElement);
    this.isInitialized = true;
  }

  /**
   * 获取场景实例
   */
  getScene(): THREE.Scene {
    if (!this.isInitialized) {
      throw new Error('SceneManager not fully initialized.');
    }
    return this.scene;
  }

  /**
   * 获取相机实例
   */
  getCamera(): THREE.PerspectiveCamera {
    if (!this.camera) {
      throw new Error('Camera not initialized.');
    }
    return this.camera;
  }

  /**
   * 获取渲染器实例
   */
  getRenderer(): THREE.WebGLRenderer {
    if (!this.renderer) {
      throw new Error('Renderer not initialized.');
    }
    return this.renderer;
  }

  /**
   * 设置相机位置
   *
   * @param position - 相机位置 { x, y, z }
   */
  setCameraPosition(position: { x: number; y: number; z: number }): void {
    if (!this.camera) return;
    this.camera.position.set(position.x, position.y, position.z);
  }

  /**
   * 设置相机朝向
   *
   * @param target - 目标位置 { x, y, z }
   */
  setCameraLookAt(target: { x: number; y: number; z: number }): void {
    if (!this.camera) return;
    this.camera.lookAt(target.x, target.y, target.z);
  }

  /**
   * 添加对象到场景
   *
   * @param object - Three.js 对象
   */
  addObject(object: THREE.Object3D): void {
    this.scene.add(object);
  }

  /**
   * 移除场景中的对象
   *
   * @param object - Three.js 对象
   */
  removeObject(object: THREE.Object3D): void {
    this.scene.remove(object);
  }

  /**
   * 更新场景（调用此方法进行渲染）
   *
   * @returns 渲染是否成功
   */
  render(): boolean {
    if (!this.camera || !this.renderer) return false;

    this.renderer.render(this.scene, this.camera);
    return true;
  }

  /**
   * 设置渲染器像素比例（用于高 DPI 屏幕）
   *
   * @param pixelRatio - 像素比例
   */
  setPixelRatio(pixelRatio: number): void {
    if (!this.renderer) return;
    this.renderer.setPixelRatio(pixelRatio);
  }

  /**
   * 重置相机朝向（重置为默认状态）
   */
  resetCameraLookAt(): void {
    if (!this.camera) return;
    this.camera.lookAt(0, 0, 0);
  }
}

/**
 * 创建场景管理器的工厂函数
 *
 * @param config - 配置参数
 * @returns SceneManager 实例
 */
export function createSceneManager(config: Partial<SceneConfig> = {}): SceneManager {
  return new SceneManager(config);
}
