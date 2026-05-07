import { GameState, ObstacleType, GameEngineState } from './types';
import { Player } from './entities/Player';
import { PoolManager } from './pool';
import { Spawner } from './spawner';
import { Physics } from './physics';
import { GameConfig } from './constants';

export class GameEngine {
  state: GameState = GameState.idle;
  player: Player;
  pools: PoolManager;
  spawner: Spawner;

  score: number = 0;
  displayScore: number = 0;
  bestScore: number = 0;
  comboMultiplier: number = 1.0;
  combo: number = 0;

  focusMeter: number = GameConfig.focusMax;
  forcedFlow: boolean = false;
  forcedFlowTimer: number = 0;

  isTouching: boolean = false;
  shielded: boolean = false;
  shieldTimer: number = 0;
  hasRevived: boolean = false;

  private _scoreAccum: number = 0;
  screenWidth: number = 400;
  screenHeight: number = 800;

  private _focusWarned: boolean = false;
  private _lastComboMilestone: number = 0;
  private _lastScoreMilestone: number = 0;
  private _comboTimer: number = 0;

  // Callbacks
  onGameOver?: () => void;
  onNearMiss?: (points: number, x: number, y: number) => void;
  onFreeze?: () => void;
  onUnfreeze?: () => void;
  onForcedFlow?: () => void;
  onFocusWarning?: () => void;
  onComboMilestone?: (combo: number) => void;
  onScoreMilestone?: (score: number) => void;
  onStateChange?: () => void;

  constructor() {
    this.player = new Player(GameConfig.playerRadius);
    this.pools = new PoolManager();
    this.spawner = new Spawner(this.pools);
  }

  setScreenSize(w: number, h: number) {
    this.screenWidth = w;
    this.screenHeight = h;
    this.player.x = w / 2;
    this.player.y = h * GameConfig.playerYFraction;
    this.player.targetX = this.player.x;
    this.onStateChange?.();
  }

  startGame(best: number) {
    this.bestScore = best;
    this.score = 0;
    this.displayScore = 0;
    this.comboMultiplier = 1.0;
    this.combo = 0;
    this.focusMeter = GameConfig.focusMax;
    this.forcedFlow = false;
    this.forcedFlowTimer = 0;
    this.isTouching = false;
    this.shielded = false;
    this.shieldTimer = 0;
    this.hasRevived = false;
    this._scoreAccum = 0;
    this._focusWarned = false;
    this._lastComboMilestone = 0;
    this._lastScoreMilestone = 0;
    this._comboTimer = 0;

    this.player.x = this.screenWidth / 2;
    this.player.y = this.screenHeight * GameConfig.playerYFraction;
    this.player.targetX = this.player.x;
    this.player.clearTrail();

    this.spawner.reset();
    this.state = GameState.idle;
    this.onStateChange?.();
  }

  onTouchDown(x: number) {
    if (this.state === GameState.gameOver) return;
    const wasFrozen = this.state === GameState.frozen;
    this.isTouching = true;
    this.player.targetX = x;
    if (this.state === GameState.idle || this.state === GameState.frozen) {
      this.state = GameState.playing;
    }
    if (wasFrozen) this.onUnfreeze?.();
    this.onStateChange?.();
  }

  onTouchMove(x: number) {
    if (this.state === GameState.gameOver) return;
    this.player.targetX = Physics.clamp(x, this.player.radius, this.screenWidth - this.player.radius);
  }

  onTouchUp() {
    if (this.state === GameState.gameOver) return;
    this.isTouching = false;
    if (!this.forcedFlow && this.state === GameState.playing) {
      this.state = GameState.frozen;
      this.onFreeze?.();
      this.onStateChange?.();
    }
  }

