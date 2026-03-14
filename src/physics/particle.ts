// 粒子系统核心 - 定义粒子类和属性
// Particle System Core - Defines particle class and properties

import * as THREE from 'three';


/**
 * 粒子属性接口
 */
export interface ParticleProperties {
  /** 唯一标识符 */
  id: string;
  /** 初始位置 */
  initialPosition: { x: number; y: number; z: number };
  /** 当前位置 */
  position: { x: number; y: number; z: number };
  /** 速度向量 */
  velocity: { x: number; y: number; z: number };
  /** 加速度向量 */
  acceleration: { x: number; y: number; z: number };
  /** 受力向量（累加） */
  force: { x: number; y: number; z: number };
  /** 粒子半径 */
  radius: number;
  /** 粒子颜色 */
  color: [number, number, number];
  /** 粒子质量 */
  mass: number;
  /** 粒子电荷（用于电磁力） */
  charge: number;
  /** 粒子状态：active / inactive / collapsed */
  status: 'active' | 'inactive' | 'collapsed';
  /** 生命值（用于粒子衰减） */
  lifetime: number;
  /** 最大生命值 */
  maxLifetime: number;
}

/**
 * 粒子类 - 表示订单簿中的一个订单条目
 */
export class Particle {
  public id: string;
  public properties: ParticleProperties;

  constructor(id: string, initialProps: Partial<ParticleProperties>) {
    this.id = id;

    // 初始化粒子属性（使用默认值填充未提供的属性）
    this.properties = {
      id,
      initialPosition: { x: 0, y: 0, z: 0 },
      position: { x: 0, y: 0, z: 0 },
      velocity: { x: 0, y: 0, z: 0 },
      acceleration: { x: 0, y: 0, z: 0 },
      force: { x: 0, y: 0, z: 0 },
      radius: 1,
      color: [1, 1, 1],
      mass: 1,
      charge: 0,
      status: 'active',
      lifetime: 100,
      maxLifetime: 100,
      ...initialProps,
    };

    // 如果没有指定初始位置，使用 position
    if (!initialProps.initialPosition) {
      this.properties.initialPosition = { ...this.properties.position };
    }
  }

  /**
   * 应用力向粒子
   *
   * @param force - 力向量 { x, y, z }
   */
  applyForce(force: { x: number; y: number; z: number }): void {
    this.properties.force.x += force.x;
    this.properties.force.y += force.y;
    this.properties.force.z += force.z;
  }

  /**
   * 更新粒子状态（基于物理）
   *
   * @param deltaTime - 时间步长
   * @param damping - 阻尼系数
   */
  update(deltaTime: number, damping: number = 0.95): void {
    if (this.properties.status !== 'active') return;

    // 计算加速度：F = ma => a = F/m
    const ax = this.properties.force.x / this.properties.mass;
    const ay = this.properties.force.y / this.properties.mass;
    const az = this.properties.force.z / this.properties.mass;

    // 更新速度：v = v + a*dt
    this.properties.velocity.x += ax * deltaTime;
    this.properties.velocity.y += ay * deltaTime;
    this.properties.velocity.z += az * deltaTime;

    // 应用阻尼：v = v * damping
    this.properties.velocity.x *= damping;
    this.properties.velocity.y *= damping;
    this.properties.velocity.z *= damping;

    // 更新位置：p = p + v*dt
    this.properties.position.x += this.properties.velocity.x * deltaTime;
    this.properties.position.y += this.properties.velocity.y * deltaTime;
    this.properties.position.z += this.properties.velocity.z * deltaTime;

    // 减少生命值
    this.properties.lifetime -= deltaTime;

    // 如果生命值耗尽，标记为 inactive
    if (this.properties.lifetime <= 0) {
      this.properties.status = 'inactive';
    }

    // 重置受力（每帧清空）
    this.properties.force = { x: 0, y: 0, z: 0 };
  }

