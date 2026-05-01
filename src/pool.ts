import { Obstacle } from './entities/Obstacle';
import { ObstacleType } from './types';
import { GameConfig } from './constants';

export class ObstaclePool {
  type: ObstacleType;
  private _pool: Obstacle[];

  constructor(type: ObstacleType, size: number = GameConfig.poolSizePerType) {
    this.type = type;
    this._pool = Array.from({ length: size }, (_, i) => new Obstacle(type, `${type}_${i}`));
  }

  acquire(): Obstacle | null {
    const obstacle = this._pool.find(o => !o.active);
    if (obstacle) {
      obstacle.active = true;
      return obstacle;
    }
    return null;
  }

  release(o: Obstacle) {
    o.reset();
  }

  get active(): Obstacle[] {
    return this._pool.filter(o => o.active);
  }

  get all(): Obstacle[] {
    return this._pool;
  }

  releaseOffScreen(threshold: number) {
    for (const o of this._pool) {
      if (o.active && o.y > threshold) {
        o.reset();
      }
    }
  }

  clearInRadius(cx: number, cy: number, radius: number) {
    const rSq = radius * radius;
    for (const o of this._pool) {
      if (!o.active) continue;
      const dx = o.x - cx;
      const dy = o.y - cy;
      if (dx * dx + dy * dy < rSq) {
        o.reset();
      }
    }
  }
}

export class PoolManager {
  laserPool = new ObstaclePool(ObstacleType.laserGate);
  wallPool = new ObstaclePool(ObstacleType.slidingWall);
  bladePool = new ObstaclePool(ObstacleType.rotatingBlade);
  sparkPool = new ObstaclePool(ObstacleType.homingSpark);

  get allPools(): ObstaclePool[] {
    return [this.laserPool, this.wallPool, this.bladePool, this.sparkPool];
  }

  get allActive(): Obstacle[] {
    return this.allPools.flatMap(pool => pool.active);
  }

  releaseAllOffScreen(threshold: number) {
    this.allPools.forEach(pool => pool.releaseOffScreen(threshold));
  }

  clearAllInRadius(cx: number, cy: number, radius: number) {
    this.allPools.forEach(pool => pool.clearInRadius(cx, cy, radius));
  }

  resetAll() {
    this.allPools.forEach(pool => pool.all.forEach(o => o.reset()));
  }
}