  update(dt: number) {
    if (this.state === GameState.idle || this.state === GameState.gameOver) return;

    const timeFlows = this.state === GameState.playing;

    // -- Focus meter --
    if (!timeFlows && !this.forcedFlow) {
      this.focusMeter -= GameConfig.focusDrainPerSecond * dt;

      if (this.focusMeter <= GameConfig.focusMax * 0.2 && !this._focusWarned) {
        this._focusWarned = true;
        this.onFocusWarning?.();
      }

      if (this.focusMeter <= 0) {
        this.focusMeter = 0;
        this.forcedFlow = true;
        this.forcedFlowTimer = GameConfig.forcedFlowDuration;
        this.state = GameState.playing;
        this.onForcedFlow?.();
      }
    } else {
      this.focusMeter = Math.max(0, Math.min(GameConfig.focusMax, this.focusMeter + GameConfig.focusRefillPerSecond * dt));
      if (this.focusMeter > GameConfig.focusMax * 0.25) this._focusWarned = false;
    }

    if (this.forcedFlow) {
      this.forcedFlowTimer -= dt;
      if (this.forcedFlowTimer <= 0) {
        this.forcedFlow = false;
        if (!this.isTouching) {
          this.state = GameState.frozen;
          this.onFreeze?.();
        }
      }
    }

    if (!timeFlows && !this.forcedFlow) {
      this.onStateChange?.();
      return;
    }

    // -- Shield --
    if (this.shielded) {
      this.shieldTimer -= dt;
      if (this.shieldTimer <= 0) this.shielded = false;
    }

    // -- Player movement (frame-rate independent lerp) --
    const lerpFactor = 1 - Math.pow(0.001, dt);
    this.player.x += (this.player.targetX - this.player.x) * lerpFactor;
    this.player.updateTrail();

    // -- Combo decay: reset after 3 seconds without a near miss --
    this._comboTimer += dt;
    if (this._comboTimer > 3.0 && this.combo > 0) {
      this.combo = 0;
      this.comboMultiplier = 1.0;
    }

    // -- Spawn/Update obstacles --
    this.spawner.update(dt, this.screenWidth);
    this._updateObstacles(dt);

    // -- Scoring --
    this._scoreAccum += dt;
    if (this._scoreAccum >= GameConfig.scoreTickInterval) {
      this._scoreAccum -= GameConfig.scoreTickInterval;
      this.score += 1;
      this.displayScore = Math.floor(this.score);

      const milestones = [50, 100, 200, 500, 1000, 2000, 5000];
      for (const m of milestones) {
        if (this.displayScore >= m && this._lastScoreMilestone < m) {
          this._lastScoreMilestone = m;
          this.onScoreMilestone?.(m);
          break;
        }
      }
    }

    // -- Collisions --
    this._checkCollisions();

    // -- Clean up --
    this.pools.releaseAllOffScreen(this.screenHeight + 80);

    this.onStateChange?.();
  }

