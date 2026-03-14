// 应用配置管理 - Application Configuration Management
// 统一管理应用的所有配置参数

/**
 * API 配置接口
 */
export interface ApiConfig {
  /** Polygon.io API 基础 URL */
  baseUrl: string;
  /** API 超时时间（毫秒） */
  timeout: number;
  /** 是否使用 mock 数据 */
  useMockData: boolean;
}

/**
 * 默认 API 配置
 */
export const DEFAULT_API_CONFIG: ApiConfig = {
  baseUrl: 'https://api.polygon.io',
  timeout: 10000,
  useMockData: false,
};

/**
 * 物理模拟配置接口
 */
export interface PhysicsConfig {
  /** 时间步长（默认：0.016，约等于 60 FPS） */
  timeStep: number;
  /** 重力强度（默认：-9.8） */
  gravity: number;
  /** 阻尼系数（默认：0.95） */
  damping: number;
  /** 粒子间相互作用强度（默认：1.0） */
  interactionStrength: number;
  /** 最大粒子数量（默认：500） */
  maxParticles: number;
}

/**
 * 默认物理配置
 */
export const DEFAULT_PHYSICS_CONFIG: PhysicsConfig = {
  timeStep: 0.016,
  gravity: -9.8,
  damping: 0.95,
  interactionStrength: 1.0,
  maxParticles: 500,
};

/**
 * 渲染器配置接口
 */
export interface RendererConfig {
  /** 是否启用抗锯齿（默认：true） */
  antialias: boolean;
  /** 像素比例（默认：devicePixelRatio） */
  pixelRatio: number;
  /** 背景颜色（默认：深色主题） */
  backgroundColor: string | number;
}

/**
 * 默认渲染器配置
 */
export const DEFAULT_RENDERER_CONFIG: RendererConfig = {
  antialias: true,
  pixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio : 1,
  backgroundColor: 0x1a1b26, // VS Code One Dark 主题风格
};

/**
 * 应用主配置接口
 */
export interface AppConfig extends PhysicsConfig {
  /** API 配置 */
  api: ApiConfig;
  /** 渲染器配置 */
  renderer: RendererConfig;
  /** 调试模式（默认：false） */
  debug?: boolean;
  /** 自动播放（默认：true） */
  autoPlay?: boolean;
  /** 日志级别（0: error, 1: warn, 2: info, 3: debug） */
  logLevel?: number;
}

/**
 * 默认应用配置
 */
export const DEFAULT_APP_CONFIG: AppConfig = {
  ...DEFAULT_PHYSICS_CONFIG,
  api: DEFAULT_API_CONFIG,
  renderer: DEFAULT_RENDERER_CONFIG,
  debug: false,
  autoPlay: true,
  logLevel: 2, // info 级别
};

/**
 * 配置管理器类
 */
export class ConfigManager {
  private config: AppConfig;

  constructor(config?: Partial<AppConfig>) {
    this.config = { ...DEFAULT_APP_CONFIG, ...config };
  }

  /**
   * 获取完整配置
   */
  getConfig(): AppConfig {
    return { ...this.config };
  }

  /**
   * 更新配置（深度合并）
   *
   * @param updates - 要更新的配置项
   */
  update(updates: Partial<AppConfig>): void {
    this.config = { ...this.config, ...updates };
  }

  /**
   * 获取 API 配置
   */
  getApiConfig(): ApiConfig {
    return { ...this.config.api };
  }

  /**
   * 获取物理配置
   */
  getPhysicsConfig(): PhysicsConfig {
    return {
      timeStep: this.config.timeStep,
      gravity: this.config.gravity,
      damping: this.config.damping,
      interactionStrength: this.config.interactionStrength,
      maxParticles: this.config.maxParticles,
    };
  }

  /**
   * 获取渲染器配置
   */
  getRendererConfig(): RendererConfig {
    return { ...this.config.renderer };
  }

  /**
   * 判断是否为调试模式
   */
  isDebugMode(): boolean {
    return this.config.debug ?? false;
  }

  /**
   * 判断是否自动播放
   */
  isAutoPlay(): boolean {
    return this.config.autoPlay ?? true;
  }

  /**
   * 获取日志级别
   */
  getLogLevel(): number {
    return this.config.logLevel ?? 2;
  }

  /**
   * 记录日志（根据级别过滤）
   *
   * @param level - 日志级别
   * @param message - 日志消息
   */
  log(level: number, message: string, ...args: unknown[]): void {
    const logLevels = ['ERROR', 'WARN', 'INFO', 'DEBUG'];
    if (level <= this.config.logLevel!) {
      const timestamp = new Date().toISOString();
      console.log(`[${timestamp}] [${logLevels[level]}] ${message}`, ...args);
    }
  }
}

/**
 * 创建配置管理器的工厂函数
 *
 * @param config - 配置参数（可选）
 * @returns ConfigManager 实例
 */
export function createConfigManager(config?: Partial<AppConfig>): ConfigManager {
  return new ConfigManager(config);
}
