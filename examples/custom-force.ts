// 示例：自定义力模型

import { Vector3 } from 'three';
import { Particle, ForceCalculator } from '../src/physics';

/**
 * 自定义力：磁力场效果
 * 粒子在接近某个点时会被吸引或排斥
 */
export class MagneticForce implements ForceCalculator {
  private center: Vector3;
  private strength: number;
  private radius: number;

  constructor(center: Vector3, strength: number, radius: number) {
    this.center = center;
    this.strength = strength;
    this.radius = radius;
  }

  /**
   * 计算作用在粒子上的力
   */
  calculateForce(particle: Particle): Vector3 {
    const delta = particle.position.clone().sub(this.center);
    const distance = delta.length();

    if (distance < this.radius) {
      // 在半径内，施加吸引力或排斥力
      const normalized = delta.normalize();
      const factor = 1 - distance / this.radius; // 越近越强

      return normalized.multiplyScalar(
        this.strength * factor * particle.properties.mass
      );
    }

    return new Vector3(0, 0, 0);
  }
}

/**
 * 自定义力：涡旋场效果
 * 粒子会围绕中心旋转
 */
export class VortexForce implements ForceCalculator {
  private center: Vector3;
  private strength: number;

  constructor(center: Vector3, strength: number) {
    this.center = center;
    this.strength = strength;
  }

  calculateForce(particle: Particle): Vector3 {
    const delta = particle.position.clone().sub(this.center);

    // 计算垂直向量（旋转方向）
    const forceDirection = new Vector3(-delta.z, 0, delta.x);

    if (forceDirection.length() > 0) {
      forceDirection.normalize();

      return forceDirection.multiplyScalar(
        this.strength / (delta.length() + 1)
      );
    }

    return new Vector3(0, 0, 0);
  }
}

/**
 * 自定义力：分层引力
 * 不同价格区间的粒子受到不同强度的引力
 */
export class TieredGravity implements ForceCalculator {
  private baseStrength: number;
  private tierLevels: number[];

  constructor(baseStrength: number, tierLevels: number[]) {
    this.baseStrength = baseStrength;
    this.tierLevels = tierLevels;
  }

  calculateForce(particle: Particle): Vector3 {
    const price = particle.position.y;

    // 根据价格层级计算引力强度
    let strength = this.baseStrength;
    for (const tier of this.tierLevels) {
      if (Math.abs(price) < tier) {
        strength *= 0.5;  // 靠近中心的粒子受力更小
      }
    }

    return new Vector3(0, -strength * particle.properties.mass, 0);
  }
}