  /**
   * 获取粒子的世界矩阵（用于 InstancedMesh 渲染）
   *
   * @returns 4x4 变换矩阵（FlatMatrixType）
   */
  getWorldMatrix(): Float32Array {
    const { position, radius } = this.properties;

    // 创建变换矩阵
    const matrix = new THREE.Matrix4();

    // 平移
    matrix.setPosition(position.x, position.y, position.z);

    // 缩放（使用半径）
    matrix.scale(new THREE.Vector3(radius, radius, radius));

    return new Float32Array(matrix.elements);
  }

  /**
   * 获取粒子颜色（用于 InstancedMesh 渲染）
   *
   * @returns RGB 颜色数组
   */
  getColorArray(): Float32Array {
    const { color } = this.properties;
    return new Float32Array([color[0], color[1], color[2]]);
  }

  /**
   * 设置粒子位置
   *
   * @param position - 新位置 { x, y, z }
   */
  setPosition(position: { x: number; y: number; z: number }): void {
    this.properties.position = { ...position };
  }

  /**
   * 设置粒子速度
   *
   * @param velocity - 新速度 { x, y, z }
   */
  setVelocity(velocity: { x: number; y: number; z: number }): void {
    this.properties.velocity = { ...velocity };
  }

  /**
   * 重置粒子（用于重新激活）
   */
  reset(): void {
    this.properties.status = 'active';
    this.properties.lifetime = this.properties.maxLifetime;
    this.properties.velocity = { x: 0, y: 0, z: 0 };
    this.properties.force = { x: 0, y: 0, z: 0 };
  }

  /**
   * 检查粒子是否在边界内
   *
   * @param bounds - 边界限制 { minX, maxX, minY, maxY, minZ, maxZ }
   */
  isWithinBounds(bounds: {
    minX: number; maxX: number;
    minY: number; maxY: number;
    minZ: number; maxZ: number;
  }): boolean {
    const { position } = this.properties;
    return (
      position.x >= bounds.minX &&
      position.x <= bounds.maxX &&
      position.y >= bounds.minY &&
      position.y <= bounds.maxY &&
      position.z >= bounds.minZ &&
      position.z <= bounds.maxZ
    );
  }

  /**
   * 将粒子限制在边界内（反弹效果）
   *
   * @param bounds - 边界限制
   * @param restitution - 弹性系数 (0-1)
   */
  constrainToBounds(
    bounds: {
      minX: number; maxX: number;
      minY: number; maxY: number;
      minZ: number; maxZ: number;
    },
    restitution: number = 0.5
  ): void {
    const { position, velocity } = this.properties;

    // X轴边界
    if (position.x < bounds.minX) {
      position.x = bounds.minX;
      velocity.x *= -restitution;
    } else if (position.x > bounds.maxX) {
      position.x = bounds.maxX;
      velocity.x *= -restitution;
    }

    // Y轴边界
    if (position.y < bounds.minY) {
      position.y = bounds.minY;
      velocity.y *= -restitution;
    } else if (position.y > bounds.maxY) {
      position.y = bounds.maxY;
      velocity.y *= -restitution;
    }

    // Z轴边界
    if (position.z < bounds.minZ) {
      position.z = bounds.minZ;
      velocity.z *= -restitution;
    } else if (position.z > bounds.maxZ) {
      position.z = bounds.maxZ;
      velocity.z *= -restitution;
    }
  }
}

/**
 * 粒子系统配置
 */
export interface ParticleSystemConfig {
  /** 最大粒子数量 */
  maxParticles: number;
  /** 时间步长 */
  deltaTime: number;
  /** 全局阻尼系数 */
  globalDamping: number;
  /** 边界限制 */
  bounds?: {
    minX: number; maxX: number;
    minY: number; maxY: number;
    minZ: number; maxZ: number;
  };
  /** 是否启用边界约束 */
  enableBounds: boolean;
}

/**
 * 创建新粒子的工厂函数
 *
 * @param id - 粒子ID
 * @param initialProps - 初始属性
 * @returns Particle 实例
 */
export function createParticle(
  id: string,
  initialProps: Partial<ParticleProperties> = {}
): Particle {
  return new Particle(id, initialProps);
}
