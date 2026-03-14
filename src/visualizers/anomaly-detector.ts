// 异常检测器 - 检测粒子系统的异常行为并高亮显示
// Anomaly Detector - Detect and highlight anomalous behavior in the particle system

import * as THREE from 'three';
import { Particle } from '../physics/particle';

// Note: vectorLength function is defined below and used throughout the class

/**
 * 计算三维向量的长度（模）
 */
function vectorLength(v: { x: number; y: number; z: number }): number {
  return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
}

/**
 * 获取粒子ID（支持 string 或 number 类型）
 */
function getParticleId(particle: Particle): number {
  // 尝试将 id 转换为数字，如果失败则使用哈希值
  const parsed = parseInt(particle.id, 10);
  return isNaN(parsed) ? particle.id.length : parsed;
}

/**
 * 异常类型枚举
 */
export enum AnomalyType {
  /** 粒子速度突变 */
  VELOCITY_SPIKE = 'velocity_spike',
  /** 粒子位置突变 */
  POSITION_JUMP = 'position_jump',
  /** 粒子能量异常 */
  ENERGY_ANOMALY = 'energy_anomaly',
  /** 粒子运动不稳定 */
  UNSTABLE_MOVEMENT = 'unstable_movement',
}

/**
 * 异常检测配置接口
 */
export interface AnomalyDetectorConfig {
  /** 速度突变阈值（默认：2.0） */
  velocityThreshold?: number;
  /** 位置跳跃阈值（默认：5.0） */
  positionJumpThreshold?: number;
  /** 能量异常阈值（默认：1.5） */
  energyThreshold?: number;
  /** 检测窗口大小（帧数，默认：30） */
  detectionWindow?: number;
  /** 异常标记颜色（默认：红色闪烁） */
  anomalyColor?: string;
}

/**
 * 默认异常检测配置
 */
export const DEFAULT_ANOMALY_DETECTOR_CONFIG: AnomalyDetectorConfig = {
  velocityThreshold: 2.0,
  positionJumpThreshold: 5.0,
  energyThreshold: 1.5,
  detectionWindow: 30,
  anomalyColor: '#ff0000',
}

/**
 * 单个粒子的异常状态
 */
export interface ParticleAnomalyState {
  /** 粒子 ID */
  id: number;
  /** 异常类型 */
  type: AnomalyType | null;
  /** 异常分数（0-1） */
  anomalyScore: number;
  /** 速度历史记录 */
  velocityHistory: number[];
  /** 位置历史记录 */
  positionHistory: { x: number; y: number; z: number }[];
}

/**
 * 异常检测器类
 */
export class AnomalyDetector {
  private config: AnomalyDetectorConfig;

  // 粒子异常状态映射
  private particleStates: Map<number, ParticleAnomalyState> = new Map();

  // 统计信息
  private totalParticlesDetected: number = 0;
  private anomalyCount: number = 0;
  private lastFrameAnomalies: Set<number> = new Set();

  constructor(config: Partial<AnomalyDetectorConfig> = {}) {
    this.config = { ...DEFAULT_ANOMALY_DETECTOR_CONFIG, ...config };
  }

  /**
   * 更新粒子状态并检测异常
   *
   * @param particles - 粒子数组
   * @returns 异常粒子集合
   */
  update(particles: Particle[]): Set<number> {
    this.lastFrameAnomalies.clear();

    // 初始化或更新粒子状态
    for (const particle of particles) {
      const id = getParticleId(particle);
      let state = this.particleStates.get(id);

      if (!state) {
        // 新粒子，初始化状态
        state = {
          id,
          type: null,
          anomalyScore: 0,
          velocityHistory: [],
          positionHistory: [],
        };
        this.particleStates.set(id, state);
      }

      // 更新历史记录
      this.updateParticleState(state, particle);

      // 检测异常
      const anomalies = this.detectAnomalies(state, particle);
      state.type = anomalies.type;
      state.anomalyScore = anomalies.score;

      // 如果检测到异常，加入异常集合
      if (anomalies.type) {
        this.lastFrameAnomalies.add(id);
        this.totalParticlesDetected++;
      }
    }

    // 清理长时间未更新的粒子状态（防止内存泄漏）
    const currentIds = new Set(particles.map(p => getParticleId(p)));
    for (const [id] of this.particleStates) {
      if (!currentIds.has(id)) {
        this.particleStates.delete(id);
      }
    }

    this.anomalyCount += this.lastFrameAnomalies.size;

    return this.lastFrameAnomalies;
  }

