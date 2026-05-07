import { Dimensions } from 'react-native';

const { width: BASE_WIDTH } = Dimensions.get('window');

/**
 * Scale factor relative to a 400px reference width.
 * This ensures obstacle/player sizes feel consistent across devices.
 * Range clamped to [0.75, 1.3] to prevent extremes on very small/large screens.
 */
const RAW_SCALE = BASE_WIDTH / 400;
const SCALE = Math.max(0.75, Math.min(1.3, RAW_SCALE));

export const GameConfig = {
  // --- Player ---
  playerRadius: 18.0 * SCALE,
  playerYFraction: 0.78, // bottom 22% of screen

  // --- Scrolling & difficulty ---
  baseScrollSpeed: 120.0 * SCALE, // px/s
  maxScrollSpeed: 360.0 * SCALE,
  speedRampPerSecond: 1.5 * SCALE, // px/s² acceleration

  baseSpawnInterval: 1.8, // seconds (time-based, not pixel-based)
  minSpawnInterval: 0.5,
  spawnIntervalDecay: 0.015, // per second of play

  // --- Focus meter ---
  focusMax: 100.0,
  focusDrainPerSecond: 12.0, // while frozen
  focusRefillPerSecond: 20.0, // while flowing
  forcedFlowDuration: 1.0, // seconds when meter hits 0

  // --- Scoring ---
  scoreTickInterval: 0.2, // score +1 every X seconds
  nearMissBonus: 5,
  nearMissThreshold: 28.0 * SCALE, // px distance
  comboMultiplierIncrement: 0.5,
  maxComboMultiplier: 5.0,

  // --- Revive ---
  reviveShieldDuration: 2.0,
  reviveClearRadius: 150.0 * SCALE,

  // --- Obstacles ---
  poolSizePerType: 8,

  // Laser gate
  laserGapSize: 90.0 * SCALE,
  laserToggleInterval: 1.2, // seconds (game-time)

  // Sliding wall
  wallWidth: 80.0 * SCALE,
  wallHeight: 24.0 * SCALE,
  wallSlideSpeed: 80.0 * SCALE, // px/s

  // Rotating blade
  bladeHubRadius: 10.0 * SCALE,
  bladeArmLength: 55.0 * SCALE,
  bladeArmWidth: 6.0 * SCALE,
  bladeRotationSpeed: 2.5, // rad/s (rotation speed is independent of screen)

  // Homing spark
  sparkRadius: 6.0 * SCALE,
  sparkHomingSpeed: 50.0 * SCALE, // px/s toward player

  // --- Spawn safety ---
  minSpawnGapY: 120.0 * SCALE,
};