  private _updateObstacles(dt: number) {
    for (const obs of this.pools.allActive) {
      obs.y += obs.speed * dt;

      switch (obs.type) {
        case ObstacleType.laserGate:
          if (obs.toggleEnabled) {
            obs.toggleTimer += dt;
            if (obs.toggleTimer >= GameConfig.laserToggleInterval) {
              obs.toggleTimer = 0;
              obs.toggled = !obs.toggled;
            }
          }
          break;
        case ObstacleType.slidingWall:
          obs.x += obs.slideDir * obs.slideSpeed * dt;
          if (obs.x <= 0 || obs.x + obs.wallWidth >= this.screenWidth) {
            obs.slideDir *= -1;
          }
          break;
        case ObstacleType.rotatingBlade:
          obs.angle += obs.rotationSpeed * dt;
          break;
        case ObstacleType.homingSpark: {
          // Only home when spark is above or near the player (stop chasing once past)
          const dy = this.player.y - obs.y;
          if (dy > -50) {
            const dx = this.player.x - obs.x;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 1) {
              obs.x += (dx / dist) * obs.homingSpeed * dt;
            }
          }
          break;
        }
      }
    }
  }

  private _checkCollisions() {
    const px = this.player.x;
    const py = this.player.y;
    const pr = this.player.radius;

    for (const obs of this.pools.allActive) {
      let hit = false;
      let nearDist = Infinity;

      switch (obs.type) {
        case ObstacleType.laserGate:
          if (obs.toggled) break;
          const leftHit = Physics.circleLine(px, py, pr, 0, obs.y, obs.gapX - obs.gapSize / 2, obs.y);
          const rightHit = Physics.circleLine(px, py, pr, obs.gapX + obs.gapSize / 2, obs.y, this.screenWidth, obs.y);
          hit = leftHit || rightHit;
          if (!hit) {
            const dLeft = Physics.circleLineDistance(px, py, 0, obs.y, obs.gapX - obs.gapSize / 2, obs.y);
            const dRight = Physics.circleLineDistance(px, py, obs.gapX + obs.gapSize / 2, obs.y, this.screenWidth, obs.y);
            nearDist = Math.min(dLeft, dRight) - pr;
          }
          break;

        case ObstacleType.slidingWall:
          hit = Physics.circleRect(px, py, pr, obs.x, obs.y, obs.wallWidth, obs.wallHeight);
          if (!hit) {
            const cx = obs.x + obs.wallWidth / 2;
            const cy = obs.y + obs.wallHeight / 2;
            const dx = px - cx;
            const dy = py - cy;
            nearDist = Math.sqrt(dx * dx + dy * dy) - pr - obs.wallWidth / 2;
          }
          break;

        case ObstacleType.rotatingBlade:
          for (let i = 0; i < obs.armCount; i++) {
            const armAngle = obs.angle + (2 * Math.PI / obs.armCount) * i;
            const ex = obs.x + Math.cos(armAngle) * obs.armLength;
            const ey = obs.y + Math.sin(armAngle) * obs.armLength;
            if (Physics.circleLine(px, py, pr, obs.x, obs.y, ex, ey)) {
              hit = true;
              break;
            }
            const d = Physics.circleLineDistance(px, py, obs.x, obs.y, ex, ey) - pr;
            if (d < nearDist) nearDist = d;
          }
          if (!hit) {
            hit = Physics.circleCircle(px, py, pr, obs.x, obs.y, obs.hubRadius);
          }
          break;

        case ObstacleType.homingSpark:
          hit = Physics.circleCircle(px, py, pr, obs.x, obs.y, obs.sparkRadius);
          if (!hit) {
            const dx = obs.x - px;
            const dy = obs.y - py;
            nearDist = Math.sqrt(dx * dx + dy * dy) - pr - obs.sparkRadius;
          }
          break;
      }

      if (hit) {
        if (this.shielded) continue;
        this._die();
        return;
      }

      // Guard: each obstacle can only trigger near-miss once
      if (nearDist > 0 && nearDist < GameConfig.nearMissThreshold && !obs.nearMissTriggered) {
        obs.nearMissTriggered = true;
        this._comboTimer = 0; // Reset combo decay timer
        this.combo++;
        this.comboMultiplier = Math.min(GameConfig.maxComboMultiplier, 1.0 + this.combo * GameConfig.comboMultiplierIncrement);
        const points = Math.floor(GameConfig.nearMissBonus * this.comboMultiplier);
        this.score += points;
        this.displayScore = Math.floor(this.score);
        this.onNearMiss?.(points, px, py);

        const comboMilestones = [3, 5, 8, 12, 20];
        for (const cm of comboMilestones) {
          if (this.combo >= cm && this._lastComboMilestone < cm) {
            this._lastComboMilestone = cm;
            this.onComboMilestone?.(this.combo);
            break;
          }
        }
      }
    }
  }

  private _die() {
    this.state = GameState.gameOver;
    this.onGameOver?.();
    this.onStateChange?.();
  }

  revive() {
    this.hasRevived = true;
    this.shielded = true;
    this.shieldTimer = GameConfig.reviveShieldDuration;
    this.pools.clearAllInRadius(this.player.x, this.player.y, GameConfig.reviveClearRadius);
    this.state = GameState.playing;
    this.isTouching = false;
    this.onStateChange?.();
  }

  getState(): GameEngineState {
    return {
      state: this.state,
      score: this.score,
      displayScore: this.displayScore,
      bestScore: this.bestScore,
      combo: this.combo,
      comboMultiplier: this.comboMultiplier,
      focusMeter: this.focusMeter,
      forcedFlow: this.forcedFlow,
      forcedFlowTimer: this.forcedFlowTimer,
      isTouching: this.isTouching,
      shielded: this.shielded,
      shieldTimer: this.shieldTimer,
      hasRevived: this.hasRevived,
    };
  }
}