  /**
   * 更新粒子状态历史记录
   *
   * @param state - 粒子异常状态
   * @param particle - 当前帧的粒子
   */
  private updateParticleState(state: ParticleAnomalyState, particle: Particle): void {
    const { position, velocity } = particle.properties;

    // 更新速度历史（保留最近 N 帧）
    state.velocityHistory.push(vectorLength(velocity));
    if (state.velocityHistory.length > this.config.detectionWindow!) {
      state.velocityHistory.shift();
    }

    // 更新位置历史
    state.positionHistory.push({ ...position });
    if (state.positionHistory.length > this.config.detectionWindow!) {
      state.positionHistory.shift();
    }
  }

  /**
   * 检测单个粒子的异常
   *
   * @param state - 粒子异常状态
   * @param particle - 当前帧的粒子
   * @returns 异常信息 { type, score }
   */
  private detectAnomalies(
    state: ParticleAnomalyState,
    particle: Particle
  ): { type: AnomalyType | null; score: number } {
    const { velocityHistory, positionHistory } = state;
    const { velocity, position } = particle.properties;

    let highestScore = 0;
    let anomalyType: AnomalyType | null = null;

    // 检测速度突变
    if (velocityHistory.length >= 2) {
      const prevVelocity = velocityHistory[velocityHistory.length - 2];
      const velocityChange = Math.abs(vectorLength(velocity) - prevVelocity);
      if (velocityChange > this.config.velocityThreshold!) {
        const score = Math.min(1, velocityChange / this.config.velocityThreshold!);
        if (score > highestScore) {
          highestScore = score;
          anomalyType = AnomalyType.VELOCITY_SPIKE;
        }
      }
    }

    // 检测位置跳跃
    if (positionHistory.length >= 2) {
      const prevPosition = positionHistory[positionHistory.length - 2];
      const positionJump = Math.sqrt(
        Math.pow(position.x - prevPosition.x, 2) +
          Math.pow(position.y - prevPosition.y, 2) +
          Math.pow(position.z - prevPosition.z, 2)
      );
      if (positionJump > this.config.positionJumpThreshold!) {
        const score = Math.min(1, positionJump / this.config.positionJumpThreshold!);
        if (score > highestScore) {
          highestScore = score;
          anomalyType = AnomalyType.POSITION_JUMP;
        }
      }
    }

    // 检测能量异常（粒子动能）
    const velocityMagnitude = vectorLength(velocity);
    const kineticEnergy = 0.5 * Math.pow(velocityMagnitude, 2);
    if (kineticEnergy > this.config.energyThreshold!) {
      const score = Math.min(1, kineticEnergy / this.config.energyThreshold!);
      if (score > highestScore) {
        highestScore = score;
        anomalyType = AnomalyType.ENERGY_ANOMALY;
      }
    }

    // 检测不稳定运动（速度方向剧烈变化）
    if (velocityHistory.length >= 3 && positionHistory.length >= 3) {
      const vel1 = new THREE.Vector3(
        positionHistory[positionHistory.length - 2].x -
          positionHistory[positionHistory.length - 3].x,
        positionHistory[positionHistory.length - 2].y -
          positionHistory[positionHistory.length - 3].y,
        positionHistory[positionHistory.length - 2].z -
          positionHistory[positionHistory.length - 3].z
      );
      const vel2 = new THREE.Vector3(velocity.x, velocity.y, velocity.z);
      const angle = vel1.angleTo(vel2);

      if (angle > Math.PI / 4) { // 角度大于 45 度
        const score = Math.min(1, angle / (Math.PI / 4));
        if (score > highestScore) {
          highestScore = score;
          anomalyType = AnomalyType.UNSTABLE_MOVEMENT;
        }
      }
    }

    return {
      type: anomalyType,
      score: highestScore,
    };
  }

  /**
   * 获取异常粒子的状态
   *
   * @param id - 粒子 ID
   * @returns 异常状态或 undefined
   */
  getAnomalyState(id: number): ParticleAnomalyState | undefined {
    return this.particleStates.get(id);
  }

  /**
   * 获取当前帧的异常粒子集合
   */
  getCurrentFrameAnomalies(): Set<number> {
    return this.lastFrameAnomalies;
  }

  /**
   * 获取统计信息
   */
  getStats(): {
    totalDetected: number;
    anomalyCount: number;
    currentAnomalyCount: number;
  } {
    return {
      totalDetected: this.totalParticlesDetected,
      anomalyCount: this.anomalyCount,
      currentAnomalyCount: this.lastFrameAnomalies.size,
    };
  }

  /**
   * 清空所有状态
   */
  clear(): void {
    this.particleStates.clear();
    this.totalParticlesDetected = 0;
    this.anomalyCount = 0;
    this.lastFrameAnomalies.clear();
  }
}

/**
 * 创建异常检测器的工厂函数
 *
 * @param config - 配置参数
 * @returns AnomalyDetector 实例
 */
export function createAnomalyDetector(
  config: Partial<AnomalyDetectorConfig> = {}
): AnomalyDetector {
  return new AnomalyDetector(config);
}
