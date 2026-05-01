import { PoolManager } from './pool';
import { ObstacleType } from './types';
import { GameConfig } from './constants';

export class Spawner {
  pools: PoolManager;
  private _timeSinceSpawn: number = 0;
  private _gameTime: number = 0;

  constructor(pools: PoolManager) {
    this.pools = pools;
  }

  get spawnInterval(): number {
    const interval = GameConfig.baseSpawnInterval - this._gameTime * GameConfig.spawnIntervalDecay;
    return Math.max(GameConfig.minSpawnInterval, Math.min(GameConfig.baseSpawnInterval, interval));
  }

  get scrollSpeed(): number {
    const speed = GameConfig.baseScrollSpeed + this._gameTime * GameConfig.speedRampPerSecond;
    return Math.max(GameConfig.baseScrollSpeed, Math.min(GameConfig.maxScrollSpeed, speed));
  }

  update(dt: number, screenWidth: number) {
    this._gameTime += dt;
    this._timeSinceSpawn += dt;

    if (this._timeSinceSpawn >= this.spawnInterval) {
      this._timeSinceSpawn = 0;
      this._spawn(screenWidth);
    }
  }

  private _spawn(screenWidth: number) {
    // Safety: don't spawn if a recent obstacle is still near the top
    for (const obs of this.pools.allActive) {
      if (obs.y < GameConfig.minSpawnGapY) {
        return;
      }
    }

    const types: ObstacleType[] = [ObstacleType.laserGate, ObstacleType.slidingWall];
    if (this._gameTime > 5) types.push(ObstacleType.rotatingBlade);
    if (this._gameTime > 10) types.push(ObstacleType.homingSpark);

    const count = (this._gameTime > 15 && Math.random() < 0.3) ? 2 : 1;

    if (count === 1) {
      const type = types[Math.floor(Math.random() * types.length)];
      this._spawnType(type, screenWidth);
    } else {
      const type1 = types[Math.floor(Math.random() * types.length)];
      let type2 = types[Math.floor(Math.random() * types.length)];
      
      if (type1 === ObstacleType.laserGate && type2 === ObstacleType.laserGate) {
        const nonLaser = types.filter(t => t !== ObstacleType.laserGate);
        if (nonLaser.length === 0) return;
        type2 = nonLaser[Math.floor(Math.random() * nonLaser.length)];
      }

      const halfW = screenWidth / 2;
      this._spawnTypeInZone(type1, screenWidth, 0, halfW - 20);
      this._spawnTypeInZone(type2, screenWidth, halfW + 20, screenWidth);
    }
  }

  private _spawnType(type: ObstacleType, screenWidth: number) {
    const pool = this._poolFor(type);
    const obj = pool.acquire();
    if (!obj) return;

    obj.y = -60;
    obj.speed = this.scrollSpeed;

    switch (type) {
      case ObstacleType.laserGate:
        obj.setupLaser(screenWidth, GameConfig.laserGapSize, Math.random() < 0.3);
        break;
      case ObstacleType.slidingWall:
        obj.setupWall(screenWidth, GameConfig.wallWidth, GameConfig.wallHeight, GameConfig.wallSlideSpeed);
        break;
      case ObstacleType.rotatingBlade:
        obj.setupBlade(screenWidth, GameConfig.bladeHubRadius, GameConfig.bladeArmLength, GameConfig.bladeArmWidth, GameConfig.bladeRotationSpeed);
        break;
      case ObstacleType.homingSpark:
        obj.setupSpark(screenWidth, GameConfig.sparkRadius, GameConfig.sparkHomingSpeed);
        break;
    }
  }

  private _spawnTypeInZone(type: ObstacleType, screenWidth: number, zoneMin: number, zoneMax: number) {
    const pool = this._poolFor(type);
    const obj = pool.acquire();
    if (!obj) return;

    obj.y = -60;
    obj.speed = this.scrollSpeed;
    const zoneW = zoneMax - zoneMin;

    switch (type) {
      case ObstacleType.laserGate:
        obj.setupLaser(screenWidth, GameConfig.laserGapSize, Math.random() < 0.3);
        obj.gapX = zoneMin + GameConfig.laserGapSize / 2 + Math.random() * Math.max(0, zoneW - GameConfig.laserGapSize);
        break;
      case ObstacleType.slidingWall:
        obj.setupWall(screenWidth, GameConfig.wallWidth, GameConfig.wallHeight, GameConfig.wallSlideSpeed);
        obj.x = zoneMin + Math.random() * Math.max(0, zoneW - GameConfig.wallWidth);
        break;
      case ObstacleType.rotatingBlade:
        obj.setupBlade(screenWidth, GameConfig.bladeHubRadius, GameConfig.bladeArmLength, GameConfig.bladeArmWidth, GameConfig.bladeRotationSpeed);
        const margin = GameConfig.bladeArmLength;
        obj.x = zoneMin + margin + Math.random() * Math.max(0, zoneW - margin * 2);
        break;
      case ObstacleType.homingSpark:
        obj.setupSpark(screenWidth, GameConfig.sparkRadius, GameConfig.sparkHomingSpeed);
        obj.x = zoneMin + Math.random() * zoneW;
        break;
    }
  }

  private _poolFor(type: ObstacleType) {
    switch (type) {
      case ObstacleType.laserGate: return this.pools.laserPool;
      case ObstacleType.slidingWall: return this.pools.wallPool;
      case ObstacleType.rotatingBlade: return this.pools.bladePool;
      case ObstacleType.homingSpark: return this.pools.sparkPool;
    }
  }

  reset() {
    this._timeSinceSpawn = 0;
    this._gameTime = 0;
    this.pools.resetAll();
  }
}
