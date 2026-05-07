import { Obstacle } from './entities/Obstacle';
import { ObstacleType } from './types';
import { GameConfig } from './constants';

/**
 * Object pool for a single obstacle type.
 * Uses a dirty-flag cache to avoid re-filtering the active list every frame.
 */
export class ObstaclePool {
  type: ObstacleType;
  private _pool: Obstacle[];
  private _activeCache: Obstacle[] = [];
  private _dirty = true;

  constructor(type: ObstacleType, size: number = GameConfig.poolSizePerType) {
    this.type = type;
    this._pool = Array.from({ length: size }, (_, i) => new Obstacle(type, `${type}_${i}`));
  }

  /** Mark cache as stale — call after any acquire/release/reset */
  invalidate() {
    this._dirty = true;
  }

  acquire(): Obstacle | null {
    const obstacle = this._pool.find(o => !o.active);
    if (obstacle) {
      obstacle.active = true;
      this._dirty = true;
      return obstacle;
    }
    return null;
  }

  release(o: Obstacle) {
    o.reset();
    this._dirty = true;
  }

  get active(): Obstacle[] {
    if (this._dirty) {
      this._activeCache = this._pool.filter(o => o.active);
      this._dirty = false;
    }
    return this._activeCache;
  }

  get all(): Obstacle[] {
    return this._pool;
  }

  releaseOffScreen(threshold: number) {
    let changed = false;
    for (const o of this._pool) {
      if (o.active && o.y > threshold) {
        o.reset();
        changed = true;
      }
    }
    if (changed) this._dirty = true;
  }

  clearInRadius(cx: number, cy: number, radius: number) {
    const rSq = radius * radius;
    let changed = false;
    for (const o of this._pool) {
      if (!o.active) continue;
      const dx = o.x - cx;
      const dy = o.y - cy;
      if (dx * dx + dy * dy < rSq) {
        o.reset();
        changed = true;
      }
    }
    if (changed) this._dirty = true;
  }
}

export class PoolManager {
  laserPool = new ObstaclePool(ObstacleType.laserGate);
  wallPool = new ObstaclePool(ObstacleType.slidingWall);
  bladePool = new ObstaclePool(ObstacleType.rotatingBlade);
  sparkPool = new ObstaclePool(ObstacleType.homingSpark);

  private _allPools: ObstaclePool[] = [
    this.laserPool, this.wallPool, this.bladePool, this.sparkPool,
  ];

  get allPools(): ObstaclePool[] {
    return this._allPools;
  }

  /** Cached concat of all active obstacles — avoid flatMap/filter every frame */
  get allActive(): Obstacle[] {
    // Each pool caches internally, we just concat
    const result: Obstacle[] = [];
    for (const pool of this._allPools) {
      const active = pool.active;
      for (let i = 0; i < active.length; i++) {
        result.push(active[i]);
      }
    }
    return result;
  }

  releaseAllOffScreen(threshold: number) {
    for (const pool of this._allPools) {
      pool.releaseOffScreen(threshold);
    }
  }

  clearAllInRadius(cx: number, cy: number, radius: number) {
    for (const pool of this._allPools) {
      pool.clearInRadius(cx, cy, radius);
    }
  }

  resetAll() {
    for (const pool of this._allPools) {
      for (const o of pool.all) {
        o.reset();
      }
      pool.invalidate();
    }
  }
}
