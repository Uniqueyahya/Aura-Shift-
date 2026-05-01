export const GameConfig = {
  // --- Player ---
  playerRadius: 18.0,
  playerYFraction: 0.78, // bottom 22% of screen

  // --- Scrolling & difficulty ---
  baseScrollSpeed: 120.0, // px/s
  maxScrollSpeed: 360.0,
  speedRampPerSecond: 1.5, // px/s² acceleration

  baseSpawnInterval: 1.8, // seconds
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
  nearMissThreshold: 28.0, // px distance
  comboMultiplierIncrement: 0.5,
  maxComboMultiplier: 5.0,

  // --- Revive ---
  reviveShieldDuration: 2.0,
  reviveClearRadius: 150.0,

  // --- Obstacles ---
  poolSizePerType: 8,

  // Laser gate
  laserGapSize: 90.0,
  laserToggleInterval: 1.2, // seconds (game-time)

  // Sliding wall
  wallWidth: 80.0,
  wallHeight: 24.0,
  wallSlideSpeed: 80.0, // px/s

  // Rotating blade
  bladeHubRadius: 10.0,
  bladeArmLength: 55.0,
  bladeArmWidth: 6.0,
  bladeRotationSpeed: 2.5, // rad/s

  // Homing spark
  sparkRadius: 6.0,
  sparkHomingSpeed: 50.0, // px/s toward player

  // --- Spawn safety ---
  minSpawnGapY: 120.0,
};
