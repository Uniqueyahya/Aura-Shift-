export enum GameState {
  idle = 'idle',
  playing = 'playing',
  frozen = 'frozen',
  gameOver = 'gameOver',
}

export enum ObstacleType {
  laserGate = 'laserGate',
  slidingWall = 'slidingWall',
  rotatingBlade = 'rotatingBlade',
  homingSpark = 'homingSpark',
}

export interface Vector2D {
  x: number;
  y: number;
}

export interface PlayerState {
  x: number;
  y: number;
  radius: number;
  targetX: number;
  trail: Vector2D[];
}

export interface Obstacle {
  id: string;
  type: ObstacleType;
  x: number;
  y: number;
  speed: number;
  
  // Type-specific properties
  gapX?: number;
  gapSize?: number;
  toggled?: boolean;
  toggleTimer?: number;
  toggleEnabled?: boolean;

  wallWidth?: number;
  wallHeight?: number;
  slideDir?: number;
  slideSpeed?: number;

  angle?: number;
  rotationSpeed?: number;
  armCount?: number;
  armLength?: number;
  armWidth?: number;
  hubRadius?: number;

  sparkRadius?: number;
  homingSpeed?: number;
}

export interface GameEngineState {
  state: GameState;
  score: number;
  displayScore: number;
  bestScore: number;
  combo: number;
  comboMultiplier: number;
  focusMeter: number;
  forcedFlow: boolean;
  forcedFlowTimer: number;
  isTouching: boolean;
  shielded: boolean;
  shieldTimer: number;
  hasRevived: boolean;
}
